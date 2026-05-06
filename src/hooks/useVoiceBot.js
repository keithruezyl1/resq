import { useState, useEffect, useRef, useCallback } from 'react';
import { processTurnStream, resetIntake } from '../utils/geminiIntake';
import { playRingingTone } from '../utils/audioTones';

const INTAKE_TIMEOUT_MS = 20000;
const PLAYBACK_ECHO_WINDOW_MS = 3000;

const isSpeechSupported = () => {
  return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
};

export function useVoiceBot(onIntakeComplete) {
  const [transcript, setTranscript] = useState([]);
  const [isListening, setIsListening] = useState(false);
  const [isBotSpeaking, setIsBotSpeaking] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [interimUserText, setInterimUserText] = useState("");
  const [interimBotText, setInterimBotText] = useState("");
  
  const audioContextRef = useRef(null);
  const streamRef = useRef(null);
  const recognitionRef = useRef(null);
  const isListeningRef = useRef(false);
  const isProcessingRef = useRef(false);
  
  const finalTranscriptRef = useRef("");
  const latestTranscriptRef = useRef("");
  const activeSessionIdRef = useRef(0);
  const submittedSessionIdRef = useRef(null);
  const lastSubmittedTextRef = useRef("");
  const listeningStartedAtRef = useRef(0);
  
  const processUserText = async (userText, sessionId) => {
    const normalizedText = userText.trim().replace(/\s+/g, " ").toLowerCase();
    const isPlaybackEcho =
      normalizedText === lastSubmittedTextRef.current &&
      Date.now() - listeningStartedAtRef.current < PLAYBACK_ECHO_WINDOW_MS;

    try {
      setInterimUserText("");
      if (
        !normalizedText ||
        isProcessingRef.current ||
        submittedSessionIdRef.current === sessionId ||
        isPlaybackEcho
      ) {
        return;
      }
      submittedSessionIdRef.current = sessionId;
      lastSubmittedTextRef.current = normalizedText;
      isProcessingRef.current = true;
      setIsProcessing(true);
      
      // Add to chat UI
      setTranscript(prev => [...prev, { sender: 'user', text: userText }]);
      
      // Process the logic with streaming
      const result = await Promise.race([
        processTurnStream(userText, (streamedChunk) => {
          setInterimBotText(streamedChunk);
        }),
        new Promise((resolve) => {
          window.setTimeout(() => {
            resolve({
              isComplete: false,
              reply: "I'm having trouble connecting. Could you repeat that?",
            });
          }, INTAKE_TIMEOUT_MS);
        }),
      ]);
      
      if (result.isComplete) {
        onIntakeComplete(result.result);
      } else {
        setInterimBotText(""); // Clear interim bot text as it's fully received
        const reply = result.reply || "Could you repeat that?";
        setTranscript(prev => [...prev, { sender: 'bot', text: reply }]);
        speak(reply);
      }
    } catch (e) {
      console.error(e);
      setInterimBotText("");
      setTranscript(prev => [...prev, { sender: 'bot', text: "I'm having trouble connecting right now." }]);
      speak("I'm having trouble connecting right now.");
    } finally {
      isProcessingRef.current = false;
      setIsProcessing(false);
    }
  };

  const startRecording = useCallback(async () => {
    try {
      if (isProcessingRef.current || isBotSpeaking) return;

      const sessionId = activeSessionIdRef.current + 1;
      activeSessionIdRef.current = sessionId;
      listeningStartedAtRef.current = Date.now();

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      finalTranscriptRef.current = "";
      latestTranscriptRef.current = "";
      setInterimUserText("");
      
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'en-US';
        recognition.onresult = (event) => {
          if (!isListeningRef.current || activeSessionIdRef.current !== sessionId) return;

          let currentInterim = "";
          let currentFinal = "";
          for (let i = event.resultIndex; i < event.results.length; ++i) {
            if (event.results[i].isFinal) {
              currentFinal += event.results[i][0].transcript;
            } else {
              currentInterim += event.results[i][0].transcript;
            }
          }
          if (currentFinal) {
            finalTranscriptRef.current += currentFinal + " ";
          }
          latestTranscriptRef.current = `${finalTranscriptRef.current}${currentInterim}`.trim();
          setInterimUserText(latestTranscriptRef.current);
        };
        try {
          recognition.start();
          recognitionRef.current = recognition;
        } catch (e) {}
      }

      isListeningRef.current = true;
      setIsListening(true);
      
      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      audioContextRef.current = audioContext;
      const source = audioContext.createMediaStreamSource(stream);
      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 512;
      source.connect(analyser);
      
      const dataArray = new Uint8Array(analyser.frequencyBinCount);
      let silenceStart = Date.now();
      let hasSpoken = false;
      
      const checkSilence = () => {
        if (!isListeningRef.current || activeSessionIdRef.current !== sessionId) return; // Exit if stopped
        
        analyser.getByteFrequencyData(dataArray);
        const sum = dataArray.reduce((acc, val) => acc + val, 0);
        const avg = sum / dataArray.length;
        
        if (avg > 15) { // Speaking threshold
          hasSpoken = true;
          silenceStart = Date.now();
        } else {
          // If silent for 2s after speaking, or silent for 7s without speaking
          if (hasSpoken && Date.now() - silenceStart > 2000) {
            stopRecordingAndProcess(sessionId);
            return;
          } else if (!hasSpoken && Date.now() - silenceStart > 7000) {
            stopRecordingAndProcess(sessionId);
            return;
          }
        }
        
        if (isListeningRef.current) {
          requestAnimationFrame(checkSilence);
        }
      };
      requestAnimationFrame(checkSilence);
      
    } catch (err) {
      console.error("Microphone access error:", err);
    }
  }, []);

  const stopRecordingAndProcess = (sessionId = activeSessionIdRef.current) => {
    if (submittedSessionIdRef.current === sessionId) return;

    const textToProcess = finalTranscriptRef.current.trim() || latestTranscriptRef.current.trim();
    finalTranscriptRef.current = "";
    latestTranscriptRef.current = "";
    setInterimUserText("");
    stopRecording();
    if (textToProcess) {
      processUserText(textToProcess, sessionId);
    }
  };

  const stopRecording = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {}
    }
    isListeningRef.current = false;
    setIsListening(false);
  };

  useEffect(() => {
    let isMounted = true;
    resetIntake();
    
    setTranscript([{ sender: 'bot', text: '* ring ring *' }]);
    
    playRingingTone().then(() => {
      if (!isMounted) return;
      const greeting = "This is ResQ. What is your name and your emergency?";
      setTranscript([
        { sender: 'bot', text: '* ring ring *' },
        { sender: 'bot', text: greeting }
      ]);
      speak(greeting);
    });

    return () => {
      isMounted = false;
      stopRecording();
      if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop());
      if (audioContextRef.current) audioContextRef.current.close();
      window.speechSynthesis.cancel();
    };
  }, []);

  const speak = (text) => {
    if (!('speechSynthesis' in window)) return;
    
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices();
    const englishVoice = voices.find(v => v.lang.startsWith('en') && v.name.includes('Female')) || voices.find(v => v.lang.startsWith('en'));
    if (englishVoice) utterance.voice = englishVoice;
    
    utterance.rate = 1.25;
    utterance.pitch = 1.0;

    utterance.onstart = () => setIsBotSpeaking(true);
    utterance.onend = () => {
      setIsBotSpeaking(false);
      startRecording();
    };
    
    window.speechSynthesis.speak(utterance);
  };
  
  const toggleListening = () => {
    if (isListening) {
      stopRecordingAndProcess();
    } else {
      window.speechSynthesis.cancel();
      setIsBotSpeaking(false);
      startRecording();
    }
  };

  return {
    transcript,
    isListening,
    isBotSpeaking,
    isProcessing,
    interimUserText,
    interimBotText,
    toggleListening,
    speechSupported: isSpeechSupported()
  };
}
