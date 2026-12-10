import { X } from 'lucide-react';

interface AlertBannerProps {
  message: string;
  variant?: 'warning' | 'danger';
  onDismiss?: () => void;
  compact?: boolean;
}

export function AlertBanner({
  message,
  variant = 'warning',
  onDismiss,
  compact = false,
}: AlertBannerProps) {
  const classes = [
    compact ? 'drawer-notice' : 'banner-alert',
    variant === 'danger' ? 'banner-alert-danger' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={classes} role="alert">
      <span>{message}</span>
      {onDismiss && (
        <button
          type="button"
          className="icon-btn"
          onClick={onDismiss}
          aria-label="Tutup pesan"
        >
          <X size={compact ? 14 : 16} />
        </button>
      )}
    </div>
  );
}
