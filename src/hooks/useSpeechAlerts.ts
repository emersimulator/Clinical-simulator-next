import { useEffect, useRef, useState, useCallback } from 'react';
import type { EcgRhythm } from '@/types/clinical';

const RHYTHM_NAMES: Partial<Record<EcgRhythm, string>> = {
  vf:          'Fibrilación ventricular',
  pea:         'Actividad eléctrica sin pulso',
  asystole:    'Asistolia',
  vt:          'Taquicardia ventricular',
  torsades:    'Torsades de pointes',
  stemi_ant:   'SCACEST anterior',
  stemi_inf:   'SCACEST inferior',
  stemi_lat:   'SCACEST lateral',
  svt:         'Taquicardia supraventricular',
  flutter:     'Flutter auricular',
  afib:        'Fibrilación auricular',
  block3rd:    'Bloqueo auriculoventricular de tercer grado',
  lbbb:        'Bloqueo de rama izquierda',
  rbbb:        'Bloqueo de rama derecha',
  bradycardia: 'Bradicardia sinusal',
  tachycardia: 'Taquicardia sinusal',
  idio:        'Ritmo idioventricular',
  nsr_paced:   'Ritmo de marcapasos',
  wpw:         'Síndrome de Wolff-Parkinson-White',
  normal:      'Ritmo sinusal normal',
};

const CRITICAL_RHYTHMS: EcgRhythm[] = ['vf', 'asystole', 'pea', 'vt', 'torsades'];

export function useSpeechAlerts(enabled: boolean) {
  // Start as false on both server and client to avoid hydration mismatch.
  // useEffect sets the real value after mount (client-only).
  const [supported, setSupported] = useState(false);
  useEffect(() => {
    setSupported(typeof window !== 'undefined' && 'speechSynthesis' in window);
  }, []);
  const lastRhythmRef = useRef<EcgRhythm | null>(null);
  const speakQueue = useRef<string[]>([]);
  const speaking = useRef(false);

  const speak = useCallback((text: string, urgent = false) => {
    if (!supported || !enabled) return;
    if (urgent) {
      speakQueue.current = [text, ...speakQueue.current]; // front of queue
    } else {
      speakQueue.current.push(text);
    }
    flush();
  }, [supported, enabled]); // eslint-disable-line react-hooks/exhaustive-deps

  function flush() {
    if (speaking.current || speakQueue.current.length === 0) return;
    const text = speakQueue.current.shift()!;
    speaking.current = true;
    const utt = new SpeechSynthesisUtterance(text);
    utt.lang = 'es-ES';
    utt.rate = 0.92;
    utt.pitch = 1.05;
    utt.onend = () => {
      speaking.current = false;
      flush();
    };
    utt.onerror = () => {
      speaking.current = false;
      flush();
    };
    window.speechSynthesis.speak(utt);
  }

  const announceRhythm = useCallback((rhythm: EcgRhythm) => {
    if (rhythm === lastRhythmRef.current) return;
    lastRhythmRef.current = rhythm;
    const name = RHYTHM_NAMES[rhythm];
    if (!name) return;
    const urgent = CRITICAL_RHYTHMS.includes(rhythm);
    speak(urgent ? `Atención. ${name}` : name, urgent);
  }, [speak]);

  const announceAlarm = useCallback((alarm: string) => {
    speak(`Alarma: ${alarm}`, true);
  }, [speak]);

  // Cancel all speech when disabled
  useEffect(() => {
    if (!enabled && supported) {
      window.speechSynthesis.cancel();
      speakQueue.current = [];
      speaking.current = false;
    }
  }, [enabled, supported]);

  return { supported, announceRhythm, announceAlarm };
}
