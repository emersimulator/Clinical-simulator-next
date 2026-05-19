import { useEffect, useRef } from 'react';

interface Props {
  spo2: number;
  hr: number;
  color?: string;
}

export default function SpO2Waveform({ spo2, hr, color = '#00bfff' }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dataRef = useRef<number[]>([]);
  const phaseRef = useRef(0);
  const animRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const cols = canvas.width;
    if (dataRef.current.length !== cols) {
      dataRef.current = new Array(cols).fill(0);
    }

    const beatsPerSecond = Math.max(0.2, hr / 60);
    const speed = 60;
    let lastTs = 0;

    const generatePulse = (p: number): number => {
      const t = p % 1;
      if (spo2 < 40) return (Math.random() - 0.5) * 0.05;
      // Photoplethysmography waveform: sharp systolic peak + dicrotic notch
      if (t < 0.15) return t / 0.15; // rise
      if (t < 0.25) return 1 - (t - 0.15) / 0.10 * 0.4; // systolic descent
      if (t < 0.30) return 0.6 + (t - 0.25) / 0.05 * 0.15; // dicrotic notch up
      if (t < 0.38) return 0.75 - (t - 0.30) / 0.08 * 0.15; // dicrotic notch down
      return 0.6 * Math.exp(-(t - 0.38) * 5); // diastolic decay
    };

    const animate = (ts: number) => {
      if (!lastTs) lastTs = ts;
      const dt = (ts - lastTs) / 1000;
      lastTs = ts;

      const stepsToAdvance = Math.round(speed * dt);
      for (let i = 0; i < stepsToAdvance; i++) {
        phaseRef.current += beatsPerSecond / speed;
        const sample = generatePulse(phaseRef.current);
        dataRef.current.shift();
        dataRef.current.push(sample);
      }

      ctx.fillStyle = '#0a0e1a';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Grid
      ctx.strokeStyle = 'rgba(0,229,255,0.06)';
      ctx.lineWidth = 1;
      for (let x = 0; x < canvas.width; x += 40) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); ctx.stroke();
      }

      const amplitude = canvas.height * 0.75;
      const baseY = canvas.height - 10;

      ctx.shadowColor = color;
      ctx.shadowBlur = 6;
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let i = 0; i < dataRef.current.length; i++) {
        const y = baseY - dataRef.current[i] * amplitude;
        if (i === 0) ctx.moveTo(i, y);
        else ctx.lineTo(i, y);
      }
      ctx.stroke();
      ctx.shadowBlur = 0;

      animRef.current = requestAnimationFrame(animate);
    };

    animRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animRef.current);
  }, [spo2, hr, color]);

  return (
    <canvas
      ref={canvasRef}
      width={300}
      height={60}
      className="w-full h-full rounded"
    />
  );
}
