'use client';

import { useEffect, useRef } from 'react';

interface Star {
  x: number;
  y: number;
  size: number;
  opacity: number;
  twinkleSpeed: number;
  twinklePhase: number;
}

export function GalaxyBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const starsRef = useRef<Star[]>([]);
  const animationRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // ⭐ Initialize stars (slightly reduced brightness)
    const starCount = 150;
    starsRef.current = Array.from({ length: starCount }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      size: Math.random() * 1.8 + 0.4,
      opacity: Math.random() * 0.6 + 0.2, // less white
      twinkleSpeed: Math.random() * 0.02 + 0.005,
      twinklePhase: Math.random() * Math.PI * 2,
    }));

    let time = 0;

    const animate = () => {
      time += 0.016;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // 🌌 DARK GALAXY GRADIENT (NO WHITE / NO LIGHT GRAY)
      const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
      gradient.addColorStop(0, '#0B1120');   // deep navy
      gradient.addColorStop(0.5, '#111827'); // dark blue
      gradient.addColorStop(1, '#000000');   // pure black

      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // ⭐ Stars
      starsRef.current.forEach((star) => {
        const twinkle = Math.sin(time * star.twinkleSpeed + star.twinklePhase);
        const currentOpacity = star.opacity * (0.5 + 0.5 * twinkle);

        const floatX = Math.sin(time * 0.0005 + star.twinklePhase) * 0.5;
        const floatY = Math.cos(time * 0.0003 + star.twinklePhase) * 0.3;

        ctx.beginPath();
        ctx.arc(
          star.x + floatX,
          star.y + floatY,
          star.size,
          0,
          Math.PI * 2
        );

        // ✨ SOFT BLUE-WHITE (not harsh white)
        ctx.fillStyle = `rgba(180, 200, 255, ${currentOpacity})`;
        ctx.fill();

        // 🌟 Glow (purple/blue, not white)
        if (star.size > 1.2) {
          const glowGradient = ctx.createRadialGradient(
            star.x + floatX,
            star.y + floatY,
            0,
            star.x + floatX,
            star.y + floatY,
            star.size * 2
          );

          glowGradient.addColorStop(
            0,
            `rgba(99, 102, 241, ${currentOpacity * 0.25})`
          );
          glowGradient.addColorStop(1, 'rgba(99, 102, 241, 0)');

          ctx.fillStyle = glowGradient;
          ctx.beginPath();
          ctx.arc(
            star.x + floatX,
            star.y + floatY,
            star.size * 2,
            0,
            Math.PI * 2
          );
          ctx.fill();
        }
      });

      animationRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      cancelAnimationFrame(animationRef.current);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full z-0 pointer-events-none"
    />
  );
}

export default GalaxyBackground;