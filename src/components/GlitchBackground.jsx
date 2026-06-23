import { useEffect, useRef } from 'react';
import './GlitchBackground.css';

/**
 * Animated canvas background with Spider-Verse style web lines and particles.
 */
export default function GlitchBackground() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;
    let particles = [];

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    // Create particles
    function createParticles() {
      particles = [];
      const count = Math.floor((canvas.width * canvas.height) / 8000);
      const colors = ['#E01B24', '#1C6EF3', '#F5C400', '#00E5FF', '#FF00FF', '#7C3AED'];
      for (let i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          vx: (Math.random() - 0.5) * 0.5,
          vy: (Math.random() - 0.5) * 0.5,
          r: Math.random() * 2 + 0.5,
          color: colors[Math.floor(Math.random() * colors.length)],
          alpha: Math.random() * 0.5 + 0.1,
        });
      }
    }
    createParticles();

    // Web lines data
    const webLines = [];
    for (let i = 0; i < 6; i++) {
      webLines.push({
        x1: Math.random() * canvas.width,
        y1: Math.random() * canvas.height,
        x2: Math.random() * canvas.width,
        y2: Math.random() * canvas.height,
        alpha: Math.random() * 0.06 + 0.02,
        speed: Math.random() * 0.3 + 0.1,
      });
    }

    let time = 0;

    function draw() {
      time += 0.01;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Dark gradient background
      const grad = ctx.createRadialGradient(
        canvas.width / 2, canvas.height / 2, 0,
        canvas.width / 2, canvas.height / 2, canvas.width * 0.7
      );
      grad.addColorStop(0, '#0a0a14');
      grad.addColorStop(1, '#050505');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw web lines
      for (const line of webLines) {
        ctx.beginPath();
        ctx.moveTo(line.x1 + Math.sin(time * line.speed) * 20, line.y1);
        ctx.lineTo(line.x2 + Math.cos(time * line.speed) * 20, line.y2);
        ctx.strokeStyle = `rgba(224, 27, 36, ${line.alpha})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // Draw particles
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha;
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Occasional glitch scanline
      if (Math.random() < 0.02) {
        const y = Math.random() * canvas.height;
        const h = Math.random() * 3 + 1;
        ctx.fillStyle = `rgba(0, 229, 255, 0.06)`;
        ctx.fillRect(0, y, canvas.width, h);
      }

      animId = requestAnimationFrame(draw);
    }
    draw();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <>
      <canvas ref={canvasRef} id="bgCanvas" />
      <div className="halftone-overlay" />
      <div className="comic-burst pow">POW!</div>
      <div className="comic-burst zap">ZAP!</div>
      <div className="comic-burst boom">BOOM!</div>
      <div className="comic-burst wham">WHAM!</div>
    </>
  );
}
