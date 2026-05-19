import { useEffect, useRef, useCallback, useState } from 'react';
import type { PatientVitals } from '@/types/clinical';

// Alarm levels ordered by priority (highest last for easy comparison)
// Based on Lifepak 15 / Corpuls 3 / Schiller Defigard alarm hierarchy
type AlarmLevel = 'none' | 'low' | 'medium' | 'high' | 'vf' | 'asystole';

function getAlarmLevel(v: PatientVitals): AlarmLevel {
  const { ecgRhythm, spo2, bpSystolic, hr, rr, gcs } = v;

  // Cardiac arrest rhythms — always most critical, silence QRS beep
  if (ecgRhythm === 'asystole' || ecgRhythm === 'pea') return 'asystole';
  if (ecgRhythm === 'vf' || ecgRhythm === 'torsades') return 'vf';

  // Immediately life-threatening vitals → HIGH alarm
  if (
    spo2 < 80 || bpSystolic < 60 ||
    hr > 160 || (hr < 25 && hr > 0) ||
    (rr < 5 && rr > 0) || rr > 38 || gcs <= 7
  ) return 'high';

  // Serious derangement → MEDIUM alarm
  if (
    spo2 < 88 || bpSystolic < 80 ||
    hr > 130 || (hr < 35 && hr > 0) ||
    rr > 30 || (rr < 8 && rr > 0) || gcs <= 9
  ) return 'medium';

  // Mild derangement → LOW alarm
  if (
    spo2 < 94 || bpSystolic < 90 ||
    hr > 100 || hr < 50 ||
    rr > 24 || rr < 10 || gcs <= 12
  ) return 'low';

  return 'none';
}

// ─── Tone helpers ─────────────────────────────────────────────────────────────

/** Simple tone — square wave for alarms, sine for softer sounds */
function scheduleBeep(
  ctx: AudioContext,
  freq: number,
  duration: number,
  vol: number,
  time: number,
  type: OscillatorType = 'sine'
) {
  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const t = Math.max(ctx.currentTime + 0.001, time);
    osc.type = type;
    osc.frequency.value = Math.max(20, freq);
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(vol, t + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + duration + 0.02);
  } catch (_) { /* ignore scheduling errors */ }
}

/**
 * Lifepak 12-style QRS chirp:
 * Frequency sweeps UP then back — gives the characteristic "chirp" quality.
 * Pitch is SpO2-dependent: 900 Hz at 100%, 550 Hz at 80%.
 */
function scheduleChirp(
  ctx: AudioContext,
  basePitch: number,
  duration: number,
  vol: number,
  time: number
) {
  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const t = Math.max(ctx.currentTime + 0.001, time);
    osc.type = 'sine';
    // Sweep: start slightly below → peak → decay back — creates the chirp
    osc.frequency.setValueAtTime(basePitch * 0.88, t);
    osc.frequency.linearRampToValueAtTime(basePitch * 1.10, t + duration * 0.35);
    osc.frequency.exponentialRampToValueAtTime(basePitch * 0.92, t + duration);
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(vol, t + 0.004);  // sharp attack
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + duration + 0.02);
  } catch (_) { /* ignore scheduling errors */ }
}

