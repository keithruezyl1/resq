import React from 'react';
import CategoryBadge from './CategoryBadge';
import { Phone } from 'lucide-react';
import { colors } from '../constants/colors';
import { type } from '../constants/typography';

export default function ResourceStrip({ resource }) {
  if (!resource) return null;

  return (
    <div style={styles.container}>
      <CategoryBadge category={resource.category} />
      
      <div style={styles.info}>
        <div style={styles.name}>{resource.name}</div>
        <div style={styles.etaRow}>
          <span style={styles.typeLabel}>{resource.category}</span>
          <span style={styles.dot}>•</span>
          <div style={styles.etaBadge}>{resource.eta} MIN ETA</div>
        </div>
      </div>
      
      <a href={`tel:${resource.phone.replace(/[^0-9]/g, '')}`} style={styles.phoneLink} aria-label="Call resource">
        <Phone size={24} color={colors.primary} />
      </a>
    </div>
  );
}

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    height: '88px',
    padding: '0 20px',
    gap: '16px',
    backgroundColor: colors.surface,
  },
  info: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
  },
  name: {
    fontFamily: type.displayFont,
    fontSize: type.cardTitle,
    fontWeight: type.semibold,
    color: colors.textPrimary,
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  etaRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  typeLabel: {
    fontFamily: type.bodyFont,
    fontSize: type.label,
    fontWeight: type.medium,
    color: colors.textSecondary,
  },
  dot: {
    color: colors.textSecondary,
  },
  etaBadge: {
    backgroundColor: colors.accent,
    color: colors.primary,
    fontFamily: type.displayFont,
    fontWeight: type.semibold,
    fontSize: type.label,
    padding: '4px 10px',
    borderRadius: '999px',
  },
  phoneLink: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '48px',
    height: '48px',
    backgroundColor: colors.accent,
    borderRadius: '50%',
    flexShrink: 0,
    textDecoration: 'none',
  }
};
