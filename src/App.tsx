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

export default function App() {
  const [screen, setScreen] = useState('splash'); // 'splash' | 'voice' | 'processing' | 'dispatch' | 'end'
  const [intakeData, setIntakeData] = useState(null);
  const [matchedResource, setMatchedResource] = useState(null);
  const [callerLoc, setCallerLoc] = useState(null);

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
  }
};
