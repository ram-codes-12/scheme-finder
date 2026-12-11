import React from 'react';
import { Landmark, TrendingUp, Sparkles, Shield, Award } from 'lucide-react';

interface UdyamSetuLogoProps {
  variant?: 'full' | 'mark' | 'footer' | 'compact';
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const UdyamSetuLogo: React.FC<UdyamSetuLogoProps> = ({
  variant = 'full',
  className = '',
  size = 'md',
}) => {
  const getEmblemSize = () => {
    switch (size) {
      case 'sm':
        return 'w-8 h-8';
      case 'lg':
        return 'w-12 h-12';
      case 'md':
      default:
        return 'w-10 h-10';
    }
  };

  const getIconSize = () => {
    switch (size) {
      case 'sm':
        return 'w-4 h-4';
      case 'lg':
        return 'w-6 h-6';
      case 'md':
      default:
        return 'w-5 h-5';
    }
  };

  // The Brand Emblem: Geometric squircle with gold & emerald duality and institutional pillar
  const Emblem = (
    <div className={`relative ${getEmblemSize()} shrink-0 group-hover:scale-105 transition-transform duration-200`}>
      {/* Outer Glow / Trim Ring */}
      <div className="absolute inset-0 rounded-xl bg-gradient-to-tr from-[#D97706] via-[#FBBF24] to-[#2D6A4F] p-[1.5px] shadow-md">
        <div className="w-full h-full rounded-[10px] bg-[#141B13] flex items-center justify-center relative overflow-hidden">
          {/* Subtle diagonal background split */}
          <div className="absolute -top-3 -right-3 w-8 h-8 bg-gradient-to-br from-[#D97706]/30 to-transparent rounded-full blur-xs" />
          <div className="absolute -bottom-3 -left-3 w-8 h-8 bg-gradient-to-tr from-[#2D6A4F]/40 to-transparent rounded-full blur-xs" />
          
          {/* Core Institutional Gateway Symbol */}
          <div className="relative z-10 flex items-center justify-center">
            <Landmark className={`${getIconSize()} text-[#FBBF24]`} />
            <span className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full bg-[#52B788] ring-1 ring-[#141B13]" />
          </div>
        </div>
      </div>

      {/* Live Active Status Node */}
      <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-[#2D6A4F] border-2 border-[#121811] rounded-full flex items-center justify-center shadow-xs">
        <span className="w-1.5 h-1.5 bg-[#52B788] rounded-full animate-ping" />
      </span>
    </div>
  );

  if (variant === 'mark') {
    return <div className={`inline-flex items-center ${className}`}>{Emblem}</div>;
  }

  if (variant === 'footer') {
    return (
      <div className={`flex items-center gap-3 ${className}`}>
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#D97706] to-[#2D6A4F] p-[1px] shadow-sm">
          <div className="w-full h-full bg-[#121811] rounded-[7px] flex items-center justify-center">
            <Landmark className="w-4 h-4 text-[#FBBF24]" />
          </div>
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="text-base font-bold text-[#FFFFFF] tracking-tight font-display">
              UdyamSetu AI
            </span>
            <span className="text-[10px] font-semibold bg-[#222C20] text-[#A7D7C5] px-2 py-0.5 rounded-full border border-[#2D6A4F]/50">
              उद्यम सेतु
            </span>
          </div>
          <p className="text-[11px] text-[#858A80]">
            National MSME Beneficiary & Scheme Verification Platform
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      {Emblem}
      <div>
        <div className="flex items-center gap-2">
          <span className="text-xl sm:text-2xl font-black tracking-tight text-[#FFFFFF] flex items-center gap-1.5 font-display">
            UdyamSetu
            <span className="text-[10px] font-bold tracking-widest uppercase text-[#FBBF24] px-1.5 py-0.5 rounded-md bg-[#253023] border border-[#FBBF24]/30 shadow-2xs font-mono">
              AI GovTech
            </span>
          </span>
          <span className="hidden sm:inline-block text-xs bg-[#243522] text-[#A7D7C5] font-semibold px-2.5 py-0.5 rounded-full border border-[#2D6A4F]/60">
            उद्यम सेतु
          </span>
        </div>
        <p className="text-[11px] text-[#A5A399] font-medium hidden sm:block">
          Empowering India's Micro & Underserved Entrepreneurs
        </p>
      </div>
    </div>
  );
};
