'use client';

import { Rocket } from 'lucide-react';

interface LogoProps {
  size?: number;
  className?: string;
}

export function Logo({ size = 48, className = '' }: LogoProps) {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      {/* Logo Icon Container */}
      <div 
        className="relative flex items-center justify-center rounded-xl bg-gradient-to-br from-[#6366F1] to-[#A855F7] shadow-lg"
        style={{ width: size, height: size }}
      >
        {/* G Letter */}
        <span 
          className="font-orbitron font-bold text-white"
          style={{ fontSize: size * 0.5 }}
        >
          G
        </span>
        {/* Small rocket decoration */}
        <Rocket 
          className="absolute text-white/80" 
          size={size * 0.25} 
          style={{ 
            top: size * 0.15, 
            right: size * 0.15,
            transform: 'rotate(45deg)'
          }} 
        />
      </div>
      
      {/* Brand Text */}
      <span 
        className="font-orbitron font-semibold text-white drop-shadow-[0_0_12px_rgba(139,92,246,0.6)]"
        style={{ fontSize: size * 0.6 }}
      >
        Galaxy Grade
      </span>
    </div>
  );
}
