'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import { useBroadcast } from '@/hooks/useBroadcast';
import { interventions, interventionCategories } from '@/data/interventions';
import { getClinicalHistory } from '@/data/clinicalHistories';
import type { SimulatorState, BroadcastMessage } from '@/types/clinical';

const defaultVitals = {
  hr: 72, bpSystolic: 120, bpDiastolic: 80, spo2: 98,
  rr: 16, temp: 36.5, gcs: 15, etco2: 35, glucose: 100, ecgRhythm: 'normal',
};

const defaultState: SimulatorState = {
  patientInfo: { name: '—', age: 0, weight: 0, gender: 'M', allergies: '' },
  conditionId: null,
  roleId: 'medico',
  workContext: 'urgencias_hosp',
  patientState: 'stable',
  currentVitals: defaultVitals as SimulatorState['currentVitals'],
  targetVitals: defaultVitals as SimulatorState['currentVitals'],
  events: [],
  isRunning: false,
  startTime: null,
  alarms: [],
  leadView: 'rhythm',
  cprActive: false,
  cprStartTime: null,
};

// ─── Category pills ────────────────────────────────────────────────────────

const CATEGORY_EMOJI: Record<string, string> = {
  'Vía Aérea': '💨',
  'Cardiovascular': '❤️',
  'Fluidoterapia': '💧',
  'Antídotos': '🔬',
  'Respiratorio': '🫁',
  'Neurológico': '🧠',
  'Diagnóstico': '🔍',
  'Infección': '🦠',
  'Hemostasia': '🩹',
  'Endocrinológico': '💉',
  'Trauma': '🔥',
};

// ─── Drug dose calculator ─────────────────────────────────────────────────
interface DrugDose {
  name: string;
  emoji: string;
  doses: { label: string; formula: (w: number) => string; interventionId?: string }[];
}

const DRUGS: DrugDose[] = [
  { name: 'Adrenalina', emoji: '💉', doses: [
    { label: 'PCR IV/IO',          formula: (w) => `${(w * 0.01).toFixed(2)} mg — ${Math.round(w * 0.1)} mL (1:10000)`, interventionId: 'adrenaline_iv' },
    { label: 'Anafilaxia IM',      formula: (_)  => '0.5 mg — 0.5 mL (1:1000)',                                          interventionId: 'adrenaline_im' },
  ]},
  { name: 'Amiodarona', emoji: '💉', doses: [
    { label: 'PCR IV bolo',        formula: (w) => `${Math.round(w * 5)} mg — ${(w * 5 / 50).toFixed(1)} mL (50mg/mL)`,  interventionId: 'amiodarone' },
    { label: 'TSV IV 10 min',      formula: (w) => `${Math.round(w * 5)} mg en 10 min`,                                    interventionId: 'amiodarone' },
  ]},
  { name: 'Atropina', emoji: '💊', doses: [
    { label: 'Bradicardia IV',     formula: (w) => `${(w * 0.02).toFixed(2)} mg (mín 0.5, máx 3 mg)`,              interventionId: 'atropine' },
    { label: 'PCR IV',             formula: (_)  => '3 mg IV bolo único',                                              interventionId: 'atropine' },
  ]},
  { name: 'Adenosina', emoji: '💊', doses: [
    { label: '1ª dosis IV rápido', formula: (_)  => '6 mg + flush 20 mL SF',                                        interventionId: 'adenosine' },
    { label: '2ª dosis',           formula: (_)  => '12 mg IV bolo rápido',                                         interventionId: 'adenosine' },
  ]},
  { name: 'Midazolam', emoji: '💊', doses: [
    { label: 'Sedación IV',        formula: (w) => `${(w * 0.05).toFixed(1)}–${(w * 0.1).toFixed(1)} mg (0.05–0.1 mg/kg)`, interventionId: 'midazolam' },
    { label: 'Crisis epiléptica',  formula: (w) => `${(w * 0.15).toFixed(1)} mg IM (máx 10 mg)`,                   interventionId: 'midazolam' },
  ]},
  { name: 'Morfina', emoji: '💊', doses: [
    { label: 'Analgesia IV',       formula: (w) => `${(w * 0.1).toFixed(1)} mg (0.1 mg/kg)`,                             interventionId: 'morphine' },
  ]},
  { name: 'Naloxona', emoji: '🔬', doses: [
    { label: 'Intoxicación opioíde', formula: (w) => `${(w * 0.01).toFixed(2)} mg/kg IV (máx 0.4 mg)`,         interventionId: 'naloxone' },
  ]},
  { name: 'Ketamina', emoji: '💉', doses: [
    { label: 'Sedación IV',        formula: (w) => `${(w * 1.5).toFixed(0)}–${(w * 2).toFixed(0)} mg (1.5–2 mg/kg)`,  interventionId: 'ketamine' },
    { label: 'Analgesia IV',       formula: (w) => `${(w * 0.3).toFixed(1)} mg (0.3 mg/kg)`,                             interventionId: 'ketamine' },
  ]},
  { name: 'Bicarbonato 8.4%', emoji: '🧪', doses: [
    { label: 'PCR / acidosis IV',  formula: (w) => `${Math.round(w)} mEq — ${Math.round(w)} mL de 8.4%`,               interventionId: 'sodium_bicarbonate' },
  ]},
  { name: 'Calcio gluconato', emoji: '🧪', doses: [
    { label: 'Hiperpotasemia IV',  formula: (w) => `${(w * 0.6).toFixed(0)}–${(w * 1).toFixed(0)} mL de 10%`,          interventionId: 'calcium_gluconate' },
  ]},
];

