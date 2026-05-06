import React, { useEffect, useRef } from 'react';
import { colors } from '../constants/colors';
import { type } from '../constants/typography';
import resqAgentAvatar from '../assets/resq_agent.png';
import resqCallerAvatar from '../assets/resq_caller.png';

export default function TranscriptBubble({ sender, text }) {
  const isBot = sender === 'bot';
  const avatarSrc = isBot ? resqAgentAvatar : resqCallerAvatar;
  const avatarAlt = isBot ? 'ResQ agent' : 'Caller';
  
  return (
    <div style={{
      ...styles.container,
      justifyContent: isBot ? 'flex-start' : 'flex-end',
    }}>
      {isBot && (
        <img src={avatarSrc} alt={avatarAlt} style={styles.avatar} />
      )}
      <div style={{
        ...styles.bubble,
        backgroundColor: isBot ? colors.accent : colors.primary,
        color: isBot ? colors.textPrimary : colors.textInverse,
        borderRadius: isBot ? '4px 16px 16px 16px' : '16px 4px 16px 16px',
        fontWeight: isBot ? type.medium : type.regular,
      }}>
        {text}
      </div>
      {!isBot && (
        <img src={avatarSrc} alt={avatarAlt} style={styles.avatar} />
      )}
    </div>
  );
}

export function TranscriptContainer({ transcript, interimUserText, interimBotText }) {
  const scrollRef = useRef(null);
  const latestUserMessage = [...transcript].reverse().find((msg) => msg.sender === 'user')?.text || "";
  const shouldShowInterimUserText =
    interimUserText &&
    interimUserText.trim().replace(/\s+/g, " ").toLowerCase() !== latestUserMessage.trim().replace(/\s+/g, " ").toLowerCase();

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [transcript, interimUserText, interimBotText]);

  return (
    <div ref={scrollRef} style={styles.list}>
      {transcript.map((msg, idx) => (
        <TranscriptBubble key={idx} sender={msg.sender} text={msg.text} />
      ))}
      {shouldShowInterimUserText && (
        <div style={{ opacity: 0.7 }}>
          <TranscriptBubble sender="user" text={interimUserText} />
        </div>
      )}
      {interimBotText && (
        <div style={{ opacity: 0.7 }}>
          <TranscriptBubble sender="bot" text={interimBotText} />
        </div>
      )}
    </div>
  );
}

const styles = {
  list: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    overflowY: 'auto',
    padding: '20px',
    flex: 1,
  },
  container: {
    display: 'flex',
    alignItems: 'flex-end',
    gap: '8px',
    width: '100%',
  },
  avatar: {
    width: '36px',
    height: '36px',
    borderRadius: '50%',
    objectFit: 'cover',
    flexShrink: 0,
    backgroundColor: colors.surface,
    border: `1px solid ${colors.border}`,
  },
  bubble: {
    padding: '12px 16px',
    maxWidth: 'calc(80% - 44px)',
    fontFamily: type.bodyFont,
    fontSize: type.body,
    lineHeight: 1.5,
    wordBreak: 'break-word',
  }
};
