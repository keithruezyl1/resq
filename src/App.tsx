/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import SplashScreen from './screens/SplashScreen';
import VoiceScreen from './screens/VoiceScreen';
import ProcessingScreen from './screens/ProcessingScreen';
import DispatchScreen from './screens/DispatchScreen';
import EndScreen from './screens/EndScreen';
import { playHangupTone } from './utils/audioTones';
import { HelpCircle } from 'lucide-react';

export default function App() {
  const [screen, setScreen] = useState('splash'); // 'splash' | 'voice' | 'processing' | 'dispatch' | 'end'
  const [intakeData, setIntakeData] = useState(null);
  const [matchedResource, setMatchedResource] = useState(null);
  const [callerLoc, setCallerLoc] = useState(null);
  const [isHelpOpen, setIsHelpOpen] = useState(false);

  const startVoice = () => {
    setScreen('voice');
  };

  const handleIntakeComplete = (data) => {
    setIntakeData(data);
    setScreen('processing');
  };

  const handleMatchComplete = ({ resource, callerLoc }) => {
    setMatchedResource(resource);
    setCallerLoc(callerLoc);
    setScreen('dispatch');
  };

  const handleEndCall = () => {
    playHangupTone();
    // Need to cancel speech synthesis when manually ending
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setScreen('end');
  };

  const handleRestart = () => {
    setIntakeData(null);
    setMatchedResource(null);
    setCallerLoc(null);
    setScreen('splash');
  };

  return (
    <div style={styles.appContainer}>
      <div style={styles.mobileFrame}>
        {screen === 'splash' && <SplashScreen onStart={startVoice} />}
        {screen === 'voice' && <VoiceScreen onComplete={handleIntakeComplete} onCancel={handleEndCall} />}
        {screen === 'processing' && <ProcessingScreen intakeData={intakeData} onMatchComplete={handleMatchComplete} />}
        {screen === 'dispatch' && <DispatchScreen intakeData={intakeData} resource={matchedResource} callerLoc={callerLoc} onEnd={handleEndCall} />}
        {screen === 'end' && <EndScreen resource={matchedResource} onRestart={handleRestart} />}
      </div>
      <div
        style={styles.helpWrapper}
        onMouseEnter={() => setIsHelpOpen(true)}
        onMouseLeave={() => setIsHelpOpen(false)}
      >
        {isHelpOpen && (
          <div style={styles.helpPopup} role="status">
            <div style={styles.helpTitle}>if app is not working, its either:</div>
            <ol style={styles.helpList}>
              <li>Google Gemini API key has hit rate limit</li>
              <li>API key has been rotated</li>
              <li>wa nami kabaw hehehuhu</li>
            </ol>
            <div style={styles.helpSignature}>- Team Marteam</div>
          </div>
        )}
        <button
          type="button"
          aria-label="Help"
          aria-expanded={isHelpOpen}
          style={styles.helpButton}
          onClick={() => setIsHelpOpen((open) => !open)}
          onFocus={() => setIsHelpOpen(true)}
          onBlur={() => setIsHelpOpen(false)}
        >
          <HelpCircle size={22} />
        </button>
      </div>
    </div>
  );
}

const styles = {
  appContainer: {
    width: '100vw',
    height: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E2E8F0', // Backdrop color outside mobile frame
  },
  mobileFrame: {
    width: '100%',
    maxWidth: '430px', /* Target 375px up to 430px */
    height: '100%',
    maxHeight: '100%',
    margin: '0 auto',
    backgroundColor: '#FFFFFF',
    position: 'relative',
    overflow: 'hidden',
    boxShadow: '0 0 32px rgba(0,0,0,0.1)',
  },
  helpWrapper: {
    position: 'fixed',
    right: '20px',
    bottom: '20px',
    zIndex: 20,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-end',
    gap: '10px',
  },
  helpButton: {
    width: '46px',
    height: '46px',
    borderRadius: '999px',
    border: '1px solid rgba(15, 23, 42, 0.16)',
    backgroundColor: '#FFFFFF',
    color: '#1D4ED8',
    boxShadow: '0 8px 24px rgba(15, 23, 42, 0.16)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
  },
  helpPopup: {
    width: '280px',
    padding: '14px 16px',
    borderRadius: '8px',
    backgroundColor: '#0F172A',
    color: '#F8FAFC',
    boxShadow: '0 14px 36px rgba(15, 23, 42, 0.28)',
    fontFamily: 'Inter, system-ui, sans-serif',
    fontSize: '13px',
    lineHeight: 1.45,
  },
  helpTitle: {
    fontWeight: 700,
    marginBottom: '8px',
  },
  helpList: {
    margin: 0,
    paddingLeft: '18px',
    color: '#F8FAFC',
  },
  helpSignature: {
    marginTop: '10px',
    fontWeight: 700,
    textAlign: 'right',
  },
};
