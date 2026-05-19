import { useEffect, useRef } from 'react';
import type { EcgRhythm } from '@/types/clinical';

interface Props {
  rhythm: EcgRhythm;
  hr: number;
  color?: string;
  width?: number;
  height?: number;
  lead?: string;
}

const gauss = (p: number, center: number, width: number, amp: number) =>
  amp * Math.exp(-Math.pow((p - center) / width, 2));

// ── Per-lead morphology — calibrated to ~60° normal axis ─────────────
interface LeadCfg {
  pAmp: number;       // P wave amplitude (neg = inverted)
  pBiphasic: boolean; // V1-style pos→neg biphasic P
  qDepth: number;     // Q depth  (0 = absent)
  rAmp: number;       // R amplitude (neg = QS / dominant-inverted)
  sDepth: number;     // S depth
  tAmp: number;       // T amplitude (neg = inverted)
}

const LEAD: Record<string, LeadCfg> = {
  'I':   { pAmp: 0.072, pBiphasic: false, qDepth: 0.050, rAmp:  0.80, sDepth: 0.050, tAmp:  0.170 },
  'II':  { pAmp: 0.100, pBiphasic: false, qDepth: 0.130, rAmp:  1.00, sDepth: 0.110, tAmp:  0.220 },
  'III': { pAmp: 0.044, pBiphasic: false, qDepth: 0.030, rAmp:  0.46, sDepth: 0.090, tAmp:  0.095 },
  'aVR': { pAmp:-0.076, pBiphasic: false, qDepth: 0.000, rAmp: -0.62, sDepth:-0.040, tAmp: -0.190 },
  'aVL': { pAmp: 0.034, pBiphasic: false, qDepth: 0.100, rAmp:  0.24, sDepth: 0.040, tAmp:  0.068 },
  'aVF': { pAmp: 0.082, pBiphasic: false, qDepth: 0.090, rAmp:  0.72, sDepth: 0.130, tAmp:  0.180 },
  'V1':  { pAmp: 0.040, pBiphasic: true,  qDepth: 0.000, rAmp:  0.13, sDepth: 0.880, tAmp: -0.130 },
  'V2':  { pAmp: 0.055, pBiphasic: false, qDepth: 0.000, rAmp:  0.30, sDepth: 0.680, tAmp:  0.060 },
  'V3':  { pAmp: 0.068, pBiphasic: false, qDepth: 0.020, rAmp:  0.65, sDepth: 0.400, tAmp:  0.260 },
  'V4':  { pAmp: 0.080, pBiphasic: false, qDepth: 0.040, rAmp:  0.95, sDepth: 0.180, tAmp:  0.400 },
  'V5':  { pAmp: 0.070, pBiphasic: false, qDepth: 0.060, rAmp:  0.88, sDepth: 0.070, tAmp:  0.340 },
  'V6':  { pAmp: 0.060, pBiphasic: false, qDepth: 0.060, rAmp:  0.74, sDepth: 0.030, tAmp:  0.270 },
};

function getCfg(lead: string): LeadCfg { return LEAD[lead] ?? LEAD['II']; }

function normalBeat(p: number, cfg: LeadCfg): number {
  let v = 0;
  if (cfg.pBiphasic) {
    v += gauss(p, 0.055, 0.020,  0.056);
    v += gauss(p, 0.093, 0.018, -0.048);
  } else {
    v += gauss(p, 0.082, 0.040, cfg.pAmp);
  }
  v += gauss(p, 0.200, 0.010, -cfg.qDepth);
  v += gauss(p, 0.234, 0.016,  cfg.rAmp);
  v += gauss(p, 0.272, 0.012, -cfg.sDepth);
  v += gauss(p, 0.478, 0.062,  cfg.tAmp);
  return v;
}

