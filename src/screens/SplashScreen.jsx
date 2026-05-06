import React from 'react';
import { colors } from '../constants/colors';
import { type } from '../constants/typography';

export default function SplashScreen({ onStart }) {
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes scroll {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
      ` }} />
      <div style={styles.container}>
        <div style={styles.content}>
        <div style={styles.brand}>
          <h1 style={styles.logo}>ResQ</h1>
          <p style={styles.tagline}>Speak once. Help comes.</p>
        </div>
        
        <button 
          style={styles.cta}
          onMouseDown={(e) => { e.currentTarget.style.transform = 'scale(0.97)'; }}
          onMouseUp={(e) => { e.currentTarget.style.transform = 'scale(1)'; }}
          onMouseLeave={(e) => { e.currentTarget.style.transform = 'scale(1)'; }}
          onClick={onStart}
        >
          TAP TO CALL RESQ
        </button>
      </div>

      <div style={styles.tickerContainer}>
        <div style={styles.ticker}>
          Medical Emergency • Fire Incident • Crime / Police • Natural Disaster • Evacuation • Medical Emergency • Fire Incident
        </div>
      </div>
    </div>
    </>
  );
}

const styles = {
  container: {
    height: '100%',
    width: '100%',
    backgroundColor: colors.primary,
    display: 'flex',
    flexDirection: 'column',
    position: 'relative',
    overflow: 'hidden',
  },
  content: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    padding: '0 20px',
    gap: '64px',
  },
  brand: {
    textAlign: 'center',
  },
  logo: {
    fontFamily: type.displayFont,
    fontSize: '40px',
    fontWeight: type.bold,
    color: colors.surface,
    margin: 0,
    letterSpacing: '-0.5px',
  },
  tagline: {
    fontFamily: type.bodyFont,
    fontSize: '16px',
    color: 'rgba(255, 255, 255, 0.8)',
    margin: '8px 0 0 0',
  },
  cta: {
    width: '100%',
    height: '56px',
    minHeight: '56px',
    backgroundColor: colors.surface,
    color: colors.primary,
    border: 'none',
    borderRadius: '999px',
    fontFamily: type.displayFont,
    fontSize: type.button,
    fontWeight: type.bold,
    cursor: 'pointer',
    transition: 'transform 0.1s ease',
    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)',
    WebkitTapHighlightColor: 'transparent',
  },
  tickerContainer: {
    position: 'absolute',
    bottom: 'env(safe-area-inset-bottom, 16px)',
    left: 0,
    right: 0,
    overflow: 'hidden',
    whiteSpace: 'nowrap',
    padding: '12px 0',
  },
  ticker: {
    fontFamily: type.bodyFont,
    fontSize: '12px',
    color: 'rgba(255, 255, 255, 0.6)',
    animation: 'scroll 20s linear infinite',
  }
};
