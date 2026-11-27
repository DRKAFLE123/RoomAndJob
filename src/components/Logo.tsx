import React from 'react';
import Image from 'next/image';

interface LogoProps {
  className?: string;
  showText?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const Logo: React.FC<LogoProps> = ({ 
  className = '', 
  showText = true,
  size = 'md' 
}) => {
  const dimensions = {
    sm: { width: 34, height: 34, text: 'text-lg', subtext: 'text-[9px]' },
    md: { width: 42, height: 42, text: 'text-xl', subtext: 'text-[10px]' },
    lg: { width: 60, height: 60, text: 'text-2xl', subtext: 'text-xs' }
  }[size];

  return (
    <div className={`flex items-center gap-2.5 select-none ${className}`}>
      <div className="relative flex-shrink-0">
        <Image 
          src="/logo.svg" 
          alt="RoomAndJob Logo" 
          width={dimensions.width} 
          height={dimensions.height}
          priority
          className="h-auto object-contain"
        />
      </div>
      {showText && (
        <div className="flex flex-col leading-tight">
          <span className={`font-black tracking-tight text-[#073B70] ${dimensions.text}`}>
            Room<span className="text-[#FF8500]">And</span>Job
          </span>
          <span className={`font-semibold tracking-wider text-[#FF8500] uppercase ${dimensions.subtext}`}>
            Post and Earn
          </span>
        </div>
      )}
    </div>
  );
};