function generateEcgSample(rhythm: EcgRhythm, phase: number, lead = 'II'): number {
  const p = phase % 1;
  const cfg = getCfg(lead);
  const dir = cfg.rAmp >= 0 ? 1 : -1;

  switch (rhythm) {
    case 'normal':
    case 'bradycardia':
      return normalBeat(p, cfg);

    case 'tachycardia': {
      let v = gauss(p, 0.070, 0.032, cfg.pAmp * 0.82);
      v += gauss(p, 0.165, 0.010, -cfg.qDepth);
      v += gauss(p, 0.196, 0.014,  cfg.rAmp);
      v += gauss(p, 0.232, 0.011, -cfg.sDepth);
      v += gauss(p, 0.385, 0.048,  cfg.tAmp * 0.82);
      return v;
    }

    case 'svt': {
      let v = gauss(p, 0.148, 0.010, -cfg.qDepth * 0.5);
      v += gauss(p, 0.170, 0.013,  cfg.rAmp);
      v += gauss(p, 0.200, 0.010, -cfg.sDepth * 0.5);
      v += gauss(p, 0.880, 0.036, -cfg.pAmp * 0.70);
      v += gauss(p, 0.408, 0.048,  cfg.tAmp * 0.70);
      return v;
    }

    case 'vf': {
      const scale = Math.abs(cfg.rAmp) * 0.80 + 0.20;
      return scale * (
        0.55 * Math.sin(p * Math.PI * 9.3  + 1.2) +
        0.28 * Math.sin(p * Math.PI * 14.7 + 2.5) +
        0.18 * Math.sin(p * Math.PI * 21.1 + 0.8) +
        0.10 * (Math.random() - 0.5)
      ) * 0.72 * dir;
    }

    case 'vt': {
      const scale = Math.abs(cfg.rAmp);
      if (p > 0.05 && p < 0.55) return 0.85 * Math.sin(((p - 0.05) / 0.50) * Math.PI) * dir * scale;
      if (p > 0.55 && p < 0.75) return gauss(p, 0.65, 0.055, -0.25 * dir * scale);
      return 0;
    }

    case 'torsades': {
      const envelope = 0.70 + 0.28 * Math.sin(phase * 0.35);
      const scale = Math.abs(cfg.rAmp);
      if (p > 0.05 && p < 0.60) return envelope * Math.sin(((p - 0.05) / 0.55) * Math.PI) * dir * scale;
      return 0;
    }

    case 'pea': {
      const scale = Math.abs(cfg.rAmp) * 0.7 + 0.3;
      let v = 0;
      if (p > 0.12 && p < 0.48) v += gauss(p, 0.22, 0.035,  0.55 * dir * scale);
      if (p > 0.25 && p < 0.55) v += gauss(p, 0.40, 0.045, -0.22 * dir * scale);
      if (p > 0.45 && p < 0.72) v += gauss(p, 0.58, 0.060,  0.32 * dir * scale);
      return v;
    }

    case 'asystole':
      return (Math.random() - 0.5) * 0.028;

    case 'afib': {
      const fib = 0.040 * Math.sin(p * Math.PI * 18 + phase * 4.2) +
                  0.020 * Math.sin(p * Math.PI * 27 + phase * 2.1);
      let qrs = gauss(p, 0.180, 0.010, -cfg.qDepth * 0.8);
      qrs += gauss(p, 0.205, 0.016,  cfg.rAmp);
      qrs += gauss(p, 0.253, 0.011, -cfg.sDepth * 0.9);
      qrs += gauss(p, 0.438, 0.058,  cfg.tAmp * 0.85);
      return fib + qrs;
    }

    case 'flutter': {
      const fScale = (Math.abs(cfg.pAmp) * 2.2 + 0.06) * dir;
      const fp = (p * 4) % 1;
      const fWave = fScale * (fp < 0.7 ? fp / 0.7 : 1 - (fp - 0.7) / 0.3) - fScale * 0.5;
      const hasQrs = p > 0.20 && p < 0.32;
      return fWave + (hasQrs ? gauss(p, 0.254, 0.016, cfg.rAmp) + gauss(p, 0.270, 0.011, -cfg.sDepth * 0.5) : 0);
    }

    case 'stemi_ant': {
      const isAff = ['V1','V2','V3','V4'].includes(lead);
      const isRec = ['II','III','aVF'].includes(lead);
      const st = isAff ? 0.36 : (isRec ? -0.14 : 0.04);
      let v = gauss(p, 0.082, 0.040, cfg.pAmp);
      v += gauss(p, 0.200, 0.010, -cfg.qDepth);
      v += gauss(p, 0.234, 0.016,  cfg.rAmp * (isAff ? 0.48 : 1.0));
      v += gauss(p, 0.272, 0.012, -cfg.sDepth);
      if (p > 0.28 && p < 0.56) v += st * (1 - (p - 0.28) * 0.55);
      v += gauss(p, 0.540, 0.082, isAff ? cfg.tAmp * 1.9 : (isRec ? -Math.abs(cfg.tAmp) * 0.55 : cfg.tAmp));
      return v;
    }

    case 'stemi_inf': {
      const isAff = ['II','III','aVF'].includes(lead);
      const isRec = ['I','aVL'].includes(lead);
      const st = isAff ? 0.36 : (isRec ? -0.18 : 0.02);
      let v = gauss(p, 0.082, 0.040, cfg.pAmp);
      v += gauss(p, 0.200, 0.010, -cfg.qDepth * (isAff ? 2.2 : 1.0));
      v += gauss(p, 0.234, 0.016,  cfg.rAmp);
      v += gauss(p, 0.272, 0.012, -cfg.sDepth);
      if (p > 0.28 && p < 0.56) v += st * (1 - (p - 0.28) * 0.55);
      v += gauss(p, 0.540, 0.082, isAff ? cfg.tAmp * 1.9 : (isRec ? -Math.abs(cfg.tAmp) * 0.6 : cfg.tAmp));
      return v;
    }

    case 'stemi_lat': {
      const isAff = ['I','aVL','V5','V6'].includes(lead);
      const isRec = ['V1','V2','III','aVF'].includes(lead);
      const st = isAff ? 0.36 : (isRec ? -0.14 : 0.02);
      let v = gauss(p, 0.082, 0.040, cfg.pAmp);
      v += gauss(p, 0.200, 0.010, -cfg.qDepth * (isAff ? 1.8 : 1.0));
      v += gauss(p, 0.234, 0.016,  cfg.rAmp);
      v += gauss(p, 0.272, 0.012, -cfg.sDepth);
      if (p > 0.28 && p < 0.56) v += st * (1 - (p - 0.28) * 0.55);
      v += gauss(p, 0.540, 0.082, isAff ? cfg.tAmp * 1.9 : (isRec ? -Math.abs(cfg.tAmp) * 0.4 : cfg.tAmp));
      return v;
    }

    case 'lbbb': {
      if (lead === 'V1') {
        return gauss(p, 0.195, 0.010, 0.12) + gauss(p, 0.300, 0.050, -0.85) + gauss(p, 0.520, 0.062, 0.30);
      }
      if (lead === 'V2') {
        return gauss(p, 0.195, 0.012, 0.18) + gauss(p, 0.300, 0.046, -0.70) + gauss(p, 0.520, 0.062, 0.22);
      }
      const isLat = ['I','aVL','V5','V6'].includes(lead);
      const rS = isLat ? 0.78 : Math.abs(cfg.rAmp) * 0.55;
      const rD = Math.sign(cfg.rAmp || 1);
      return gauss(p, 0.215, 0.020, rS * 0.88 * rD) +
             gauss(p, 0.300, 0.020, rS * 0.92 * rD) +
             gauss(p, 0.520, 0.065, -cfg.tAmp * (isLat ? 1.1 : 0.65));
    }

    case 'rbbb': {
      if (lead === 'V1') {
        return gauss(p, 0.180, 0.014, 0.30) + gauss(p, 0.244, 0.015, -0.38) +
               gauss(p, 0.320, 0.028, 0.72) + gauss(p, 0.490, 0.052, -0.24);
      }
      if (lead === 'V2') {
        return gauss(p, 0.180, 0.014, 0.20) + gauss(p, 0.240, 0.015, -0.28) +
               gauss(p, 0.318, 0.028, 0.52) + gauss(p, 0.490, 0.052, -0.18);
      }
      return gauss(p, 0.082, 0.038,  cfg.pAmp) +
             gauss(p, 0.204, 0.014,  cfg.rAmp) +
             gauss(p, 0.308, 0.040, -cfg.sDepth * 2.2) +
             gauss(p, 0.498, 0.056,  cfg.tAmp * 0.82);
    }

    case 'block3rd': {
      const pWave = gauss(p, 0.10, 0.038, cfg.pAmp) +
                    gauss(p, 0.42, 0.038, cfg.pAmp) +
                    gauss(p, 0.74, 0.038, cfg.pAmp);
      const sc = Math.abs(cfg.rAmp);
      const qrs = (p > 0.60 && p < 0.80)
        ? gauss(p, 0.678, 0.035, 0.62 * dir * sc) + gauss(p, 0.728, 0.028, -0.18 * dir)
        : 0;
      return pWave + qrs;
    }

    case 'idio': {
      const scale = Math.abs(cfg.rAmp) * 0.88;
      return (p > 0.05 && p < 0.65)
        ? 0.80 * Math.sin(((p - 0.05) / 0.60) * Math.PI) * dir * scale
        : 0;
    }

    case 'nsr_paced': {
      const spike = (p > 0.178 && p < 0.198) ? 1.1 * dir : 0;
      const paced = (p > 0.195 && p < 0.50) ? gauss(p, 0.320, 0.054, 0.78 * dir * Math.abs(cfg.rAmp)) : 0;
      const tail  = (p > 0.400 && p < 0.62) ? gauss(p, 0.510, 0.054, -0.22 * dir) : 0;
      return spike + paced + tail;
    }

    case 'wpw': {
      let v = gauss(p, 0.060, 0.030, cfg.pAmp);
      if (p > 0.130 && p < 0.188) v += ((p - 0.130) / 0.058) * 0.30 * dir;
      v += gauss(p, 0.218, 0.017,  cfg.rAmp);
      v += gauss(p, 0.288, 0.014, -cfg.sDepth);
      v += gauss(p, 0.478, 0.053, -cfg.tAmp * 0.75);
      return v;
    }

    default:
      return normalBeat(p, cfg);
  }
}

