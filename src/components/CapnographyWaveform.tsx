import { useEffect, useRef } from 'react';

interface Props {
  etco2: number;   // mmHg — controls wave height
  rr: number;      // breaths/min — controls wave frequency
  color?: string;
  width?: number;
  height?: number;
}

/**
 * Square-wave capnography trace (Mapleson / Liston shape):
 *   Phase I   (expiratory baseline)   : 0.00 → 0.08  — flat ~0
 *   Phase II  (expiratory upstroke)   : 0.08 → 0.18  — rapid rise
 *   Phase III (alveolar plateau)      : 0.18 → 0.60  — gentle positive slope
 *   Phase 0   (inspiratory downstroke): 0.60 → 0.72  — rapid fall
 *   Phase I   (inspiratory baseline)  : 0.72 → 1.00  — flat ~0
 */
function capnoSample(phase: number, amplitude: number): number {
  const p = phase % 1;

  if (p < 0.08) return 0;                                      // baseline

  if (p < 0.18) {                                              // upstroke
    const t = (p - 0.08) / 0.10;
    return amplitude * (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  }

  if (p < 0.60) {                                              // plateau (slight alpha slope)
    const t = (p - 0.18) / 0.42;
    return amplitude * (1.0 + t * 0.06);
  }

  if (p < 0.72) {                                              // downstroke
    const t = (p - 0.60) / 0.12;
    return amplitude * (1.06 - (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2) * 1.06);
  }

  return 0;                                                    // inspiratory baseline
}

export default function CapnographyWaveform({
  etco2, rr, color = '#ff8c00', width = 800, height = 80,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dataRef   = useRef<number[]>([]);
  const phaseRef  = useRef(0);
  const animRef   = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const cols = canvas.width;
    if (dataRef.current.length !== cols) dataRef.current = new Array(cols).fill(0);

    const breathsPerSecond = Math.max(rr, 1) / 60;
    const speed = 60; // px/s — slower than ECG, matches real capno paper speed

    let lastTs = 0;

    const animate = (ts: number) => {
      if (!lastTs) lastTs = ts;
      const dt = Math.min((ts - lastTs) / 1000, 0.05);
      lastTs = ts;

      // Amplitude: normalise so etco2=40 fills ~80% of available height
      const maxPx = canvas.height * 0.80;
      const amp = (etco2 / 40) * maxPx;

      const steps = Math.round(speed * dt);
      for (let i = 0; i < steps; i++) {
        phaseRef.current += breathsPerSecond / speed;
        dataRef.current.shift();
        dataRef.current.push(capnoSample(phaseRef.current, amp));
      }

      // Background
      ctx.fillStyle = '#060b14';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Subtle grid
      ctx.strokeStyle = 'rgba(255,140,0,0.07)';
      ctx.lineWidth = 0.5;
      const gStep = Math.round(canvas.width / 20);
      for (let x = 0; x < canvas.width; x += gStep) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); ctx.stroke();
      }
      const gStepY = Math.round(canvas.height / 4);
      for (let y = 0; y < canvas.height; y += gStepY) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke();
      }

      // Waveform — drawn from bottom (baseline = canvas.height - 4)
      const base = canvas.height - 4;

      // Glow
      ctx.save();
      ctx.shadowColor = color; ctx.shadowBlur = 6;
      ctx.strokeStyle = color + '55'; ctx.lineWidth = 1.8;
      ctx.beginPath();
      for (let i = 0; i < dataRef.current.length; i++) {
        const y = base - dataRef.current[i];
        i === 0 ? ctx.moveTo(i, y) : ctx.lineTo(i, y);
      }
      ctx.stroke(); ctx.restore();

      // Crisp trace
      ctx.save();
      ctx.shadowColor = color; ctx.shadowBlur = 2;
      ctx.strokeStyle = color; ctx.lineWidth = 1.1;
      ctx.beginPath();
      for (let i = 0; i < dataRef.current.length; i++) {
        const y = base - dataRef.current[i];
        i === 0 ? ctx.moveTo(i, y) : ctx.lineTo(i, y);
      }
      ctx.stroke(); ctx.restore();

      animRef.current = requestAnimationFrame(animate);
    };

    animRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animRef.current);
  }, [etco2, rr, color, width, height]);

  return <canvas ref={canvasRef} width={width} height={height} className="w-full h-full rounded" />;
}
