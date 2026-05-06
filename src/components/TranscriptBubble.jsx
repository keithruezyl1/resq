import React, { useEffect, useRef } from 'react';
import { colors } from '../constants/colors';
import { type } from '../constants/typography';

export default function TranscriptBubble({ sender, text }) {
  const isBot = sender === 'bot';
  
  return (
    <div style={{
      ...styles.container,
      justifyContent: isBot ? 'flex-start' : 'flex-end',
    }}>
      <div style={{
        ...styles.bubble,
        backgroundColor: isBot ? colors.accent : colors.primary,
        color: isBot ? colors.textPrimary : colors.textInverse,
        borderRadius: isBot ? '4px 16px 16px 16px' : '16px 4px 16px 16px',
        fontWeight: isBot ? type.medium : type.regular,
      }}>
        {text}
      </div>
    </div>
  );
}

export function TranscriptContainer({ transcript, interimUserText, interimBotText }) {
  const scrollRef = useRef(null);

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
      {interimUserText && (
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
    width: '100%',
  },
  bubble: {
    padding: '12px 16px',
    maxWidth: '80%',
    fontFamily: type.bodyFont,
    fontSize: type.body,
    lineHeight: 1.5,
    wordBreak: 'break-word',
  }
};