export function useMonitorSound(vitals: PatientVitals, isRunning: boolean) {
  const [audioEnabled, setAudioEnabled] = useState(false);
  const [muted, setMuted] = useState(false);

  const ctxRef = useRef<AudioContext | null>(null);
  const vitalsRef = useRef(vitals);
  const isRunningRef = useRef(isRunning);
  const audioEnabledRef = useRef(false);
  const mutedRef = useRef(false);
  const nextBeatRef = useRef(0);
  const nextAlarmRef = useRef(0);
  const schedulerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  vitalsRef.current = vitals;
  isRunningRef.current = isRunning;
  audioEnabledRef.current = audioEnabled;
  mutedRef.current = muted;

  const enableAudio = useCallback(() => {
    if (!ctxRef.current) {
      ctxRef.current = new AudioContext();
    }
    if (ctxRef.current.state === 'suspended') {
      ctxRef.current.resume();
    }
    setAudioEnabled(true);
    setMuted(false);
  }, []);

  const toggleMute = useCallback(() => {
    if (!audioEnabledRef.current) {
      enableAudio();
      return;
    }
    setMuted(m => !m);
  }, [enableAudio]);

  useEffect(() => {
    const LOOKAHEAD = 0.18; // seconds ahead to schedule
    const INTERVAL  = 40;   // ms scheduler tick

    schedulerRef.current = setInterval(() => {
      const ctx = ctxRef.current;
      if (!ctx || mutedRef.current || !audioEnabledRef.current) return;
      if (ctx.state === 'suspended') { ctx.resume(); return; }

      const now = ctx.currentTime;
      const v   = vitalsRef.current;
      const { hr, spo2, ecgRhythm } = v;
      const alarm = getAlarmLevel(v);

      // ── QRS / heartbeat chirp ────────────────────────────────────────────────
      if (nextBeatRef.current < now - 2) nextBeatRef.current = now;

      while (nextBeatRef.current < now + LOOKAHEAD) {
        const beatTime = nextBeatRef.current;

        if (alarm === 'asystole') {
          // No organised cardiac output — silence between alarm tones
          nextBeatRef.current += 1.0;

        } else if (alarm === 'vf') {
          // VF chaotic noise (tiny irregular sawtooth bursts, no organised beat)
          if (Math.random() > 0.40) {
            scheduleBeep(ctx, 120 + Math.random() * 220, 0.04, 0.055, beatTime, 'sawtooth');
          }
          nextBeatRef.current += 0.06 + Math.random() * 0.08;

        } else if (hr > 0) {
          // ── Lifepak 12 single-chirp QRS ─────────────────────────────────────
          // SpO2-dependent pitch: spo2=100 → 900 Hz, spo2=80 → 550 Hz
          const basePitch = 550 + Math.max(0, spo2 - 80) * 17.5;
          scheduleChirp(ctx, basePitch, 0.072, 0.28, beatTime);

          // 3rd-degree block / idioventricular: pacer-click 28ms before QRS
          if (ecgRhythm === 'block3rd' || ecgRhythm === 'idio') {
            scheduleBeep(ctx, 2200, 0.007, 0.07, beatTime - 0.028, 'square');
          }

          const beatInterval = 60 / Math.max(1, hr);
          // AFib: irregular R-R jitter (±22% of beat interval)
          const jitter = ecgRhythm === 'afib'
            ? (Math.random() - 0.5) * beatInterval * 0.44 : 0;
          nextBeatRef.current += beatInterval + jitter;
        } else {
          nextBeatRef.current += 1;
        }
      }

      // ── Alarm tones (Lifepak 12 priority hierarchy) ──────────────────────────
      // Each priority uses SAME frequency repeated N times — authentic Lifepak 12 pattern.
      if (nextAlarmRef.current < now - 2) nextAlarmRef.current = now;

      while (nextAlarmRef.current < now + LOOKAHEAD) {
        const t = nextAlarmRef.current;

        if (alarm === 'asystole') {
          // ══ FLATLINE ══ — rapid 697 Hz ↔ 1400 Hz alternation (DTMF flatline tone)
          scheduleBeep(ctx, 697,  0.115, 0.88, t,        'square');
          scheduleBeep(ctx, 1400, 0.115, 0.88, t + 0.13, 'square');
          scheduleBeep(ctx, 697,  0.115, 0.88, t + 0.26, 'square');
          scheduleBeep(ctx, 1400, 0.115, 0.88, t + 0.39, 'square');
          nextAlarmRef.current += 0.55;

        } else if (alarm === 'vf') {
          // ══ VF ══ — 4 × 880 Hz square, very fast, very loud
          const GAP = 0.068;
          for (let i = 0; i < 4; i++) {
            scheduleBeep(ctx, 880, 0.075, 0.82, t + i * (0.075 + GAP), 'square');
          }
          nextAlarmRef.current += 0.55;

        } else if (alarm === 'high') {
          // ══ HIGH ══ — 3 × 960 Hz square, fast cadence
          const GAP = 0.072;
          for (let i = 0; i < 3; i++) {
            scheduleBeep(ctx, 960, 0.082, 0.62, t + i * (0.082 + GAP), 'square');
          }
          nextAlarmRef.current += 0.90;

        } else if (alarm === 'medium') {
          // ══ MEDIUM ══ — 2 × 790 Hz square, moderate cadence
          scheduleBeep(ctx, 790, 0.095, 0.44, t,         'square');
          scheduleBeep(ctx, 790, 0.095, 0.44, t + 0.175, 'square');
          nextAlarmRef.current += 1.55;

        } else if (alarm === 'low') {
          // ══ LOW ══ — single soft sine bleep
          scheduleBeep(ctx, 620, 0.160, 0.28, t, 'sine');
          nextAlarmRef.current += 2.80;

        } else {
          nextAlarmRef.current = now + LOOKAHEAD;
          break;
        }
      }
    }, INTERVAL);

    return () => {
      if (schedulerRef.current) clearInterval(schedulerRef.current);
    };
  }, []); // runs once; uses refs for live values

  return { audioEnabled, muted, toggleMute };
}
