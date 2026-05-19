import { useState, useRef, useCallback, useEffect } from 'react';
import type {
  SimulatorState, PatientVitals, PatientStateKey, LeadView, RoleId, WorkContext, EcgRhythm
} from '@/types/clinical';
import { defaultPatientVitals, getConditionById } from '@/data/conditions';
import { getInterventionById } from '@/data/interventions';
import { useBroadcast } from './useBroadcast';

const INTERPOLATION_INTERVAL_MS = 2000;

const lerp = (from: number, to: number, t: number) => from + (to - from) * t;
const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

const lerpVitals = (from: PatientVitals, to: PatientVitals, t: number): PatientVitals => ({
  hr:          Math.round(lerp(from.hr, to.hr, t)),
  bpSystolic:  Math.round(lerp(from.bpSystolic, to.bpSystolic, t)),
  bpDiastolic: Math.round(lerp(from.bpDiastolic, to.bpDiastolic, t)),
  spo2:        Math.round(lerp(from.spo2, to.spo2, t)),
  rr:          Math.round(lerp(from.rr, to.rr, t)),
  temp:        parseFloat(lerp(from.temp, to.temp, t).toFixed(1)),
  gcs:         Math.round(lerp(from.gcs, to.gcs, t)),
  etco2:       Math.round(lerp(from.etco2, to.etco2, t)),
  glucose:     Math.round(lerp(from.glucose, to.glucose, t)),
  ecgRhythm:   to.ecgRhythm,
});

const applyDelta = (vitals: PatientVitals, deltas: Partial<Omit<PatientVitals, 'ecgRhythm'>>): PatientVitals => ({
  ...vitals,
  hr:          clamp(vitals.hr + (deltas.hr ?? 0), 0, 300),
  bpSystolic:  clamp(vitals.bpSystolic + (deltas.bpSystolic ?? 0), 0, 300),
  bpDiastolic: clamp(vitals.bpDiastolic + (deltas.bpDiastolic ?? 0), 0, 250),
  spo2:        clamp(vitals.spo2 + (deltas.spo2 ?? 0), 0, 100),
  rr:          clamp(vitals.rr + (deltas.rr ?? 0), 0, 80),
  temp:        parseFloat(clamp(vitals.temp + (deltas.temp ?? 0), 20, 43).toFixed(1)),
  gcs:         clamp(vitals.gcs + (deltas.gcs ?? 0), 3, 15),
  etco2:       clamp(vitals.etco2 + (deltas.etco2 ?? 0), 0, 100),
  glucose:     clamp(vitals.glucose + (deltas.glucose ?? 0), 0, 700),
});

// Derive a patient state label purely from vital-sign values.
// Exported so ControlPanel can compute the correct finalState for the debrief snapshot.
export function inferStateFromVitals(v: PatientVitals): PatientStateKey {
  const { ecgRhythm, spo2, bpSystolic, hr, rr, gcs } = v;
  if (
    ['vf', 'asystole', 'pea', 'torsades'].includes(ecgRhythm) ||
    spo2 < 80 || bpSystolic < 60 ||
    hr > 160 || (hr < 25 && hr > 0) ||
    (rr < 5 && rr > 0) || rr > 38 || gcs <= 7
  ) return 'critical';
  if (
    spo2 < 90 || bpSystolic < 80 ||
    hr > 130 || (hr < 40 && hr > 0) ||
    rr > 28 || (rr < 8 && rr > 0) || gcs <= 10 ||
    ['vt', 'block3rd', 'idio', 'svt', 'flutter'].includes(ecgRhythm)
  ) return 'deteriorating';
  if (
    spo2 < 94 || bpSystolic < 90 || bpSystolic > 170 ||
    hr > 100 || hr < 50 || rr > 22 || rr < 10 || gcs <= 12
  ) return 'deteriorating';
  return 'stable';
}

const initialState: SimulatorState = {
  patientInfo: { name: 'Juan García López', age: 55, weight: 80, gender: 'M', allergies: 'NKDA' },
  conditionId: null,
  roleId: 'medico',
  workContext: 'urgencias_hosp',
  patientState: 'stable',
  currentVitals: defaultPatientVitals,
  targetVitals: defaultPatientVitals,
  events: [],
  isRunning: false,
  startTime: null,
  alarms: [],
  leadView: 'rhythm',
  cprActive: false,
  cprStartTime: null,
};

