import { useState, useEffect, useRef, useCallback } from 'react';
import { processTurnStream, resetIntake } from '../utils/geminiIntake';
import { playRingingTone } from '../utils/audioTones';

const isSpeechSupported = () => {
  return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
};

export function useVoiceBot(onIntakeComplete) {
  const [transcript, setTranscript] = useState([]);
  const [isListening, setIsListening] = useState(false);
  const [isBotSpeaking, setIsBotSpeaking] = useState(false);
  const [interimUserText, setInterimUserText] = useState("");
  const [interimBotText, setInterimBotText] = useState("");
  
  const mediaRecorderRef = useRef(null);
  const audioContextRef = useRef(null);
  const streamRef = useRef(null);
  const recognitionRef = useRef(null);
  
  const finalTranscriptRef = useRef("");
  
  const processUserText = async (userText) => {
    try {
      setInterimUserText("");
      if (!userText.trim()) return; // ignore empty text
      
      // Add to chat UI
      setTranscript(prev => [...prev, { sender: 'user', text: userText }]);
      
      // Process the logic with streaming
      const result = await processTurnStream(userText, (streamedChunk) => {
        setInterimBotText(streamedChunk);
      });
      
      if (result.isComplete) {
        onIntakeComplete(result.result);
      } else {
        setInterimBotText(""); // Clear interim bot text as it's fully received
        setTranscript(prev => [...prev, { sender: 'bot', text: result.reply }]);
        speak(result.reply);
      }
    } catch (e) {
      console.error(e);
      setInterimBotText("");
      setTranscript(prev => [...prev, { sender: 'bot', text: "I'm having trouble connecting right now." }]);
      speak("I'm having trouble connecting right now.");
    }
  };

  const startRecording = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      finalTranscriptRef.current = "";
      
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'en-US';
        recognition.onresult = (event) => {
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
          setInterimUserText(finalTranscriptRef.current + currentInterim);
        };
        try {
          recognition.start();
          recognitionRef.current = recognition;
        } catch (e) {}
      }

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
        if (!isListening) return; // Exit if stopped
        
        analyser.getByteFrequencyData(dataArray);
        const sum = dataArray.reduce((acc, val) => acc + val, 0);
        const avg = sum / dataArray.length;
        
        if (avg > 15) { // Speaking threshold
          hasSpoken = true;
          silenceStart = Date.now();
        } else {
          // If silent for 2s after speaking, or silent for 7s without speaking
          if (hasSpoken && Date.now() - silenceStart > 2000) {
            stopRecordingAndProcess();
            return;
          } else if (!hasSpoken && Date.now() - silenceStart > 7000) {
            stopRecordingAndProcess();
            return;
          }
        }
        
        if (isListening) {
          requestAnimationFrame(checkSilence);
        }
      };
      requestAnimationFrame(checkSilence);
      
    } catch (err) {
      console.error("Microphone access error:", err);
    }
  }, []);

  const stopRecordingAndProcess = () => {
    stopRecording();
    const textToProcess = finalTranscriptRef.current.trim();
    if (textToProcess) {
      processUserText(textToProcess);
    }
  };

  const stopRecording = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {}
    }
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
    interimUserText,
    interimBotText,
    toggleListening,
    speechSupported: isSpeechSupported()
  };
}
