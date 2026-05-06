import React, { useEffect, useState } from 'react';
import MapView from '../components/MapView';
import ResourceStrip from '../components/ResourceStrip';
import StatusBar from '../components/StatusBar';
import { useDispatchSim } from '../hooks/useDispatchSim';
import { PhoneOff } from 'lucide-react';
import { colors } from '../constants/colors';
import { type } from '../constants/typography';

export default function DispatchScreen({ intakeData, resource, callerLoc, onEnd }) {
  const { stage, stageIndex, progress } = useDispatchSim(resource?.eta || 10, onEnd);
  
  // Use passed callerLoc from geocoding or fallback to default Cebu City center
  const finalCallerLoc = callerLoc || { lat: 10.3157, lng: 123.8922 };

  useEffect(() => {
    // Voice overlay confirmation
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(`Help is on the way. ${resource.name} has been notified.`);
      const voices = window.speechSynthesis.getVoices();
      const englishVoice = voices.find(v => v.lang.startsWith('en') && v.name.includes('Female')) || voices.find(v => v.lang.startsWith('en'));
      if (englishVoice) utterance.voice = englishVoice;
      window.speechSynthesis.speak(utterance);
    }
  }, [resource]);

  useEffect(() => {
    if (stage === 'Arrived') {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance("Help has arrived.");
        window.speechSynthesis.speak(utterance);
      }
    }
  }, [stage]);

  return (
    <div style={styles.container}>
      <MapView callerLoc={finalCallerLoc} resource={resource} progress={progress} />
      
      <div style={styles.card}>
        <ResourceStrip resource={resource} />
        
        <div style={styles.statusWrapper}>
          <StatusBar currentStageIndex={stageIndex} />
        </div>
        
        <div style={styles.botConfirmation}>
          Help is on the way. Wait safely.
        </div>
        
        <div style={styles.buttonWrapper}>
          <button onClick={onEnd} style={styles.endBtn}>
            <PhoneOff size={24} />
            END CALL
          </button>
        </div>
        
        {stage === 'Arrived' && (
          <div style={styles.arrivedOverlay}>
            <style dangerouslySetInnerHTML={{ __html: `
              @keyframes fade-scale {
                from { opacity: 0; transform: scale(0.95); }
                to { opacity: 1; transform: scale(1); }
              }
            ` }} />
            <h1>Help Has Arrived</h1>
            <p>Please meet the responders at your location.</p>
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  container: {
    height: '100%',
    width: '100%',
    display: 'flex',
    flexDirection: 'column',
    backgroundColor: colors.background,
    overflow: 'hidden',
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: '20px 20px 0 0',
    boxShadow: '0 -4px 24px rgba(13, 27, 94, 0.12)',
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    marginTop: '-20px', // overlap map slightly
    zIndex: 2,
    position: 'relative',
  },
  statusWrapper: {
    paddingTop: '16px',
    borderTop: `1px solid ${colors.border}`,
  },
  botConfirmation: {
    padding: '20px',
    textAlign: 'center',
    fontFamily: type.bodyFont,
    fontSize: type.botMessage,
    color: colors.textPrimary,
    fontWeight: type.medium,
  },
  buttonWrapper: {
    padding: '0 20px',
    paddingBottom: 'calc(20px + env(safe-area-inset-bottom, 16px))',
    marginTop: 'auto',
  },
  endBtn: {
    width: '100%',
    height: '56px',
    borderRadius: '999px',
    backgroundColor: 'transparent',
    color: colors.danger,
    border: `2px solid ${colors.danger}`,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    fontFamily: type.displayFont,
    fontWeight: type.bold,
    fontSize: type.button,
    cursor: 'pointer',
  },
  arrivedOverlay: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(255,255,255,0.95)',
    zIndex: 10,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: '20px 20px 0 0',
    animation: 'fade-scale 400ms ease-out',
    fontFamily: type.displayFont,
    color: colors.success,
  }
};
