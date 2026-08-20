import React from 'react';

interface CemXLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showTagline?: boolean;
  className?: string;
  inverted?: boolean; // For dark backgrounds
}

export const CemXLogo: React.FC<CemXLogoProps> = ({
  size = 'md',
  showTagline = true,
  className = '',
  inverted = false
}) => {
  // Dimensions & font scaling
  const configs = {
    sm: {
      cemText: 'text-lg',
      taglineText: 'text-[9px]',
      gap: 'gap-0.5',
      lineWidth: 'h-[1.5px]'
    },
    md: {
      cemText: 'text-2xl sm:text-3xl',
      taglineText: 'text-[11px] sm:text-[12px]',
      gap: 'gap-1',
      lineWidth: 'h-[2px]'
    },
    lg: {
      cemText: 'text-3xl sm:text-4xl',
      taglineText: 'text-xs sm:text-sm',
      gap: 'gap-1.5',
      lineWidth: 'h-[2px]'
    },
    xl: {
      cemText: 'text-4xl sm:text-5xl',
      taglineText: 'text-sm sm:text-base',
      gap: 'gap-2',
      lineWidth: 'h-[2.5px]'
    }
  };

  const current = configs[size];

  const darkColor = inverted ? 'text-white' : 'text-[#1E293B]';
  const orangeColor = inverted ? 'text-[#FB923C]' : 'text-[#C85014]';
  const lineColor = inverted ? 'bg-slate-500' : 'bg-[#334155]';
  const taglineColor = inverted ? 'text-slate-300' : 'text-[#1E293B]';

  return (
    <div className={`inline-flex flex-col items-start select-none font-sans ${className}`} id="cemx-india-brand-logo">
      {/* Brand Title: CemXindia */}
      <div className={`flex items-baseline tracking-tight font-extrabold ${current.cemText} leading-none`}>
        <span className={darkColor}>Cem</span>
        <span className={darkColor}>X</span>
        <span className={orangeColor}>india</span>
      </div>

      {/* Horizontal Divider Line & Tagline */}
      {showTagline && (
        <div className={`w-full flex flex-col ${current.gap} mt-1`}>
          <div className={`w-full ${current.lineWidth} ${lineColor} rounded-full opacity-90`} />
          <div className={`font-medium tracking-normal whitespace-nowrap ${current.taglineText} ${taglineColor}`}>
            A United Readymix Concrete Venture
          </div>
        </div>
      )}
    </div>
  );
};

export default CemXLogo;
