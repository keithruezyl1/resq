import React from 'react';
import { ShieldCheck, ThumbsUp, ThumbsDown } from 'lucide-react';
import { colors } from '../constants/colors';
import { type } from '../constants/typography';

export default function EndScreen({ resource, onRestart }) {
  return (
    <div style={styles.container}>
      <div style={styles.content}>
        <ShieldCheck size={80} color={colors.success} style={{ marginBottom: '24px' }} />
        <h1 style={styles.title}>Stay safe.</h1>
        <p style={styles.subtitle}>
          {resource ? `${resource.name} has been notified and responded to your location.` : 'Emergency services were notified.'}
        </p>

        <div style={styles.feedbackSection}>
          <p style={styles.feedbackPrompt}>Was this response helpful?</p>
          <div style={styles.feedbackButtons}>
            <button style={styles.feedbackBtn}>
              <ThumbsUp size={24} color={colors.primary} />
            </button>
            <button style={styles.feedbackBtn}>
              <ThumbsDown size={24} color={colors.textSecondary} />
            </button>
          </div>
        </div>
      </div>

      <div style={styles.bottomControls}>
        <button onClick={onRestart} style={styles.restartBtn}>
          CALL AGAIN
        </button>
      </div>
    </div>
  );
}

const styles = {
  container: {
    height: '100%',
    width: '100%',
    backgroundColor: colors.background,
    display: 'flex',
    flexDirection: 'column',
  },
  content: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '0 20px',
    textAlign: 'center',
  },
  title: {
    fontFamily: type.displayFont,
    fontSize: '28px',
    fontWeight: type.bold,
    color: colors.textPrimary,
    margin: '0 0 12px 0',
  },
  subtitle: {
    fontFamily: type.bodyFont,
    fontSize: type.body,
    color: colors.textSecondary,
    margin: 0,
    maxWidth: '280px',
    lineHeight: 1.5,
  },
  feedbackSection: {
    marginTop: '48px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '16px',
  },
  feedbackPrompt: {
    fontFamily: type.bodyFont,
    fontSize: type.label,
    fontWeight: type.medium,
    color: colors.textPrimary,
    margin: 0,
  },
  feedbackButtons: {
    display: 'flex',
    gap: '16px',
  },
  feedbackBtn: {
    width: '56px',
    height: '56px',
    borderRadius: '50%',
    border: `1px solid ${colors.border}`,
    backgroundColor: colors.surface,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
  },
  bottomControls: {
    padding: '20px',
    paddingBottom: 'calc(20px + env(safe-area-inset-bottom, 16px))',
  },
  restartBtn: {
    width: '100%',
    height: '56px',
    borderRadius: '999px',
    backgroundColor: 'transparent',
    color: colors.primary,
    border: `2px solid ${colors.primary}`,
    fontFamily: type.displayFont,
    fontWeight: type.bold,
    fontSize: type.button,
    cursor: 'pointer',
  }
};