const DOSIS_TAB = '💊 Dosis';

export default function TabletScreen() {
  const [simState, setSimState] = useState<SimulatorState>(defaultState);
  const [category, setCategory] = useState<string>(interventionCategories[0]);
  const [actorName, setActorName] = useState<string>('');
  const [log, setLog] = useState<{ id: string; label: string; ts: number }[]>([]);
  const [lastFlash, setLastFlash] = useState<string | null>(null);
  const flashTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [connected, setConnected] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const prevVitalsRef = useRef<typeof defaultState['currentVitals'] | null>(null);

  const { send } = useBroadcast((msg: BroadcastMessage) => {
    if (msg.type === 'STATE_UPDATE') {
      setSimState(prev => {
        prevVitalsRef.current = prev.currentVitals;
        return msg.payload;
      });
      setConnected(true);
    }
    if (msg.type === 'PING') send({ type: 'PONG' });
  });

  // Ping ControlPanel on mount
  useEffect(() => {
    send({ type: 'PING' });
  }, [send]);

  const handleAction = (interventionId: string, flashKey?: string) => {
    send({ type: 'TABLET_ACTION', interventionId, actorName });

    const iv = interventions.find(i => i.id === interventionId);

    setLog(prev => [{
      id: crypto.randomUUID(),
      label: iv?.shortName ?? interventionId,
      ts: Date.now(),
    }, ...prev].slice(0, 40));

    if (flashTimerRef.current) clearTimeout(flashTimerRef.current);
    setLastFlash(flashKey ?? interventionId);
    flashTimerRef.current = setTimeout(() => setLastFlash(null), 900);
  };

  const v = simState.currentVitals;
  const availableIvs = interventions.filter(
    iv => iv.category === category && iv.roles.includes(simState.roleId)
  );

  // Trend arrows based on previous vs current vitals (no diagnosis info)
  const prev = prevVitalsRef.current;
  const trend = (curr: number, p: number | null | undefined, threshold = 2) => {
    if (p == null) return '→';
    if (curr > p + threshold) return '↑';
    if (curr < p - threshold) return '↓';
    return '→';
  };

  // Clinical signs derived from vitals (describe what you observe, not the condition)
  const clinicalSigns: string[] = [];
  if (v.hr > 100) clinicalSigns.push(`Taquicardia (FC ${v.hr} lpm)`);
  else if (v.hr < 60 && v.hr > 0) clinicalSigns.push(`Bradicardia (FC ${v.hr} lpm)`);
  if (v.bpSystolic < 90) clinicalSigns.push(`Hipotensión (TA ${v.bpSystolic}/${v.bpDiastolic} mmHg)`);
  else if (v.bpSystolic > 160) clinicalSigns.push(`Hipertensión (TA ${v.bpSystolic}/${v.bpDiastolic} mmHg)`);
  if (v.spo2 < 94) clinicalSigns.push(`Desaturación (SpO2 ${v.spo2}%)`);
  if (v.rr > 20) clinicalSigns.push(`Taquipnea (FR ${v.rr} rpm)`);
  else if (v.rr < 10 && v.rr > 0) clinicalSigns.push(`Bradipnea (FR ${v.rr} rpm)`);
  if (v.gcs < 15 && v.gcs > 0) clinicalSigns.push(`Alteración consciencia (GCS ${v.gcs}/15)`);
  if (v.temp > 38) clinicalSigns.push(`Fiebre (${v.temp.toFixed(1)} °C)`);
  else if (v.temp > 0 && v.temp < 35) clinicalSigns.push(`Hipotermia (${v.temp.toFixed(1)} °C)`);
  // Also include active alarms as clinical observations
  simState.alarms.forEach(a => { if (!clinicalSigns.some(s => s.toLowerCase().includes(a.toLowerCase().substring(0, 8)))) clinicalSigns.push(a); });

  const clinicalHistory = useMemo(() => {
    if (!simState.conditionId) return null;
    const seed = simState.patientInfo.age + simState.patientInfo.weight;
    return getClinicalHistory(simState.conditionId, seed);
  }, [simState.conditionId, simState.patientInfo.age, simState.patientInfo.weight]);

  const formatTs = (ts: number) => {
    const sec = Math.floor((Date.now() - ts) / 1000);
    if (sec < 60) return `${sec}s`;
    return `${Math.floor(sec / 60)}m ${sec % 60}s`;
  };

  return (
    <div className="min-h-screen bg-[#060b14] text-white flex flex-col select-none"
      style={{ fontFamily: '"JetBrains Mono", monospace', touchAction: 'manipulation' }}>

      {/* ── Top bar ─────────────────────────────────────────────────── */}
      <header className="bg-[#0a0e1a] border-b border-[#1a2a1a] px-4 py-2 flex items-center gap-4 shrink-0">
        {/* Connection */}
        <div className={`w-2 h-2 rounded-full shrink-0 ${connected ? 'bg-[#00ff88] animate-pulse' : 'bg-red-500'}`} />

        {/* Patient — show only demographics, never condition/state */}
        <div className="flex-1 flex items-center gap-4 min-w-0">
          <div>
            <div className="text-[9px] text-white/30 uppercase tracking-widest">Paciente</div>
            <div className="text-sm font-bold text-white leading-tight truncate">
              {simState.patientInfo.age > 0 ? `${simState.patientInfo.age}a` : '—'}
              {' '}{simState.patientInfo.gender === 'M' ? '♂' : '♀'}
              {simState.patientInfo.weight > 0 && <span className="text-white/40 text-xs ml-1">· {simState.patientInfo.weight}kg</span>}
            </div>
          </div>

          {/* Vitals strip with trend arrows */}
          <div className="flex gap-3 overflow-x-auto">
            {([
              { label: 'FC',   curr: v.hr,         pv: prev?.hr,         unit: 'lpm',  color: '#00ff88',  thr: 5 },
              { label: 'SpO2', curr: v.spo2,        pv: prev?.spo2,       unit: '%',    color: '#00bfff',  thr: 1 },
              { label: 'FR',   curr: v.rr,          pv: prev?.rr,         unit: 'rpm',  color: '#ffd700',  thr: 2 },
              { label: 'GCS',  curr: v.gcs,         pv: prev?.gcs,        unit: '/15',  color: '#9b59b6',  thr: 1 },
            ] as const).map(vt => {
              const arrow = trend(vt.curr, vt.pv, vt.thr);
              const arrowColor = arrow === '↑' ? '#ffd700' : arrow === '↓' ? '#ff5555' : '#ffffff44';
              return (
                <div key={vt.label} className="text-center shrink-0">
                  <div className="text-[8px] text-white/30">{vt.label}</div>
                  <div className="flex items-center gap-0.5">
                    <span className="text-sm font-bold font-mono leading-tight" style={{ color: vt.color }}>
                      {vt.curr}
                    </span>
                    <span className="text-xs font-bold" style={{ color: arrowColor }}>{arrow}</span>
                    <span className="text-[8px] text-white/25"> {vt.unit}</span>
                  </div>
                </div>
              );
            })}
            {/* BP shown separately (systolic/diastolic pair) */}
            {(() => {
              const arrow = trend(v.bpSystolic, prev?.bpSystolic, 5);
              const arrowColor = arrow === '↑' ? '#ffd700' : arrow === '↓' ? '#ff5555' : '#ffffff44';
              return (
                <div className="text-center shrink-0">
                  <div className="text-[8px] text-white/30">TA</div>
                  <div className="flex items-center gap-0.5">
                    <span className="text-sm font-bold font-mono leading-tight" style={{ color: '#00e5ff' }}>
                      {v.bpSystolic}/{v.bpDiastolic}
                    </span>
                    <span className="text-xs font-bold" style={{ color: arrowColor }}>{arrow}</span>
                    <span className="text-[8px] text-white/25"> mmHg</span>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>

        {/* Actor name input */}
        <input
          value={actorName}
          onChange={e => setActorName(e.target.value)}
          placeholder="Tu nombre"
          className="w-28 bg-[#060b14] border border-[#1a2a1a] rounded px-2 py-1 text-xs text-white placeholder-white/20 focus:outline-none focus:border-[#00ff88]/50"
        />
      </header>

      {/* ── Signos clínicos observados ──────────────────────────────── */}
      {clinicalSigns.length > 0 && (
        <div className="bg-amber-950/40 border-b border-amber-900/60 px-4 py-1.5 flex gap-3 overflow-x-auto">
          {clinicalSigns.map((sign, i) => (
            <span key={i} className="shrink-0 flex items-center gap-1.5 text-xs text-amber-300 font-bold">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
              {sign}
            </span>
          ))}
        </div>
      )}

      {/* ── Historia clínica (colapsable) ──────────────────────────── */}
      {clinicalHistory && (
        <div className="bg-[#0a0e1a] border-b border-[#1a2a1a]">
          <button
            onClick={() => setShowHistory(s => !s)}
            className="w-full flex items-center gap-2 px-4 py-2 text-left hover:bg-white/5 transition-colors">
            <span className="text-[#00ff88]/70 text-xs tracking-[0.2em] uppercase font-bold">
              📋 Historia clínica
            </span>
            <span className="ml-auto text-white/30 text-xs">{showHistory ? '▲ ocultar' : '▼ mostrar'}</span>
          </button>

          {showHistory && (
            <div className="px-4 pb-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-3 text-xs">
              <div>
                <div className="text-[9px] uppercase tracking-widest text-white/30 mb-1">Motivo de consulta</div>
                <div className="text-white/80 leading-snug">{clinicalHistory.motivo}</div>
              </div>
              <div className="sm:col-span-2 lg:col-span-2">
                <div className="text-[9px] uppercase tracking-widest text-white/30 mb-1">Evolución</div>
                <div className="text-white/70 leading-snug">{clinicalHistory.evolucion}</div>
              </div>
              <div>
                <div className="text-[9px] uppercase tracking-widest text-white/30 mb-1">Antecedentes</div>
                <ul className="space-y-0.5">
                  {clinicalHistory.antecedentes.map((a, i) => (
                    <li key={i} className="text-white/65 before:content-['·_'] before:text-white/25">{a}</li>
                  ))}
                </ul>
              </div>
              <div>
                <div className="text-[9px] uppercase tracking-widest text-white/30 mb-1">Medicación habitual</div>
                {clinicalHistory.medicacion.length === 0 || clinicalHistory.medicacion[0] === 'Ninguna'
                  ? <div className="text-white/40">Ninguna</div>
                  : <ul className="space-y-0.5">
                      {clinicalHistory.medicacion.map((m, i) => (
                        <li key={i} className="text-white/65 before:content-['·_'] before:text-white/25">{m}</li>
                      ))}
                    </ul>
                }
              </div>
              <div>
                <div className="text-[9px] uppercase tracking-widest text-white/30 mb-1">Alergias</div>
                <div className={clinicalHistory.alergias === 'No conocidas' ? 'text-white/30' : 'text-amber-400 font-bold'}>
                  {clinicalHistory.alergias}
                </div>
                {clinicalHistory.otros && (
                  <div className="mt-2">
                    <div className="text-[9px] uppercase tracking-widest text-white/30 mb-1">Otros datos</div>
                    <div className="text-white/50 italic leading-snug">{clinicalHistory.otros}</div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── Body ────────────────────────────────────────────────────── */}
      <div className="flex flex-1 overflow-hidden">

        {/* Left: categories + interventions ── */}
        <div className="flex flex-col flex-1 overflow-hidden">

          {/* Category tabs */}
          <div className="p-2 border-b border-[#1a2a1a] flex gap-1.5 overflow-x-auto shrink-0">
            {/* Dosis tab first */}
            <button
              onClick={() => setCategory(DOSIS_TAB)}
              className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold transition-all active:scale-95 ${
                category === DOSIS_TAB
                  ? 'bg-amber-400 text-black'
                  : 'bg-white/5 text-amber-400/70 border border-amber-900/40 hover:bg-amber-900/20 hover:text-amber-300'
              }`}>
              {DOSIS_TAB}
            </button>
            {interventionCategories.map(cat => (
              <button key={cat}
                onClick={() => setCategory(cat)}
                className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold transition-all active:scale-95 ${
                  category === cat
                    ? 'bg-[#00ff88] text-black'
                    : 'bg-white/5 text-white/40 border border-[#1a2a1a] hover:bg-white/10 hover:text-white/70'
                }`}>
                {CATEGORY_EMOJI[cat] ?? '📋'} {cat}
              </button>
            ))}
          </div>

          {/* Drug dose calculator */}
          {category === DOSIS_TAB ? (
            <div className="flex-1 overflow-y-auto p-3">
              {simState.patientInfo.weight === 0 && (
                <div className="mb-3 text-center text-amber-400/70 text-xs bg-amber-950/30 border border-amber-900/40 rounded-lg py-2 px-3">
                  ⚠ Peso no introducido — las dosis se muestran para 70 kg
                </div>
              )}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {DRUGS.map(drug => {
                  const w = simState.patientInfo.weight > 0 ? simState.patientInfo.weight : 70;
                  return (
                    <div key={drug.name}
                      className="bg-[#0a0e1a] border border-[#1a2a1a] rounded-xl p-3">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-lg">{drug.emoji}</span>
                        <span className="text-xs font-bold text-white">{drug.name}</span>
                      </div>
                      <div className="space-y-2">
                        {drug.doses.map((d, i) => {
                          const flashKey = `${drug.name}-${i}`;
                          const isFlashing = lastFlash === flashKey;
                          return (
                            <button
                              key={i}
                              disabled={!d.interventionId}
                              onClick={() => {
                                if (!d.interventionId) return;
                                // Flash the dose button
                                setLastFlash(flashKey);
                                if (flashTimerRef.current) clearTimeout(flashTimerRef.current);
                                flashTimerRef.current = setTimeout(() => setLastFlash(null), 1000);
                                handleAction(d.interventionId, flashKey);
                              }}
                              className={`w-full text-left rounded-lg px-3 py-2 transition-all active:scale-95 border ${
                                isFlashing
                                  ? 'bg-amber-400/20 border-amber-400 ring-2 ring-amber-400/60'
                                  : d.interventionId
                                    ? 'bg-white/[0.03] border-white/10 hover:bg-amber-900/20 hover:border-amber-700/60 cursor-pointer'
                                    : 'bg-transparent border-transparent cursor-default'
                              }`}>
                              <div className="text-[9px] text-white/30 uppercase tracking-wider">{d.label}</div>
                              <div className={`text-xs font-bold leading-tight mt-0.5 ${
                                isFlashing ? 'text-amber-300' : d.interventionId ? 'text-amber-300/90' : 'text-amber-300/60'
                              }`}>{d.formula(w)}</div>
                              {d.interventionId && (
                                <div className={`text-[9px] mt-1 font-bold tracking-wide ${
                                  isFlashing ? 'text-amber-400' : 'text-white/20'
                                }`}>
                                  {isFlashing ? '✓ Administrado' : 'Pulsar para administrar'}
                                </div>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
          /* Intervention grid */
          <div className="flex-1 overflow-y-auto p-3">
            {availableIvs.length === 0 && (
              <div className="text-center text-white/20 text-sm py-12">
                Sin intervenciones disponibles para este rol en esta categoría
              </div>
            )}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {availableIvs.map(iv => {
                const isFlashing = lastFlash === iv.id;

                return (
                  <button key={iv.id}
                    onClick={() => handleAction(iv.id)}
                    className={`
                      flex flex-col items-center justify-center text-center
                      p-4 rounded-2xl border-2 font-bold transition-all active:scale-95
                      min-h-[90px] gap-1
                      ${isFlashing
                        ? 'ring-4 ring-[#00ff88]/80 border-[#00ff88] bg-[#00ff88]/20 scale-95'
                        : 'border-[#1a2a1a] bg-[#0a0e1a] hover:border-white/20 hover:bg-white/5'
                      }
                    `}>
                    <span className="text-2xl">{iv.emoji}</span>
                    <span className="text-xs leading-tight text-white/80">
                      {iv.shortName ?? iv.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
          )}
        </div>

        {/* Right: action log ── */}
        <aside className="w-56 bg-[#0a0e1a] border-l border-[#1a2a1a] flex flex-col shrink-0">
          <div className="px-3 py-2 border-b border-[#1a2a1a] text-[10px] tracking-[0.25em] text-[#00ff88]/70 uppercase">
            Mis acciones
          </div>
          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {log.length === 0 && (
              <div className="text-white/20 text-xs text-center py-6">Sin acciones aún</div>
            )}
            {log.map(entry => (
              <div key={entry.id}
                className="flex items-start gap-2 px-2 py-1.5 rounded-lg border border-white/5 bg-white/[0.03] text-xs text-white/60">
                <span className="shrink-0 mt-0.5 text-white/30">·</span>
                <div className="flex-1 min-w-0">
                  <div className="font-bold leading-tight truncate text-white/80">{entry.label}</div>
                  <div className="text-[9px] opacity-50">{formatTs(entry.ts)} atrás</div>
                </div>
              </div>
            ))}
          </div>

          {/* Not connected notice */}
          {!connected && (
            <div className="p-3 border-t border-[#1a2a1a] text-center">
              <div className="text-[10px] text-white/30">Esperando conexión con el Panel de Control...</div>
              <div className="text-[9px] text-white/15 mt-1">Abre el Panel de Control en otra pestaña</div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
