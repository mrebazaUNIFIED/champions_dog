import { Icon } from './Icon';
import { MATCH_STATUS_LABELS, type MatchStatus } from '../../types';

export function MatchStatusBadge({ status, className = '' }: { status: MatchStatus; className?: string }) {
  if (status === 'live') {
    return (
      <span className={`inline-flex items-center gap-1.5 rounded-full bg-primary-container/15 px-2.5 py-0.5 font-label text-[11px] text-primary-fixed-dim ${className}`}>
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary-container opacity-75" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-primary-container" />
        </span>
        {MATCH_STATUS_LABELS.live}
      </span>
    );
  }
  if (status === 'finished') {
    return (
      <span className={`inline-flex items-center rounded-full bg-surface-container-high px-2.5 py-0.5 font-label text-[11px] text-on-surface-variant ${className}`}>
        {MATCH_STATUS_LABELS.finished}
      </span>
    );
  }
  return (
    <span className={`inline-flex items-center rounded-full bg-surface-container px-2.5 py-0.5 font-label text-[11px] text-on-surface-variant ${className}`}>
      {MATCH_STATUS_LABELS.scheduled}
    </span>
  );
}

/** Marca que un partido se definió por reclamo/W.O. (marcador forzado, sin jugarse). */
export function WalkoverBadge({ className = '' }: { className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border border-secondary-container/30 bg-secondary-container/10 px-2 py-0.5 font-label text-[10px] uppercase tracking-wide text-secondary-fixed ${className}`}
    >
      <Icon name="gavel" className="text-xs" /> Por reclamo
    </span>
  );
}
