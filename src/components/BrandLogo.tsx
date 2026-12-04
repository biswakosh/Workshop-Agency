import React from 'react';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  theme?: 'light' | 'dark';
  variant?: 'workshop' | 'vrdesk';
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 'md',
  theme = 'light',
  variant = 'workshop',
  className = ''
}) => {
  const dims =
    size === 'sm' ? 'w-7 h-7' : size === 'lg' ? 'w-10 h-10' : 'w-8 h-8';

  if (variant === 'vrdesk') {
    return (
      <span
        className={`${dims} inline-flex items-center justify-center rounded-xl shrink-0 shadow-xs overflow-hidden ${className}`}
        style={{ backgroundColor: '#0066FF' }}
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 36 36"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full"
        >
          <rect width="36" height="36" rx="9" fill="url(#vrdeskGrad)" />
          {/* Crisp white geometric V wing / checkmark emblem */}
          <path
            d="M8.5 11.5L16.5 24.5L27.5 10.5"
            stroke="#FFFFFF"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M15.5 11.5L19.5 17.5L23.5 11.5"
            stroke="#BAE6FD"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <defs>
            <linearGradient id="vrdeskGrad" x1="0" y1="0" x2="36" y2="36" gradientUnits="userSpaceOnUse">
              <stop stopColor="#2563EB" />
              <stop offset="1" stopColor="#0052D4" />
            </linearGradient>
          </defs>
        </svg>
      </span>
    );
  }

  const bgFill = theme === 'dark' ? '#0F172A' : '#0B1220';
  const strokeMain = '#FFFFFF';
  const accentColor = 'var(--brand-accent, #2563EB)';

  return (
    <span
      className={`${dims} inline-flex items-center justify-center rounded-xl shrink-0 shadow-xs ring-1 ${
        theme === 'dark' ? 'ring-white/15' : 'ring-slate-900/10'
      } overflow-hidden ${className}`}
      style={{ backgroundColor: bgFill }}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full"
      >
        {/* Subtle precision architectural corner grid accent */}
        <path
          d="M0 0H36V36H0V0Z"
          fill="url(#workshopLogoGrad)"
          fillOpacity="0.22"
        />
        {/* Interlocking geometric W prism */}
        <path
          d="M7.5 10.5L12.5 25.5L18 14L23.5 25.5L28.5 10.5"
          stroke={strokeMain}
          strokeWidth="2.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Architectural apex precision node */}
        <circle cx="18" cy="8.5" r="2.1" fill={accentColor} />
        <defs>
          <linearGradient
            id="workshopLogoGrad"
            x1="0"
            y1="0"
            x2="36"
            y2="36"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#3B82F6" />
            <stop offset="1" stopColor="#0F172A" stopOpacity="0" />
          </linearGradient>
        </defs>
      </svg>
    </span>
  );
};
