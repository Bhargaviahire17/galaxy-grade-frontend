'use client';

import { useState, useEffect } from 'react';

interface Star {
  id: number;
  delay: number;
  size: number;
  left: string;
  top: string;
}

interface FloatingStarProps {
  delay: number;
  size: number;
  left: string;
  top: string;
}

function FloatingStar({ delay, size, left, top }: FloatingStarProps) {
  return (
    <div
      className="absolute rounded-full bg-white/60 animate-twinkle"
      style={{
        width: size,
        height: size,
        left,
        top,
        animationDelay: `${delay}s`,
        boxShadow: '0 0 4px rgba(255, 255, 255, 0.4), 0 0 8px rgba(124, 92, 255, 0.2)',
      }}
    />
  );
}

interface StarFieldProps {
  count?: number;
  className?: string;
}

export function StarField({ count = 60, className = '' }: StarFieldProps) {
  const [stars, setStars] = useState<Star[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    // Generate stars only on client side after mount
    const generatedStars = Array.from({ length: count }, (_, i) => ({
      id: i,
      delay: Math.random() * 4,
      size: Math.random() * 2 + 1,
      left: `${Math.random() * 100}%`,
      top: `${Math.random() * 100}%`,
    }));
    setStars(generatedStars);
  }, [count]);

  // Return empty container during SSR to avoid hydration mismatch
  if (!mounted) {
    return (
      <div className={`absolute inset-0 overflow-hidden pointer-events-none ${className}`} />
    );
  }

  return (
    <div className={`absolute inset-0 overflow-hidden pointer-events-none ${className}`}>
      {stars.map((star) => (
        <FloatingStar key={star.id} {...star} />
      ))}
    </div>
  );
}

// Minimal star field for the right side
interface MinimalStar {
  id: number;
  delay: number;
  left: string;
  top: string;
}

export function MinimalStarField({ count = 30 }: { count?: number }) {
  const [stars, setStars] = useState<MinimalStar[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    // Generate stars only on client side after mount
    const generatedStars = Array.from({ length: count }, (_, i) => ({
      id: i,
      delay: Math.random() * 4,
      left: `${Math.random() * 100}%`,
      top: `${Math.random() * 100}%`,
    }));
    setStars(generatedStars);
  }, [count]);

  // Return empty container during SSR to avoid hydration mismatch
  if (!mounted) {
    return (
      <div className="absolute inset-0 overflow-hidden pointer-events-none" />
    );
  }

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {stars.map((star) => (
        <div
          key={star.id}
          className="absolute w-1 h-1 bg-white/40 rounded-full animate-twinkle"
          style={{
            left: star.left,
            top: star.top,
            animationDelay: `${star.delay}s`,
          }}
        />
      ))}
    </div>
  );
}
