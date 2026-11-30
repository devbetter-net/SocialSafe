import type { PlatformId } from '../types/security';

interface PlatformIconProps {
  platformId: PlatformId;
  className?: string;
}

export function PlatformIcon({ platformId, className = 'w-5 h-5' }: PlatformIconProps) {
  switch (platformId) {
    case 'facebook':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect width="24" height="24" rx="6" fill="#1877F2" />
          <path
            d="M15.4 12.8L15.9 9.7H12.9V7.7C12.9 6.8 13.3 6 14.7 6H16.1V3.3C16.1 3.3 14.8 3.1 13.6 3.1C11.1 3.1 9.5 4.6 9.5 7.4V9.7H6.8V12.8H9.5V20.5H12.9V12.8H15.4Z"
            fill="white"
          />
        </svg>
      );
    case 'tiktok':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect width="24" height="24" rx="6" fill="#0F172A" />
          <path
            d="M16.9 9.5C15.5 9.5 14.2 8.7 13.6 7.5V14.4C13.6 16.9 11.6 18.9 9.1 18.9C6.6 18.9 4.6 16.9 4.6 14.4C4.6 12 6.5 10.1 8.9 9.9V12.3C7.8 12.5 7 13.4 7 14.4C7 15.6 7.9 16.5 9.1 16.5C10.3 16.5 11.2 15.6 11.2 14.4V4.8H13.6C13.8 6.3 15.2 7.4 16.9 7.4V9.5Z"
            fill="white"
          />
        </svg>
      );
    case 'instagram':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect width="24" height="24" rx="6" fill="#E1306C" />
          <rect x="5" y="5" width="14" height="14" rx="4" stroke="white" strokeWidth="1.8" />
          <circle cx="12" cy="12" r="3.2" stroke="white" strokeWidth="1.8" />
          <circle cx="16.2" cy="7.8" r="1" fill="white" />
        </svg>
      );
    case 'threads':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect width="24" height="24" rx="6" fill="#1E293B" />
          <path
            d="M12.2 6.2C9 6.2 6.6 8.6 6.6 12C6.6 15.4 9 17.8 12.4 17.8C14.7 17.8 16.4 16.8 17.2 15.2L15.4 14.3C14.8 15.3 13.7 15.9 12.4 15.9C10.1 15.9 8.6 14.3 8.6 12C8.6 9.7 10.1 8.1 12.2 8.1C13.8 8.1 15 9.1 15.3 10.7C14.6 10.3 13.7 10.1 12.8 10.1C11 10.1 9.7 11.2 9.7 12.7C9.7 14.2 10.9 15.2 12.6 15.2C14.1 15.2 15.2 14.4 15.5 13.2C16.2 13.6 17.4 13.1 17.4 11.5C17.4 8.3 15.2 6.2 12.2 6.2ZM12.5 13.5C11.8 13.5 11.4 13.1 11.4 12.6C11.4 12 11.9 11.6 12.7 11.6C13.4 11.6 13.9 11.9 14.1 12.4C13.9 13.1 13.3 13.5 12.5 13.5Z"
            fill="white"
          />
        </svg>
      );
    case 'x':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect width="24" height="24" rx="6" fill="#0F172A" />
          <path
            d="M17.3 5.5H19.6L14.5 11.3L20.5 19H15.8L12.1 14.2L7.9 19H5.6L11 12.8L5.3 5.5H10.1L13.4 9.9L17.3 5.5ZM16.5 17.6H17.8L9.3 6.8H7.9L16.5 17.6Z"
            fill="white"
          />
        </svg>
      );
  }
}
