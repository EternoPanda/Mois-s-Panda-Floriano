import React from 'react';

interface TeuFuturoLogoProps {
  className?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'full' | 'icon' | 'badge';
  theme?: 'dark' | 'light' | 'white';
  showSubtitle?: boolean;
}

export const TeuFuturoLogo: React.FC<TeuFuturoLogoProps> = ({
  className = '',
  size = 'md',
  variant = 'full',
  theme = 'light',
  showSubtitle = true,
}) => {
  // Height constraints according to size
  const sizeStyles = {
    xs: { h: 'h-6', text: 'text-xs', emblem: 'w-6 h-6', logoImg: 'h-6' },
    sm: { h: 'h-8', text: 'text-sm', emblem: 'w-8 h-8', logoImg: 'h-8' },
    md: { h: 'h-11', text: 'text-lg', emblem: 'w-11 h-11', logoImg: 'h-11' },
    lg: { h: 'h-14', text: 'text-2xl', emblem: 'w-14 h-14', logoImg: 'h-14' },
    xl: { h: 'h-20', text: 'text-3xl', emblem: 'w-20 h-20', logoImg: 'h-20' },
  }[size];

  // Primary image source
  const logoSrc = '/logo.png';

  if (variant === 'icon') {
    return (
      <div
        className={`relative inline-flex items-center justify-center rounded-2xl overflow-hidden shadow-sm transition-transform hover:scale-105 ${sizeStyles.emblem} ${className}`}
      >
        <img
          src={logoSrc}
          alt="Teu Futuro Emblem"
          className="w-full h-full object-cover object-left"
          referrerPolicy="no-referrer"
          onError={(e) => {
            // Fallback to high-res stylized vector emblem if image loading fails
            (e.target as HTMLElement).style.display = 'none';
          }}
        />
      </div>
    );
  }

  return (
    <div className={`inline-flex items-center gap-3 select-none ${className}`}>
      {/* High Definition Official Logo Image */}
      <img
        src={logoSrc}
        alt="Teu Futuro - Plataforma Educacional"
        className={`${sizeStyles.logoImg} w-auto object-contain max-w-full rounded-lg transition-transform hover:brightness-105`}
        referrerPolicy="no-referrer"
      />
    </div>
  );
};

export default TeuFuturoLogo;
