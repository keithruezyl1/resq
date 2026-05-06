import React, { useEffect, useState } from 'react';
import { matchResource } from '../utils/matchResource';
import { geocodeLocation } from '../utils/geocode';
import CategoryBadge from '../components/CategoryBadge';
import { colors } from '../constants/colors';
import { type } from '../constants/typography';

export default function ProcessingScreen({ intakeData, onMatchComplete }) {
  const [dots, setDots] = useState('');

  useEffect(() => {
    // Animate dots
    const intId = setInterval(() => {
      setDots(prev => prev.length >= 3 ? '' : prev + '.');
    }, 400);

    let isMounted = true;

    const processIntake = async () => {
      // Use geocode to determine lat/lng of caller
      const coords = await geocodeLocation(intakeData?.location);
      
      // Match the optimally close resource
      const matched = matchResource(intakeData?.emergencyType, coords);

      if (isMounted) {
        // Speak transition phrase
        if ('speechSynthesis' in window) {
          const phrase = `I need you to hang tight, we're trying to contact the nearest ${matched.category.toLowerCase()} unit from ${matched.name} for you.`;
          const utterance = new SpeechSynthesisUtterance(phrase);
          const voices = window.speechSynthesis.getVoices();
          const englishVoice = voices.find(v => v.lang.startsWith('en') && v.name.includes('Female')) || voices.find(v => v.lang.startsWith('en'));
          if (englishVoice) utterance.voice = englishVoice;
          
          utterance.rate = 1.25;
          utterance.pitch = 1.0;
          
          utterance.onend = () => {
            if (isMounted) {
              onMatchComplete({ resource: matched, callerLoc: coords });
            }
          };
          window.speechSynthesis.speak(utterance);
        } else {
          setTimeout(() => {
            onMatchComplete({ resource: matched, callerLoc: coords });
          }, 3000);
        }
      }
    };

    processIntake();

    return () => {
      isMounted = false;
      clearInterval(intId);
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [intakeData, onMatchComplete]);

  return (
    <div style={styles.container}>
      <CategoryBadge category={intakeData?.emergencyType || 'OTHER'} size={80} iconSize={40} />
      <div style={styles.textContainer}>
        <div style={styles.title}>Connecting you to help{dots}</div>
        <div style={styles.subtitle}>{intakeData?.emergencyType || 'EMERGENCY'}</div>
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
    alignItems: 'center',
    justifyContent: 'center',
    gap: '32px',
  },
  textContainer: {
    textAlign: 'center',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  title: {
    fontFamily: type.bodyFont,
    fontWeight: type.medium,
    fontSize: type.botMessage,
    color: colors.textPrimary,
  },
  subtitle: {
    fontFamily: type.displayFont,
    fontWeight: type.semibold,
    fontSize: type.label,
    color: colors.textSecondary,
    textTransform: 'uppercase',
  }
};
