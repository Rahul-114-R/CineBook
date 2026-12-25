
import { useRef, useEffect } from 'react';

export default function Starfield() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId;

    const stars = Array.from({ length: 120 }, () => ({
      x: 0,
      y: 0,
      size: 0.5 + Math.random() * 2,
      speed: 0.1 + Math.random() * 0.3,
      opacity: Math.random(),
      twinkleOffset: Math.random() * Math.PI * 2,
    }));

    let width = 0;
    let height = 0;
    let pixelRatio = 1;

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      pixelRatio = Math.min(window.devicePixelRatio || 1, 3);

      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);

      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

      stars.forEach((star) => {
        star.x = Math.random() * width;
        star.y = Math.random() * height;
      });
    }

    function animate(time) {
      ctx.clearRect(0, 0, width, height);

      stars.forEach((star) => {
        const twinkle =
          0.4 + 0.6 * Math.sin(time * 0.001 + star.twinkleOffset);

        star.opacity = twinkle;

        ctx.beginPath();
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${star.opacity})`;
        ctx.fill();

        star.y -= star.speed * 0.5;

        if (star.y < -star.size) {
          star.y = height + star.size;
          star.x = Math.random() * width;
        }
      });

      animationId = requestAnimationFrame(animate);
    }

    resize();

    window.addEventListener('resize', resize);
    animationId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-[-1]"
    />
  );
}
