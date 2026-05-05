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

    // ⭐ Initialize stars
    const starCount = 180;
    starsRef.current = Array.from({ length: starCount }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      size: Math.random() * 2.2 + 0.6,
      opacity: Math.random() * 0.5 + 0.45, // 0.45–0.95 floor — clearly visible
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

        // ✨ Soft shadowBlur glow on brighter stars
        if (currentOpacity > 0.55) {
          ctx.shadowBlur = star.size > 1.6 ? 10 : 6;
          ctx.shadowColor = `rgba(180, 200, 255, ${currentOpacity * 0.7})`;
        } else {
          ctx.shadowBlur = 0;
        }

        ctx.beginPath();
        ctx.arc(
          star.x + floatX,
          star.y + floatY,
          star.size,
          0,
          Math.PI * 2
        );

        // ✨ Soft blue-white
        ctx.fillStyle = `rgba(200, 215, 255, ${currentOpacity})`;
        ctx.fill();
        ctx.shadowBlur = 0; // reset after fill

        // 🌟 Radial glow halo on larger stars
        if (star.size > 1.4) {
          const glowGradient = ctx.createRadialGradient(
            star.x + floatX,
            star.y + floatY,
            0,
            star.x + floatX,
            star.y + floatY,
            star.size * 3.5
          );

          glowGradient.addColorStop(
            0,
            `rgba(124, 92, 255, ${currentOpacity * 0.45})`
          );
          glowGradient.addColorStop(0.5, `rgba(99, 102, 241, ${currentOpacity * 0.15})`);
          glowGradient.addColorStop(1, 'rgba(99, 102, 241, 0)');

          ctx.fillStyle = glowGradient;
          ctx.beginPath();
          ctx.arc(
            star.x + floatX,
            star.y + floatY,
            star.size * 3.5,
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
      className="fixed inset-0 w-full h-full pointer-events-none"
      style={{ zIndex: -10 }}
    />
  );
}

export default GalaxyBackground;