export default function ECGWaveform({
  rhythm, hr, color = '#00ff88', width = 800, height = 150, lead = 'II',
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

    const beatsPerSecond = hr / 60;
    const speed = rhythm === 'asystole' ? 55 : Math.max(80, Math.min(165, 95 + hr * 0.32));
    let lastTs = 0;

    const animate = (ts: number) => {
      if (!lastTs) lastTs = ts;
      const dt = Math.min((ts - lastTs) / 1000, 0.05);
      lastTs = ts;

      const steps = Math.round(speed * dt);
      for (let i = 0; i < steps; i++) {
        phaseRef.current += beatsPerSecond / speed;
        dataRef.current.shift();
        dataRef.current.push(generateEcgSample(rhythm, phaseRef.current, lead));
      }

      // Background
      ctx.fillStyle = '#060b14';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // ECG grid — minor (1mm) and major (5mm)
      const minorX = Math.round(canvas.width / 40);
      const minorY = Math.round(canvas.height / 10);
      ctx.lineWidth = 0.5;
      ctx.strokeStyle = 'rgba(0,200,90,0.07)';
      for (let x = 0; x < canvas.width; x += minorX) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); ctx.stroke(); }
      for (let y = 0; y < canvas.height; y += minorY) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke(); }
      ctx.lineWidth = 0.8;
      ctx.strokeStyle = 'rgba(0,200,90,0.14)';
      for (let x = 0; x < canvas.width; x += minorX * 5) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); ctx.stroke(); }
      for (let y = 0; y < canvas.height; y += minorY * 5) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke(); }

      // Waveform
      const midY = canvas.height / 2;
      const amp  = Math.min(canvas.height * 0.42, 105); // cap so tall panels don't exaggerate

      // Glow halo
      ctx.save();
      ctx.shadowColor = color; ctx.shadowBlur = 5;
      ctx.strokeStyle = color + '50'; ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (let i = 0; i < dataRef.current.length; i++) {
        const y = midY - dataRef.current[i] * amp;
        i === 0 ? ctx.moveTo(i, y) : ctx.lineTo(i, y);
      }
      ctx.stroke(); ctx.restore();

      // Crisp line
      ctx.save();
      ctx.shadowColor = color; ctx.shadowBlur = 2;
      ctx.strokeStyle = color; ctx.lineWidth = 1.0;
      ctx.beginPath();
      for (let i = 0; i < dataRef.current.length; i++) {
        const y = midY - dataRef.current[i] * amp;
        i === 0 ? ctx.moveTo(i, y) : ctx.lineTo(i, y);
      }
      ctx.stroke(); ctx.restore();

      // Lead label
      if (lead && lead !== 'II') {
        ctx.fillStyle = color + 'aa';
        ctx.font = `bold ${Math.max(10, Math.min(height * 0.14, 13))}px "JetBrains Mono", monospace`;
        ctx.fillText(lead, 5, 14);
      }

      animRef.current = requestAnimationFrame(animate);
    };

    animRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animRef.current);
  }, [rhythm, hr, color, width, height, lead]);

  return <canvas ref={canvasRef} width={width} height={height} className="w-full h-full rounded" />;
}
