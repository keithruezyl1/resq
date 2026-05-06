import React from 'react';
import { colors } from '../constants/colors';
import { type } from '../constants/typography';

const STAGES = ['Dispatched', 'En Route', 'Arriving', 'Arrived'];

const GET_COLOR = (stageName) => {
  if (stageName === 'Dispatched') return colors.primary;
  if (stageName === 'En Route' || stageName === 'Arriving') return colors.warning;
  if (stageName === 'Arrived') return colors.success;
  return colors.border;
};

export default function StatusBar({ currentStageIndex }) {
  // calculate progress percentage based on index (0 to 3)
  const progressPercent = (currentStageIndex / (STAGES.length - 1)) * 100;
  const activeColor = GET_COLOR(STAGES[currentStageIndex]);

  return (
    <div style={styles.container}>
      <div style={styles.trackContainer}>
        <div style={styles.track} />
        <div style={{ ...styles.fill, width: `${progressPercent}%`, backgroundColor: activeColor }} />
        
        {STAGES.map((stage, i) => {
          const isActive = i <= currentStageIndex;
          const isCurrent = i === currentStageIndex;
          const nodeColor = isActive ? GET_COLOR(STAGES[i]) : colors.border;
          
          return (
            <div 
              key={stage} 
              style={{
                ...styles.dotWrapper,
                left: `${(i / (STAGES.length - 1)) * 100}%`
              }}
            >
              <div style={{
                ...styles.dot, 
                backgroundColor: nodeColor,
                boxShadow: isCurrent ? `0 0 0 4px ${nodeColor}33` : 'none'
              }} />
              <div style={{
                ...styles.label,
                color: isActive ? colors.textPrimary : colors.textSecondary,
                fontWeight: isActive ? type.bold : type.semibold,
              }}>
                {stage.toUpperCase()}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

const styles = {
  container: {
    height: '56px',
    padding: '0 56px', // Increased padding to pull tracker further inward
    width: '100%',
    boxSizing: 'border-box',
    display: 'flex',
    alignItems: 'center',
    backgroundColor: colors.surface,
  },
  trackContainer: {
    position: 'relative',
    height: '24px', // Space for dots above and labels below roughly
    width: '100%',
    display: 'flex',
    alignItems: 'center',
  },
  track: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: '4px',
    backgroundColor: colors.border,
    borderRadius: '999px',
  },
  fill: {
    position: 'absolute',
    left: 0,
    height: '4px',
    borderRadius: '999px',
    transition: 'width 800ms ease-out, background-color 300ms ease-out',
  },
  dotWrapper: {
    position: 'absolute',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    transform: 'translateX(-50%)',
  },
  dot: {
    width: '12px',
    height: '12px',
    borderRadius: '50%',
    transition: 'background-color 300ms ease-out, box-shadow 300ms ease-out',
    zIndex: 2,
    marginBottom: '8px',
  },
  label: {
    fontFamily: type.bodyFont,
    fontSize: type.badge,
    whiteSpace: 'nowrap',
  }
};