export function useSimulator() {
  const [state, setState] = useState<SimulatorState>(initialState);
  const interpolationRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const progressRef = useRef<number>(0);
  const fromVitalsRef = useRef<PatientVitals>(defaultPatientVitals);
  const toVitalsRef = useRef<PatientVitals>(defaultPatientVitals);
  const deteriorationRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const lastInterventionTimeRef = useRef<number>(0);

  const { send } = useBroadcast((msg) => {
    if (msg.type === 'PING') send({ type: 'PONG' });
  });

  const broadcastState = useCallback((newState: SimulatorState) => {
    send({ type: 'STATE_UPDATE', payload: newState });
  }, [send]);

  const startInterpolation = useCallback((from: PatientVitals, to: PatientVitals) => {
    if (interpolationRef.current) clearInterval(interpolationRef.current);
    progressRef.current = 0;
    fromVitalsRef.current = from;
    toVitalsRef.current = to;

    interpolationRef.current = setInterval(() => {
      progressRef.current = Math.min(progressRef.current + 0.1, 1);
      const t = progressRef.current;
      const interpolated = lerpVitals(fromVitalsRef.current, toVitalsRef.current, t);

      setState(prev => {
        const next = { ...prev, currentVitals: interpolated };
        broadcastState(next);
        return next;
      });

      if (progressRef.current >= 1 && interpolationRef.current) {
        clearInterval(interpolationRef.current);
      }
    }, INTERPOLATION_INTERVAL_MS);
  }, [broadcastState]);

  const setCondition = useCallback((conditionId: string) => {
    const condition = getConditionById(conditionId);
    if (!condition) return;

    setState(prev => {
      const targetVitals = condition.vitals[prev.patientState];
      const event = {
        id: crypto.randomUUID(),
        timestamp: Date.now(),
        type: 'condition' as const,
        description: `Caso: ${condition.name}`,
      };
      const alarms = condition.alarms[prev.patientState];
      const patientInfo = condition.defaultPatient
        ? { ...prev.patientInfo, ...condition.defaultPatient }
        : prev.patientInfo;
      const next: SimulatorState = {
        ...prev,
        conditionId,
        targetVitals,
        events: [event, ...prev.events].slice(0, 100),
        alarms,
        patientInfo,
      };
      broadcastState(next);
      startInterpolation(prev.currentVitals, targetVitals);
      return next;
    });
  }, [broadcastState, startInterpolation]);

  const setPatientState = useCallback((patientState: PatientStateKey) => {
    setState(prev => {
      const condition = prev.conditionId ? getConditionById(prev.conditionId) : null;
      const targetVitals = condition ? condition.vitals[patientState] : defaultPatientVitals;
      const alarms = condition ? condition.alarms[patientState] : [];
      const event = {
        id: crypto.randomUUID(),
        timestamp: Date.now(),
        type: 'state' as const,
        description: `Estado clínico: ${patientState}`,
      };
      const next: SimulatorState = {
        ...prev,
        patientState,
        targetVitals,
        events: [event, ...prev.events].slice(0, 100),
        alarms,
      };
      broadcastState(next);
      startInterpolation(prev.currentVitals, targetVitals);
      return next;
    });
  }, [broadcastState, startInterpolation]);

  const applyIntervention = useCallback((interventionId: string) => {
    const intervention = getInterventionById(interventionId);
    if (!intervention) return;

    setState(prev => {
      const conditionId = prev.conditionId ?? '';

      // Find best matching effect: exact conditionId match, then generic
      const exactEffects = intervention.effects.filter(e => e.conditionId === conditionId);
      const genericEffects = intervention.effects.filter(e => !e.conditionId);
      const candidateEffects = exactEffects.length > 0 ? exactEffects : genericEffects;

      // Pick one effect - if multiple, random or first
      let chosenEffect = candidateEffects[0];
      if (candidateEffects.length > 1) {
        // Random selection weighted by probability if available
        const rand = Math.random();
        let cumulative = 0;
        const totalProb = candidateEffects.reduce((s, e) => s + (e.probability ?? 1), 0);
        for (const effect of candidateEffects) {
          cumulative += (effect.probability ?? 1) / totalProb;
          if (rand <= cumulative) { chosenEffect = effect; break; }
        }
      }

      // Probability gate (if effect has its own probability not used for selection)
      if (!chosenEffect && candidateEffects.length === 1 && candidateEffects[0].probability !== undefined) {
        chosenEffect = candidateEffects[0];
      }

      // Correctness
      // Use === true so that .includes() returning false (array exists, condition not in it)
      // gives undefined (neutral) instead of false (wrong).
      const isCorrect = intervention.correctFor?.includes(conditionId) === true ? true : undefined;
      const isIncorrect = intervention.incorrectFor?.includes(conditionId) === true ? true : false;

      let newCurrentVitals = prev.currentVitals;
      let newTargetVitals = prev.targetVitals;
      let newPatientState = prev.patientState;
      let newAlarms = prev.alarms;
      let effectMsg = `${intervention.emoji} ${intervention.name}`;

      if (chosenEffect) {
        // Apply vital deltas
        if (chosenEffect.vitalDeltas && Object.keys(chosenEffect.vitalDeltas).length > 0) {
          newCurrentVitals = applyDelta(prev.currentVitals, chosenEffect.vitalDeltas);
          newTargetVitals = applyDelta(prev.targetVitals, chosenEffect.vitalDeltas);
        }

        // Apply new rhythm
        if (chosenEffect.newRhythm) {
          newCurrentVitals = { ...newCurrentVitals, ecgRhythm: chosenEffect.newRhythm };
          newTargetVitals = { ...newTargetVitals, ecgRhythm: chosenEffect.newRhythm };
        }

        // Apply new patient state
        if (chosenEffect.newState && chosenEffect.newState !== prev.patientState) {
          newPatientState = chosenEffect.newState;
          const condition = conditionId ? getConditionById(conditionId) : null;
          if (condition) {
            const condVitals = condition.vitals[newPatientState];
            // Blend: current modified vitals + condition target
            newTargetVitals = applyDelta(condVitals, chosenEffect.vitalDeltas ?? {});
            newAlarms = condition.alarms[newPatientState];
          }
        }

        effectMsg = chosenEffect.message ?? effectMsg;
      }

      // If intervention is incorrect and no explicit effect defined, worsen slightly
      if (isIncorrect && !chosenEffect) {
        newCurrentVitals = applyDelta(prev.currentVitals, { hr: 12, bpSystolic: -8, spo2: -3 });
        newTargetVitals = applyDelta(prev.targetVitals, { hr: 12, bpSystolic: -8, spo2: -3 });
        effectMsg = `❌ Intervención incorrecta: ${intervention.name}. Paciente empeorando.`;
      }

      const event = {
        id: crypto.randomUUID(),
        timestamp: Date.now(),
        type: 'intervention' as const,
        description: effectMsg,
        interventionId,
        isCorrect: isIncorrect ? false : isCorrect,
      };

      // Always derive state from the actual resulting vitals so that an
      // intervention effect can never display "improving" when the current
      // vitals contradict it (e.g. TA 3/12 after applying a wrong drug).
      const vitalsInferredState = inferStateFromVitals(newCurrentVitals);
      const stateSeverity: Record<PatientStateKey, number> = {
        improving: 0, stable: 1, deteriorating: 2, critical: 3,
      };
      const finalPatientState: PatientStateKey =
        stateSeverity[vitalsInferredState] >= stateSeverity[newPatientState]
          ? vitalsInferredState
          : newPatientState;

      const next: SimulatorState = {
        ...prev,
        patientState: finalPatientState,
        currentVitals: newCurrentVitals,
        targetVitals: newTargetVitals,
        alarms: newAlarms,
        events: [event, ...prev.events].slice(0, 100),
      };

      broadcastState(next);

      // Trigger smooth interpolation to new target
      if (newTargetVitals !== prev.targetVitals) {
        setTimeout(() => startInterpolation(newCurrentVitals, newTargetVitals), 50);
      }

      // Track last intervention time for deterioration clock
      lastInterventionTimeRef.current = Date.now();

      return next;
    });
  }, [broadcastState, startInterpolation]);

  const setLeadView = useCallback((leadView: LeadView) => {
    setState(prev => {
      const next = { ...prev, leadView };
      broadcastState(next);
      return next;
    });
  }, [broadcastState]);

  const setRoleId = useCallback((roleId: RoleId) => {
    setState(prev => {
      const next = { ...prev, roleId };
      broadcastState(next);
      return next;
    });
  }, [broadcastState]);

  const setWorkContext = useCallback((workContext: WorkContext) => {
    setState(prev => {
      const next = { ...prev, workContext };
      broadcastState(next);
      return next;
    });
  }, [broadcastState]);

  const setCprActive = useCallback((active: boolean) => {
    setState(prev => {
      const next = {
        ...prev,
        cprActive: active,
        cprStartTime: active ? (prev.cprStartTime ?? Date.now()) : null,
      };
      broadcastState(next);
      return next;
    });
  }, [broadcastState]);

  const updatePatientInfo = useCallback((info: Partial<SimulatorState['patientInfo']>) => {
    setState(prev => {
      const next = { ...prev, patientInfo: { ...prev.patientInfo, ...info } };
      broadcastState(next);
      return next;
    });
  }, [broadcastState]);

  // Keep for backward compatibility — logs a free text intervention event
  const addIntervention = useCallback((description: string) => {
    setState(prev => {
      const event = {
        id: crypto.randomUUID(),
        timestamp: Date.now(),
        type: 'intervention' as const,
        description,
      };
      const next = { ...prev, events: [event, ...prev.events].slice(0, 100) };
      broadcastState(next);
      return next;
    });
  }, [broadcastState]);

  const toggleRunning = useCallback(() => {
    setState(prev => {
      const next = {
        ...prev,
        isRunning: !prev.isRunning,
        startTime: !prev.isRunning ? Date.now() : prev.startTime,
      };
      broadcastState(next);
      return next;
    });
  }, [broadcastState]);

  const adjustVital = useCallback((
    vital: keyof Omit<PatientVitals, 'ecgRhythm'>,
    delta: number
  ) => {
    setState(prev => {
      const newVal = clamp((prev.currentVitals[vital] as number) + delta, 0, 700);
      const newVitals: PatientVitals = { ...prev.currentVitals, [vital]: newVal };
      // Auto-derive state from the new vitals so the badge is always coherent
      const inferredState = inferStateFromVitals(newVitals);
      const next = {
        ...prev,
        currentVitals: newVitals,
        targetVitals: { ...prev.targetVitals, [vital]: newVal },
        patientState: inferredState,
      };
      broadcastState(next);
      return next;
    });
  }, [broadcastState]);

  const setRhythm = useCallback((rhythm: EcgRhythm) => {
    setState(prev => {
      const newVitals: PatientVitals = { ...prev.currentVitals, ecgRhythm: rhythm };
      const newTargetVitals: PatientVitals = { ...prev.targetVitals, ecgRhythm: rhythm };
      const inferredState = inferStateFromVitals(newVitals);
      const event = {
        id: crypto.randomUUID(),
        timestamp: Date.now(),
        type: 'state' as const,
        description: `🫀 Ritmo cambiado: ${rhythm.toUpperCase()}`,
      };
      const next = {
        ...prev,
        currentVitals: newVitals,
        targetVitals: newTargetVitals,
        patientState: inferredState,
        events: [event, ...prev.events].slice(0, 100),
      };
      broadcastState(next);
      return next;
    });
  }, [broadcastState]);

  const reset = useCallback(() => {
    if (interpolationRef.current) clearInterval(interpolationRef.current);
    if (deteriorationRef.current) clearInterval(deteriorationRef.current);
    lastInterventionTimeRef.current = 0;
    setState(initialState);
    broadcastState(initialState);
  }, [broadcastState]);

  // Spontaneous deterioration — runs every 30 s when simulation is active
  useEffect(() => {
    if (deteriorationRef.current) clearInterval(deteriorationRef.current);

    if (!state.isRunning || !state.conditionId) return;

    deteriorationRef.current = setInterval(() => {
      setState(prev => {
        if (!prev.isRunning || !prev.conditionId) return prev;

        const msSinceIntervention = lastInterventionTimeRef.current > 0
          ? Date.now() - lastInterventionTimeRef.current
          : Infinity;

        // Determine risk level
        let risk = 0;
        if (prev.patientState === 'critical')      risk = 0.35;
        else if (prev.patientState === 'deteriorating') risk = 0.20;
        else if (prev.patientState === 'stable' && msSinceIntervention > 5 * 60 * 1000) risk = 0.08;

        if (risk === 0 || Math.random() > risk) return prev;

        // Advance state downward if not already critical
        const stateOrder: PatientStateKey[] = ['improving', 'stable', 'deteriorating', 'critical'];
        const currentIdx = stateOrder.indexOf(prev.patientState);
        const nextState: PatientStateKey = currentIdx < stateOrder.length - 1
          ? stateOrder[currentIdx + 1]
          : 'critical';

        const condition = getConditionById(prev.conditionId!);
        const targetVitals = condition ? condition.vitals[nextState] : prev.targetVitals;
        const alarms = condition ? condition.alarms[nextState] : prev.alarms;

        const event = {
          id: crypto.randomUUID(),
          timestamp: Date.now(),
          type: 'complication' as const,
          description: `⚠ Deterioro espontáneo → ${nextState === 'critical' ? 'CRÍTICO' : nextState === 'deteriorating' ? 'DETERIORANDO' : nextState}`,
        };

        const next: SimulatorState = {
          ...prev,
          patientState: nextState,
          targetVitals,
          alarms,
          events: [event, ...prev.events].slice(0, 100),
        };

        broadcastState(next);
        setTimeout(() => startInterpolation(prev.currentVitals, targetVitals), 50);

        return next;
      });
    }, 30_000);

    return () => {
      if (deteriorationRef.current) clearInterval(deteriorationRef.current);
    };
  }, [state.isRunning, state.conditionId, broadcastState, startInterpolation]);

  useEffect(() => {
    return () => {
      if (interpolationRef.current) clearInterval(interpolationRef.current);
    };
  }, []);

  return {
    state,
    setCondition,
    setPatientState,
    applyIntervention,
    setLeadView,
    setRoleId,
    setWorkContext,
    setCprActive,
    updatePatientInfo,
    addIntervention,
    toggleRunning,
    adjustVital,
    setRhythm,
    reset,
  };
}
