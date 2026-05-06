import React from 'react';
import { Heart, Flame, Shield, AlertTriangle, ChevronRight } from 'lucide-react';
import { colors } from '../constants/colors';
import { type } from '../constants/typography';

const CATEGORY_STYLES = {
  MEDICAL:  { icon: Heart,          bg: '#FFEBEE',        color: '#E53935' },
  FIRE:     { icon: Flame,          bg: '#FFF3E0',        color: '#E65100' },
  CRIME:    { icon: Shield,         bg: '#E8EAF6',        color: '#3949AB' },
  DISASTER: { icon: AlertTriangle,  bg: '#FFF8E1',        color: '#F9A825' },
  OTHER:    { icon: ChevronRight,   bg: colors.accent,    color: colors.primary }
};

export default function CategoryBadge({ category, size = 48, iconSize = 24 }) {
  const normalized = CATEGORY_STYLES[category] ? category : 'OTHER';
  const config = CATEGORY_STYLES[normalized];
  const Icon = config.icon;

  return (
    <div style={{
      ...styles.container,
      width: size,
      height: size,
      backgroundColor: config.bg,
      color: config.color,
    }}>
      <Icon size={iconSize} />
    </div>
  );
}

const styles = {
  container: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: '12px',
    flexShrink: 0
  }
};
