import React from 'react';
import Waveform from '../components/Waveform';
import { TranscriptContainer } from '../components/TranscriptBubble';
import { useVoiceBot } from '../hooks/useVoiceBot';
import { Mic, MicOff, PhoneOff } from 'lucide-react';
import { colors } from '../constants/colors';
import { type } from '../constants/typography';

export default function VoiceScreen({ onComplete, onCancel }) {
  const { transcript, isListening, isBotSpeaking, isProcessing, interimUserText, interimBotText, toggleListening, speechSupported } = useVoiceBot(onComplete);

  if (!speechSupported) {
    return (
      <div style={{...styles.container, justifyContent: 'center', alignItems: 'center', padding: '20px'}}>
        <p style={{fontFamily: type.bodyFont, color: colors.danger, textAlign: 'center'}}>
          Speech Recognition is not supported in this browser. Please try Chrome or Safari.
        </p>
        <button onClick={onCancel} style={styles.endCallBtn}>Go Back</button>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      {/* Top Bar */}
      <div style={styles.header}>
        <div style={styles.logoBadge}>ResQ</div>
        <div style={styles.liveIndicator}>
          <div style={styles.liveDot} />
          <span>Live</span>
        </div>
      </div>

      {/* Waveform Area */}
      <div style={styles.waveformSection}>
        <Waveform isListening={isListening} isBotSpeaking={isBotSpeaking} />
        <div style={styles.botSpeakerIndicator}>
          {isBotSpeaking ? "ResQ is speaking..." : isListening ? "Listening..." : isProcessing ? "Processing..." : "Tap the microphone to speak"}
        </div>
      </div>

      {/* Transcript Area */}
      <TranscriptContainer 
        transcript={transcript} 
        interimUserText={interimUserText} 
        interimBotText={interimBotText} 
      />

      {/* Constraints area - Mute / End Call */}
      <div style={styles.controls}>
        <button 
          onClick={toggleListening}
          style={{
            ...styles.muteBtn,
            borderColor: isListening ? colors.primary : colors.textSecondary,
            color: isListening ? colors.primary : colors.textSecondary,
          }}
        >
          {isListening ? <Mic size={24} /> : <MicOff size={24} />}
        </button>

        <button onClick={onCancel} style={styles.endCallBtn}>
          <PhoneOff size={24} color={colors.surface} />
          End Call
        </button>
      </div>
    </div>
  );
}

const styles = {
  container: {
    height: '100%',
    width: '100%',
    backgroundColor: colors.surface,
    display: 'flex',
    flexDirection: 'column',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '20px',
  },
  logoBadge: {
    fontFamily: type.displayFont,
    fontWeight: type.bold,
    fontSize: type.body,
    color: colors.primary,
  },
  liveIndicator: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    fontFamily: type.bodyFont,
    fontWeight: type.semibold,
    fontSize: type.label,
    color: colors.danger,
    textTransform: 'uppercase',
  },
  liveDot: {
    width: '8px',
    height: '8px',
    backgroundColor: colors.danger,
    borderRadius: '50%',
  },
  waveformSection: {
    padding: '40px 20px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '16px',
    borderBottom: `1px solid ${colors.border}`,
  },
  botSpeakerIndicator: {
    fontFamily: type.bodyFont,
    fontSize: type.label,
    color: colors.textSecondary,
  },
  controls: {
    padding: '20px',
    display: 'flex',
    gap: '16px',
    paddingBottom: 'calc(20px + env(safe-area-inset-bottom, 16px))',
  },
  muteBtn: {
    width: '56px',
    height: '56px',
    borderRadius: '999px',
    border: `2px solid ${colors.primary}`,
    backgroundColor: 'transparent',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    flexShrink: 0,
  },
  endCallBtn: {
    flex: 1,
    height: '56px',
    borderRadius: '999px',
    backgroundColor: colors.danger,
    color: colors.surface,
    border: 'none',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    fontFamily: type.displayFont,
    fontWeight: type.semibold,
    fontSize: type.button,
    cursor: 'pointer',
  }
};
