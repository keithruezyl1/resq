import React from 'react';
import { colors } from '../constants/colors';

export default function Waveform({ isListening, isBotSpeaking }) {
  const bars = [1, 2, 3, 4, 5];
  
  // Decide color and active state
  let barColor = colors.primaryLight;
  let active = false;
  
  if (isBotSpeaking) {
    barColor = colors.primary;
    active = true;
  } else if (isListening) {
    barColor = colors.primaryLight;
    active = true;
  }

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes waveform {
          0%, 100% { transform: scaleY(0.15); }
          50% { transform: scaleY(1.0); }
        }
      ` }} />
      <div style={styles.container}>
        {bars.map((i) => (
          <div
            key={i}
            style={{
              ...styles.bar,
              backgroundColor: barColor,
              animationName: active ? 'waveform' : 'none',
              animationDuration: '600ms',
              animationTimingFunction: 'ease-in-out',
              animationIterationCount: 'infinite',
              animationDelay: `${i * 80}ms`,
              transform: active ? undefined : 'scaleY(0.15)'
            }}
          />
        ))}
      </div>
    </>
  );
}

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '4px',
    height: '60px', // Give enough vertical space for the scaleY
  },
  bar: {
    width: '4px',
    height: '40px',
    borderRadius: '999px',
    transformOrigin: 'center',
    transition: 'transform 0.2s, background-color 0.3s',
  }
};
