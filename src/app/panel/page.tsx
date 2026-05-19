'use client';

import React, { useState, useRef } from 'react';
import { conditions, conditionCategories, getConditionById } from '@/data/conditions';
import { interventions, interventionCategories } from '@/data/interventions';
import { roles, workContexts } from '@/data/roles';
import type { PatientStateKey, RoleId, WorkContext, EcgRhythm } from '@/types/clinical';
import { useBroadcast } from '@/hooks/useBroadcast';
import { useSimulator } from '@/hooks/useSimulator';
import { inferStateFromVitals } from '@/hooks/useSimulator';
import { useSession, signOut } from 'next-auth/react';
import ProfileSelection from '@/components/ProfileSelection';
import DebriefModal from '@/components/DebriefModal';

const stateOptions: { key: PatientStateKey; label: string; emoji: string; color: string }[] = [
  { key: 'improving',    label: 'Mejorando',   emoji: '📈', color: '#00bfff' },
  { key: 'stable',      label: 'Estable',      emoji: '✅', color: '#00ff88' },
  { key: 'deteriorating', label: 'Deteriorando', emoji: '📉', color: '#ffd700' },
  { key: 'critical',    label: 'Crítico',      emoji: '🚨', color: '#ff3333' },
];

function formatTime(ms: number): string {
  const s = Math.floor(ms / 1000);
  const m = Math.floor(s / 60);
  const h = Math.floor(m / 60);
  return `${String(h).padStart(2,'0')}:${String(m%60).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;
}

// ─── Drug dose calculator ──────────────────────────────────────────────────
interface DrugDose {
  name: string;
  emoji: string;
  doses: { label: string; formula: (w: number) => string; interventionId?: string }[];
}

const DRUGS: DrugDose[] = [
  { name: 'Adrenalina', emoji: '💉', doses: [
    { label: 'PCR IV/IO',         formula: (w) => `${(w * 0.01).toFixed(2)} mg (1:10000, ${Math.round(w * 0.1)} mL)`,  interventionId: 'adrenaline_iv' },
    { label: 'Anafilaxia IM',     formula: (_) => '0.5 mg (1:1000, 0.5 mL)',                                           interventionId: 'adrenaline_im' },
  ]},
  { name: 'Amiodarona', emoji: '💉', doses: [
    { label: 'PCR IV bolo',       formula: (w) => `${Math.round(w * 5)} mg (${(w * 5 / 50).toFixed(1)} mL de 50mg/mL)`, interventionId: 'amiodarone' },
    { label: 'TSV 10 min',        formula: (w) => `${Math.round(w * 5)} mg en 10 min`,                                   interventionId: 'amiodarone' },
  ]},
  { name: 'Atropina', emoji: '💊', doses: [
    { label: 'Bradicardia IV',    formula: (w) => `${(w * 0.02).toFixed(2)} mg (mín 0.5, máx 3 mg)`, interventionId: 'atropine' },
    { label: 'PCR IV',            formula: (_) => '3 mg IV bolo único',                               interventionId: 'atropine' },
  ]},
  { name: 'Adenosina', emoji: '💊', doses: [
    { label: '1ª dosis IV rápido',formula: (_) => '6 mg IV en bolo rápido',  interventionId: 'adenosine' },
    { label: '2ª dosis',          formula: (_) => '12 mg IV en bolo rápido', interventionId: 'adenosine' },
  ]},
  { name: 'Midazolam', emoji: '💊', doses: [
    { label: 'Sedación IV',       formula: (w) => `${(w * 0.05).toFixed(1)}-${(w * 0.1).toFixed(1)} mg (0.05–0.1 mg/kg)`, interventionId: 'diazepam' },
    { label: 'Crisis epiléptica', formula: (w) => `${(w * 0.15).toFixed(1)} mg IM (máx 10 mg)`,                           interventionId: 'diazepam' },
  ]},
  { name: 'Morfina', emoji: '💊', doses: [
    { label: 'Analgesia IV',      formula: (w) => `${(w * 0.1).toFixed(1)} mg (0.1 mg/kg)`, interventionId: 'morphine' },
  ]},
  { name: 'Bicarbonato sódico', emoji: '🧪', doses: [
    { label: 'PCR IV bolo',       formula: (w) => `${Math.round(w)} mEq = ${Math.round(w)} mL al 8.4%` },
  ]},
  { name: 'Cloruro cálcico', emoji: '🧪', doses: [
    { label: 'Hiperpotasemia IV', formula: (w) => `${(w * 0.2).toFixed(0)} mg (${(w * 0.2 / 100).toFixed(1)} mL 10%)`, interventionId: 'calcium_gluconate' },
  ]},
  { name: 'Glucosa 50%', emoji: '🍬', doses: [
    { label: 'Hipoglucemia IV',   formula: (w) => `${Math.round(w * 0.3)} mL (0.3 g/kg)`, interventionId: 'glucose_iv' },
  ]},
  { name: 'Lidocaína', emoji: '💉', doses: [
    { label: 'PCR IV bolo',       formula: (w) => `${(w * 1).toFixed(0)}-${(w * 1.5).toFixed(0)} mg (1–1.5 mg/kg)`, interventionId: 'lidocaine' },
  ]},
  { name: 'Noradrenalina', emoji: '💉', doses: [
    { label: 'Vasopresora IV',    formula: (w) => `0.1–2 mcg/kg/min → ${(w * 0.1).toFixed(0)}–${(w * 2).toFixed(0)} mcg/min`, interventionId: 'noradrenaline' },
  ]},
  { name: 'MgSO4', emoji: '💊', doses: [
    { label: 'Torsades / Eclampsia IV', formula: (_) => '2 g IV en 2 min (1-2 amp de 1g)', interventionId: 'magnesium_iv' },
  ]},
  { name: 'Fentanilo', emoji: '💊', doses: [
    { label: 'Analgesia IV',  formula: (w) => `${Math.round(w * 1)}–${Math.round(w * 2)} mcg IV lento (1–2 mcg/kg)`, interventionId: 'fentanyl' },
    { label: 'Inducción RSI', formula: (w) => `${Math.round(w * 3)} mcg IV (3 mcg/kg)`,                               interventionId: 'fentanyl' },
  ]},
  { name: 'Ketamina', emoji: '💊', doses: [
    { label: 'Inducción RSI IV', formula: (w) => `${Math.round(w * 1.5)}–${Math.round(w * 2)} mg IV (1.5–2 mg/kg)`, interventionId: 'ketamine' },
    { label: 'Analgesia IM',     formula: (w) => `${Math.round(w * 4)} mg IM (4 mg/kg)`,                            interventionId: 'ketamine' },
    { label: 'Sedoanalgesia IV', formula: (w) => `${Math.round(w * 0.5)}–${Math.round(w * 1)} mg IV (0.5–1 mg/kg)`, interventionId: 'ketamine' },
  ]},
  { name: 'Rocuronio', emoji: '💉', doses: [
    { label: 'RSI IV',          formula: (w) => `${Math.round(w * 1.2)} mg IV (1.2 mg/kg)`, interventionId: 'rocuronium' },
    { label: 'Mantenimiento IV',formula: (w) => `${Math.round(w * 0.15)} mg IV (0.15 mg/kg cada 20-30 min)`, interventionId: 'rocuronium' },
  ]},
  { name: 'Succinilcolina', emoji: '💉', doses: [
    { label: 'RSI IV',  formula: (w) => `${Math.round(w * 1.5)} mg IV (1.5 mg/kg)`, interventionId: 'succinylcholine' },
    { label: 'RSI IM',  formula: (w) => `${Math.round(w * 4)} mg IM (4 mg/kg — niños)`, interventionId: 'succinylcholine' },
  ]},
  { name: 'TXA (Ác. Tranexámico)', emoji: '🩸', doses: [
    { label: 'Trauma <3h IV',   formula: (_) => '1 g IV en 10 min, luego 1 g en 8h' },
    { label: 'Hemorragia post.', formula: (_) => '1 g IV lento + 1 g IV si recurrencia' },
  ]},
  { name: 'Ticagrelor', emoji: '💊', doses: [
    { label: 'SCA carga oral',  formula: (_) => '180 mg VO (2 comp. de 90 mg)', interventionId: 'ticagrelor' },
    { label: 'Mantenimiento',   formula: (_) => '90 mg/12h VO' },
  ]},
  { name: 'Enoxaparina', emoji: '💉', doses: [
    { label: 'TEP/SCA SC',     formula: (w) => `${Math.round(w)} mg SC/12h (1 mg/kg)`, interventionId: 'enoxaparin' },
    { label: 'Profilaxis SC',  formula: (w) => `${w >= 100 ? 40 : 20} mg SC/24h`, interventionId: 'enoxaparin' },
  ]},
  { name: 'N-Acetilcisteína', emoji: '🧪', doses: [
    { label: 'Paracetamol OD — 1ª bolsa IV', formula: (w) => `${Math.round(w * 150)} mg en 15 min (150 mg/kg en 200 mL SG5%)`, interventionId: 'n_acetylcysteine' },
    { label: '2ª bolsa IV (4h)',             formula: (w) => `${Math.round(w * 50)} mg en 4h (50 mg/kg)`,                       interventionId: 'n_acetylcysteine' },
    { label: '3ª bolsa IV (16h)',            formula: (w) => `${Math.round(w * 100)} mg en 16h (100 mg/kg)`,                    interventionId: 'n_acetylcysteine' },
  ]},
  { name: 'Ceftriaxona', emoji: '🧪', doses: [
    { label: 'Infección grave IV',  formula: (w) => `${Math.min(Math.round(w * 50), 2000)} mg IV/24h (50 mg/kg, máx 2 g)`, interventionId: 'ceftriaxone' },
    { label: 'Meningitis IV',       formula: (w) => `${Math.min(Math.round(w * 100), 4000)} mg IV/12h (100 mg/kg, máx 4 g)`, interventionId: 'ceftriaxone' },
  ]},
];

function DoseCalculator({ weight, onApply }: { weight: number; onApply?: (id: string) => void }) {
  const [selectedDrug, setSelectedDrug] = useState<string>(DRUGS[0].name);
  const [customWeight, setCustomWeight] = useState<number | null>(null);
  const [administered, setAdministered] = useState<string | null>(null);
  const w = customWeight ?? weight;
  const drug = DRUGS.find(d => d.name === selectedDrug) ?? DRUGS[0];

  const handleAdminister = (label: string, interventionId?: string) => {
    if (!interventionId) return;
    onApply?.(interventionId);
    setAdministered(label);
    setTimeout(() => setAdministered(null), 1500);
  };

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      {/* Weight bar */}
      <div className="flex items-center gap-2 p-2 border-b border-[#1a2a1a]">
        <span className="text-[10px] text-white/30 shrink-0">Peso (kg)</span>
        <input
          type="number" min={1} max={300}
          className="w-16 bg-[#060b14] border border-[#1a2a1a] rounded px-2 py-0.5 text-xs text-white text-center focus:outline-none focus:border-[#00ff88]/50"
          value={customWeight ?? weight}
          onChange={e => {
            const v = parseFloat(e.target.value);
            setCustomWeight(isNaN(v) ? null : v);
          }}
        />
        {customWeight !== null && (
          <button onClick={() => setCustomWeight(null)}
            className="text-[10px] text-white/30 hover:text-white/60">↺</button>
        )}
      </div>

      {/* Drug selector */}
      <div className="p-2 border-b border-[#1a2a1a] flex flex-wrap gap-1">
        {DRUGS.map(d => (
          <button key={d.name}
            onClick={() => setSelectedDrug(d.name)}
            className={`px-2 py-0.5 rounded text-[10px] font-bold transition-all ${
              selectedDrug === d.name
                ? 'bg-[#00ff88] text-black'
                : 'bg-white/5 text-white/40 hover:bg-white/10 hover:text-white/70'
            }`}>
            {d.emoji} {d.name}
          </button>
        ))}
      </div>

      {/* Dose display */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        <div className="text-[10px] text-[#00ff88]/70 tracking-[0.25em] uppercase mb-3">
          {drug.emoji} {drug.name} — {w} kg
        </div>
        {/* Flash: administered notification */}
        {administered && (
          <div className="bg-[#00ff88]/10 border border-[#00ff88]/40 rounded-xl p-3 flex items-center gap-2 animate-pulse">
            <span className="text-[#00ff88] text-sm">✅</span>
            <span className="text-[10px] text-[#00ff88] font-bold">Administrado: {administered}</span>
          </div>
        )}
        {drug.doses.map(dose => (
          <div key={dose.label}
            className="bg-[#060b14] border border-[#1a2a1a] rounded-xl p-3">
            <div className="text-[10px] text-white/30 mb-1">{dose.label}</div>
            <div className="text-sm font-bold text-[#00ff88] font-mono leading-snug mb-2">
              {dose.formula(w <= 0 ? 70 : w)}
            </div>
            {dose.interventionId && (
              <button
                onClick={() => handleAdminister(dose.label, dose.interventionId)}
                className="w-full py-1.5 rounded-lg text-[10px] font-bold tracking-widest uppercase border transition-all active:scale-95 bg-[#00ff88]/10 border-[#00ff88]/30 text-[#00ff88] hover:bg-[#00ff88]/20 hover:border-[#00ff88]/60">
                ⚡ Administrar bolo
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function ControlPanel() {
  const {
    state,
    setCondition,
    setPatientState,
    applyIntervention,
    addIntervention,
    setLeadView,
    setRoleId,
    setWorkContext,
    setCprActive,
    updatePatientInfo,
    toggleRunning,
    adjustVital,
    setRhythm,
    reset,
  } = useSimulator();

  const [conditionCategory, setConditionCategory] = useState<string>(conditionCategories[0]);
  const [conditionSearch, setConditionSearch] = useState('');
  const [interventionCategory, setInterventionCategory] = useState<string>(interventionCategories[0]);
  const [ivSearch, setIvSearch] = useState('');
  const [noteText, setNoteText] = useState('');
  const [elapsed, setElapsed] = useState(0);
  const [simulatorOpen, setSimulatorOpen] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [rightPanel, setRightPanel] = useState<'interventions' | 'log' | 'vitals' | 'doses'>('interventions');
  const [showDebrief, setShowDebrief] = useState(false);
  const [debriefSnapshot, setDebriefSnapshot] = useState<{ duration: number; events: typeof state.events; finalState: typeof state.patientState; conditionId: typeof state.conditionId } | null>(null);
  const [lastApplied, setLastApplied] = useState<string | null>(null);
  const lastAppliedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ── Receive TABLET_ACTION from tablet window ─────────────────────────
  useBroadcast((msg) => {
    if (msg.type === 'TABLET_ACTION') {
      applyIntervention(msg.interventionId);
    }
  });

  // Auto mode removed — AI should not apply medications automatically.

  React.useEffect(() => {
    if (!state.isRunning || !state.startTime) return;
    const interval = setInterval(() => setElapsed(Date.now() - state.startTime!), 500);
    return () => clearInterval(interval);
  }, [state.isRunning, state.startTime]);

  const openSimulator = () => {
    window.open('/simulator', '_blank', 'width=1440,height=900,menubar=no,toolbar=no,location=no');
    setSimulatorOpen(true);
  };

  const { data: session } = useSession();
  const user = session?.user as (typeof session extends null ? never : NonNullable<typeof session>['user'] & { organization?: string }) | undefined;

  const currentRole = roles.find(r => r.id === state.roleId);
  const currentCtx = workContexts.find(c => c.id === state.workContext);
  const selectedCondition = state.conditionId ? getConditionById(state.conditionId) : null;

  // Filter interventions by role, category and search query
  const availableInterventions = interventions.filter(i =>
    i.roles.includes(state.roleId) &&
    (ivSearch.trim()
      ? (i.name + i.shortName + i.category).toLowerCase().includes(ivSearch.toLowerCase())
      : i.category === interventionCategory)
  );

  // Category counts for badge
  const categoryCounts = interventionCategories.reduce<Record<string, number>>((acc, cat) => {
    acc[cat] = interventions.filter(i => i.roles.includes(state.roleId) && i.category === cat).length;
    return acc;
  }, {});

  if (showProfile) {
    return (
      <ProfileSelection
        initialRole={state.roleId}
        initialContext={state.workContext}
        onStart={(roleId: RoleId, ctx: WorkContext) => {
          setRoleId(roleId);
          setWorkContext(ctx);
          setShowProfile(false);
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#060b14] text-white flex flex-col select-none"
         style={{ fontFamily: '"JetBrains Mono", monospace' }}>

      {/* ── Top Bar ──────────────────────────────────────────────── */}
      <header className="bg-[#0a0e1a] border-b border-[#1a2a1a] px-4 py-2 flex items-center gap-3 shrink-0">
        {/* Logo */}
        <div className="flex items-center gap-2 mr-2">
          <span className="text-xl">🏥</span>
          <div>
            <div className="text-sm font-bold text-white tracking-widest leading-tight">CLINICAL SIM</div>
            <div className="text-[9px] text-[#00ff88] tracking-[0.3em] leading-tight">PANEL DE CONTROL</div>
          </div>
        </div>

        {/* Profile badge */}
        <button
          onClick={() => setShowProfile(true)}
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-white/10 hover:border-white/30 transition-all bg-white/5"
        >
          <span className="text-lg">{currentRole?.emoji}</span>
          <div className="text-left">
            <div className="text-xs font-bold text-white leading-tight">{currentRole?.name}</div>
            <div className="text-[10px] opacity-50 leading-tight">{currentCtx?.name}</div>
          </div>
          <span className="text-[10px] text-white/30 ml-1">▾</span>
        </button>

        {/* Lead view toggle */}
        <div className="flex items-center gap-1 ml-2">
          {(['rhythm','four','twelve'] as const).map(v => (
            <button
              key={v}
              onClick={() => setLeadView(v)}
              className={`px-2.5 py-1 rounded text-xs font-bold transition-all ${
                state.leadView === v
                  ? 'bg-[#00ff88] text-black'
                  : 'bg-white/5 text-white/50 hover:bg-white/10'
              }`}
            >
              {v === 'rhythm' ? 'RITMO' : v === 'four' ? '4D' : '12D'}
            </button>
          ))}
        </div>

        {/* CPR toggle */}
        <button
          onClick={() => setCprActive(!state.cprActive)}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold tracking-widest border-2 transition-all ${
            state.cprActive
              ? 'bg-red-600 border-red-400 text-white animate-pulse'
              : 'bg-white/5 border-red-800 text-red-400 hover:border-red-600'
          }`}
        >
          {state.cprActive ? '🫀 RCP ACTIVA' : '🫀 RCP'}
        </button>

        <div className="flex-1" />

        {/* Timer */}
        {state.isRunning && (
          <div className="flex items-center gap-2 bg-red-950/60 border border-red-800 rounded-lg px-3 py-1">
            <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
            <span className="text-red-400 font-mono text-sm tracking-widest">{formatTime(elapsed)}</span>
          </div>
        )}

        {/* Actions */}
        {/* Tablet mode link */}
        <a href="/tablet" target="_blank" rel="noopener noreferrer"
          className="px-3 py-1.5 rounded-lg text-xs font-bold bg-purple-900/60 border border-purple-700 text-purple-300 hover:border-purple-500 hover:text-purple-200 transition-all">
          📱 Tablet
        </a>

        <button onClick={openSimulator}
          className="px-3 py-1.5 rounded-lg text-xs font-bold bg-blue-900/60 border border-blue-700 text-blue-300 hover:border-blue-500 hover:text-blue-200 transition-all">
          🖥️ {simulatorOpen ? 'Reabrir' : 'Monitor'}
        </button>

        <button onClick={() => {
            if (state.isRunning && state.startTime) {
              const simStart = state.startTime!;
              setDebriefSnapshot({
                duration: Date.now() - simStart,
                events: state.events.map(e => ({ ...e, timestamp: e.timestamp - simStart })),
                finalState: inferStateFromVitals(state.currentVitals),
                conditionId: state.conditionId,
              });
              setShowDebrief(true);
            }
            toggleRunning();
          }}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${
            state.isRunning
              ? 'bg-yellow-900/60 border-yellow-700 text-yellow-300 hover:border-yellow-500'
              : 'bg-green-900/60 border-green-700 text-green-300 hover:border-green-500'
          }`}>
          {state.isRunning ? '⏸ Pausar' : '▶ Iniciar'}
        </button>
        <button onClick={reset}
          className="px-3 py-1.5 rounded-lg text-xs font-bold bg-white/5 border border-white/10 text-white/50 hover:border-white/30 hover:text-white/80 transition-all">
          ↺ Reset
        </button>

        {/* User badge + logout */}
        {user && (
          <div className="flex items-center gap-2 pl-2 border-l border-white/10 ml-1">
            <div className="text-right hidden lg:block">
              <div className="text-[10px] text-white/70 leading-tight font-bold">{user.name || user.email}</div>
              <div className="text-[9px] text-[#00ff88]/60 leading-tight tracking-wide">{user.organization}</div>
            </div>
            <button
              onClick={() => signOut({ callbackUrl: '/login' })}
              title="Cerrar sesión"
              className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-white/5 border border-white/10 text-white/40 hover:border-red-700 hover:text-red-400 transition-all"
            >
              ⏏
            </button>
          </div>
        )}
      </header>

      <div className="flex flex-1 overflow-hidden">

        {/* ── Left: Conditions ─────────────────────────────────── */}
        <aside className="w-64 bg-[#0a0e1a] border-r border-[#1a2a1a] flex flex-col shrink-0">
          {/* Patient Info */}
          <div className="p-3 border-b border-[#1a2a1a]">
            <div className="text-[10px] text-[#00ff88] tracking-[0.25em] uppercase mb-2">Paciente</div>
            <div className="space-y-1.5">
              <input
                className="w-full bg-[#060b14] border border-[#1a2a1a] rounded px-2 py-1 text-xs text-white placeholder-white/20 focus:outline-none focus:border-[#00ff88]/50"
                value={state.patientInfo.name}
                onChange={e => updatePatientInfo({ name: e.target.value })}
                placeholder="Nombre del paciente"
              />
              <div className="flex gap-1.5">
                <div className="flex-1">
                  <div className="text-[9px] text-white/30 mb-0.5">Edad</div>
                  <input type="number" min={0} max={120}
                    className="w-full bg-[#060b14] border border-[#1a2a1a] rounded px-2 py-1 text-xs text-white focus:outline-none focus:border-[#00ff88]/50"
                    value={state.patientInfo.age}
                    onChange={e => updatePatientInfo({ age: parseInt(e.target.value) || 0 })} />
                </div>
                <div className="flex-1">
                  <div className="text-[9px] text-white/30 mb-0.5">Peso kg</div>
                  <input type="number" min={0} max={300}
                    className="w-full bg-[#060b14] border border-[#1a2a1a] rounded px-2 py-1 text-xs text-white focus:outline-none focus:border-[#00ff88]/50"
                    value={state.patientInfo.weight}
                    onChange={e => updatePatientInfo({ weight: parseInt(e.target.value) || 0 })} />
                </div>
                <div className="w-12">
                  <div className="text-[9px] text-white/30 mb-0.5">Sexo</div>
                  <select
                    className="w-full bg-[#060b14] border border-[#1a2a1a] rounded px-1 py-1 text-xs text-white focus:outline-none focus:border-[#00ff88]/50"
                    value={state.patientInfo.gender}
                    onChange={e => updatePatientInfo({ gender: e.target.value as 'M' | 'F' })}>
                    <option value="M">M</option>
                    <option value="F">F</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Condition search + category tabs */}
          <div className="p-2 border-b border-[#1a2a1a]">
            <div className="text-[10px] text-[#00ff88] tracking-[0.25em] uppercase mb-2">Condición Clínica</div>
            <input
              type="text"
              placeholder="🔍 Buscar condición..."
              value={conditionSearch}
              onChange={e => setConditionSearch(e.target.value)}
              className="w-full mb-2 bg-[#060b14] border border-[#1a2a1a] rounded px-2 py-1 text-xs text-white placeholder-white/20 focus:outline-none focus:border-[#00ff88]/50"
            />
            {!conditionSearch && (
              <div className="flex flex-wrap gap-1">
                {conditionCategories.map(cat => (
                  <button key={cat}
                    onClick={() => setConditionCategory(cat)}
                    className={`px-2 py-0.5 rounded text-[10px] font-bold transition-all ${
                      conditionCategory === cat
                        ? 'bg-[#00ff88] text-black'
                        : 'bg-white/5 text-white/40 hover:bg-white/10 hover:text-white/70'
                    }`}>
                    {cat}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Condition list */}
          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {conditions.filter(c =>
              conditionSearch.trim()
                ? (c.name + c.description + c.category).toLowerCase().includes(conditionSearch.toLowerCase())
                : c.category === conditionCategory
            ).map(cond => (
              <button key={cond.id}
                onClick={() => setCondition(cond.id)}
                className={`w-full text-left p-2.5 rounded-lg border transition-all ${
                  state.conditionId === cond.id
                    ? 'border-current bg-white/5'
                    : 'border-white/5 hover:border-white/20 hover:bg-white/3'
                }`}
                style={state.conditionId === cond.id ? { borderColor: cond.color, color: cond.color } : {}}>
                <div className="flex items-start gap-2">
                  <span className="text-base mt-0.5">{cond.emoji}</span>
                  <div>
                    <div className="text-xs font-bold text-white leading-tight">{cond.name}</div>
                    <div className="text-[10px] text-white/40 mt-0.5 leading-tight">{cond.description}</div>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </aside>

        {/* ── Center: Patient State + Vitals ───────────────────── */}
        <main className="flex-1 flex flex-col overflow-y-auto p-4 gap-4 min-w-0">

          {/* Patient state buttons */}
          <section>
            <div className="text-[10px] text-[#00ff88] tracking-[0.25em] uppercase mb-3">Estado Clínico</div>
            <div className="grid grid-cols-4 gap-2">
              {stateOptions.map(opt => (
                <button key={opt.key}
                  onClick={() => setPatientState(opt.key)}
                  className={`p-3 rounded-xl border-2 font-bold text-center transition-all ${
                    state.patientState === opt.key ? 'scale-105 shadow-lg' : 'opacity-50 hover:opacity-75'
                  }`}
                  style={state.patientState === opt.key
                    ? { borderColor: opt.color, color: opt.color, boxShadow: `0 0 12px ${opt.color}44` }
                    : { borderColor: '#1a2a1a' }}>
                  <div className="text-xl mb-1">{opt.emoji}</div>
                  <div className="text-xs">{opt.label}</div>
                </button>
              ))}
            </div>
          </section>

          {/* Vital signs adjusters */}
          <section>
            <div className="text-[10px] text-[#00ff88] tracking-[0.25em] uppercase mb-3">Constantes Vitales</div>
            <div className="grid grid-cols-3 gap-2">
              {[
                { key: 'hr' as const,          label: 'FC',      unit: 'lpm',   delta: 5,   color: '#00ff88' },
                { key: 'bpSystolic' as const,  label: 'TAS',     unit: 'mmHg',  delta: 5,   color: '#00e5ff' },
                { key: 'bpDiastolic' as const, label: 'TAD',     unit: 'mmHg',  delta: 5,   color: '#00b8d9' },
                { key: 'spo2' as const,        label: 'SpO2',    unit: '%',     delta: 1,   color: '#00bfff' },
                { key: 'rr' as const,          label: 'FR',      unit: 'rpm',   delta: 2,   color: '#ffd700' },
                { key: 'etco2' as const,       label: 'EtCO2',   unit: 'mmHg',  delta: 2,   color: '#ff8c00' },
                { key: 'gcs' as const,         label: 'GCS',     unit: '/15',   delta: 1,   color: '#9b59b6' },
                { key: 'temp' as const,        label: 'Tª',      unit: '°C',    delta: 0.1, color: '#e74c3c' },
                { key: 'glucose' as const,     label: 'Glucosa', unit: 'mg/dL', delta: 5,   color: '#f39c12' },
              ].map(({ key, label, unit, delta, color }) => (
                <div key={key}
                  className="bg-[#0a0e1a] border border-[#1a2a1a] rounded-xl p-3 flex items-center justify-between">
                  <div>
                    <div className="text-[10px] text-white/40">{label}</div>
                    <div className="text-2xl font-bold font-mono leading-tight" style={{ color }}>
                      {key === 'temp'
                        ? (state.currentVitals[key] as number).toFixed(1)
                        : state.currentVitals[key]}
                      <span className="text-[10px] text-white/30 ml-1">{unit}</span>
                    </div>
                  </div>
                  <div className="flex flex-col gap-1">
                    <button onClick={() => adjustVital(key, delta)}
                      className="w-6 h-6 rounded bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition-all">▲</button>
                    <button onClick={() => adjustVital(key, -delta)}
                      className="w-6 h-6 rounded bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition-all">▼</button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* ECG Rhythm selector */}
          <section>
            <div className="text-[10px] text-[#00ff88] tracking-[0.25em] uppercase mb-3">Ritmo ECG</div>
            <div className="grid grid-cols-3 gap-1.5">
              {([
                { id: 'normal'      as EcgRhythm, label: 'RS',         emoji: '💚', color: '#00ff88' },
                { id: 'tachycardia' as EcgRhythm, label: 'TS',         emoji: '📈', color: '#ffd700' },
                { id: 'bradycardia' as EcgRhythm, label: 'Bradicardia',emoji: '📉', color: '#ffd700' },
                { id: 'afib'        as EcgRhythm, label: 'FA',         emoji: '〰️', color: '#ffd700' },
                { id: 'flutter'     as EcgRhythm, label: 'Flutter',    emoji: '🔁', color: '#ffd700' },
                { id: 'svt'         as EcgRhythm, label: 'TSV',        emoji: '⚡', color: '#ffd700' },
                { id: 'vt'          as EcgRhythm, label: 'TV',         emoji: '⚡', color: '#ff8c00' },
                { id: 'torsades'    as EcgRhythm, label: 'Torsades',   emoji: '🌀', color: '#ff8c00' },
                { id: 'block3rd'    as EcgRhythm, label: 'BAV III',    emoji: '🔴', color: '#ff8c00' },
                { id: 'vf'          as EcgRhythm, label: 'FV',         emoji: '💀', color: '#ff3333' },
                { id: 'pea'         as EcgRhythm, label: 'AESP',       emoji: '💀', color: '#ff3333' },
                { id: 'asystole'    as EcgRhythm, label: 'Asistolia',  emoji: '💀', color: '#ff3333' },
                { id: 'lbbb'        as EcgRhythm, label: 'BRI',        emoji: '📊', color: '#9b59b6' },
                { id: 'rbbb'        as EcgRhythm, label: 'BRD',        emoji: '📊', color: '#9b59b6' },
                { id: 'stemi_ant'   as EcgRhythm, label: 'STEMI Ant',  emoji: '🫀', color: '#ff6600' },
                { id: 'stemi_inf'   as EcgRhythm, label: 'STEMI Inf',  emoji: '🫀', color: '#ff6600' },
                { id: 'nsr_paced'   as EcgRhythm, label: 'Marcapasos', emoji: '🔋', color: '#00bfff' },
                { id: 'idio'        as EcgRhythm, label: 'Idiovent.',  emoji: '🔻', color: '#ff8c00' },
              ]).map(r => {
                const active = state.currentVitals.ecgRhythm === r.id;
                return (
                  <button
                    key={r.id}
                    onClick={() => setRhythm(r.id)}
                    className={`px-1.5 py-1.5 rounded-lg text-[10px] font-bold border transition-all leading-tight ${
                      active ? 'scale-105' : 'opacity-50 hover:opacity-80'
                    }`}
                    style={active
                      ? { borderColor: r.color, color: r.color, boxShadow: `0 0 8px ${r.color}44`, background: r.color + '18' }
                      : { borderColor: '#1a2a1a', color: '#ffffff55' }}>
                    <div className="text-sm leading-none mb-0.5">{r.emoji}</div>
                    <div>{r.label}</div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Selected condition info */}
          {selectedCondition && (
            <section>
              <div className="text-[10px] text-[#00ff88] tracking-[0.25em] uppercase mb-2">Síntomas / Hallazgos</div>
              <div className="flex flex-wrap gap-1.5">
                {selectedCondition.symptoms.map(s => (
                  <span key={s}
                    className="bg-white/5 border border-white/10 text-white/60 text-[10px] px-2 py-0.5 rounded-full">
                    {s}
                  </span>
                ))}
              </div>
            </section>
          )}

          {/* Active alarms */}
          {state.alarms.length > 0 && (
            <section>
              <div className="text-[10px] text-[#00ff88] tracking-[0.25em] uppercase mb-2">Alarmas Activas</div>
              <div className="space-y-1">
                {state.alarms.map((alarm, i) => (
                  <div key={i}
                    className="bg-red-950/40 border border-red-800 rounded-lg px-3 py-1.5 text-red-400 text-xs font-bold flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse shrink-0" />
                    {alarm}
                  </div>
                ))}
              </div>
            </section>
          )}
        </main>

        {/* ── Right: Interventions / Log / Vitals ──────────────── */}
        <aside className="w-72 bg-[#0a0e1a] border-l border-[#1a2a1a] flex flex-col shrink-0">

          {/* Tab selector */}
          <div className="flex border-b border-[#1a2a1a]">
            {([
              { id: 'interventions', label: '💊 Tratam.' },
              { id: 'doses',         label: '⚖ Dosis' },
              { id: 'log',           label: '📋 Registro' },
            ] as const).map(tab => (
              <button key={tab.id}
                onClick={() => setRightPanel(tab.id)}
                className={`flex-1 py-2 text-[10px] font-bold tracking-widest uppercase border-b-2 transition-all ${
                  rightPanel === tab.id
                    ? 'border-[#00ff88] text-[#00ff88]'
                    : 'border-transparent text-white/30 hover:text-white/60'
                }`}>
                {tab.label}
              </button>
            ))}
          </div>

          {rightPanel === 'interventions' && (
            <div className="flex flex-col flex-1 overflow-hidden">
              {/* Search box */}
              <div className="p-2 border-b border-[#1a2a1a]">
                <input
                  type="text"
                  placeholder="🔍 Buscar intervención..."
                  value={ivSearch}
                  onChange={e => setIvSearch(e.target.value)}
                  className="w-full bg-[#060b14] border border-[#1a2a1a] rounded px-2 py-1 text-xs text-white placeholder-white/20 focus:outline-none focus:border-[#00ff88]/50"
                />
              </div>
              {/* Intervention categories — wrapping pills (hidden when searching) */}
              {!ivSearch && (
                <div className="p-2 border-b border-[#1a2a1a] flex flex-wrap gap-1">
                  {interventionCategories.map(cat => (
                    <button key={cat}
                      onClick={() => setInterventionCategory(cat)}
                      className={`px-2 py-0.5 rounded text-[10px] font-bold transition-all flex items-center gap-1 ${
                        interventionCategory === cat
                          ? 'bg-[#00ff88] text-black'
                          : 'bg-white/5 text-white/40 hover:bg-white/10'
                      }`}>
                      {cat}
                      {categoryCounts[cat] > 0 && (
                        <span className={`text-[9px] ${interventionCategory === cat ? 'text-black/60' : 'text-white/20'}`}>
                          ({categoryCounts[cat]})
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              )}

              {/* Intervention buttons */}
              <div className="flex-1 overflow-y-auto p-2 space-y-1">
                {availableInterventions.length === 0 && (
                  <div className="text-white/20 text-xs text-center py-4">
                    Sin intervenciones disponibles para tu perfil en esta categoría
                  </div>
                )}
                {availableInterventions.map(iv => {
                  const isCorrect = iv.correctFor?.includes(state.conditionId ?? '') ?? null;
                  const isIncorrect = iv.incorrectFor?.includes(state.conditionId ?? '') ?? false;
                  return (
                    <button key={iv.id}
                      onClick={() => {
                        applyIntervention(iv.id);
                        if (lastAppliedTimerRef.current) clearTimeout(lastAppliedTimerRef.current);
                        setLastApplied(iv.id);
                        lastAppliedTimerRef.current = setTimeout(() => setLastApplied(null), 900);
                      }}
                      className={`w-full text-left px-3 py-2.5 rounded-lg border transition-all flex items-start gap-2 ${
                        lastApplied === iv.id ? 'ring-2 ring-[#00ff88]/80 scale-[0.98]' : ''
                      } ${
                        isIncorrect
                          ? 'border-red-800/60 bg-red-950/20 hover:border-red-700 hover:bg-red-950/40'
                          : isCorrect
                          ? 'border-[#00ff88]/30 bg-[#00ff88]/5 hover:border-[#00ff88]/60 hover:bg-[#00ff88]/10'
                          : 'border-white/5 bg-white/3 hover:border-white/20 hover:bg-white/5'
                      }`}>
                      <span className="text-sm mt-0.5 shrink-0">{iv.emoji}</span>
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-bold text-white leading-tight flex items-center gap-1">
                          {iv.shortName ?? iv.name}
                          {isCorrect && <span className="text-[#00ff88] text-[10px]">✓</span>}
                          {isIncorrect && <span className="text-red-400 text-[10px]">✗</span>}
                        </div>
                        <div className="text-[9px] text-white/30 truncate">{iv.category}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {rightPanel === 'doses' && (
            <DoseCalculator weight={state.patientInfo.weight} onApply={applyIntervention} />
          )}

          {rightPanel === 'log' && (
            <div className="flex flex-col flex-1 overflow-hidden">
              <div className="flex-1 overflow-y-auto p-3 space-y-1.5">
                {state.events.length === 0 && (
                  <div className="text-white/20 text-xs text-center py-6">Sin eventos registrados</div>
                )}
                {state.events.map(ev => (
                  <div key={ev.id} className="flex gap-2 items-start">
                    <span className="text-[10px] text-white/25 whitespace-nowrap shrink-0 font-mono mt-0.5">
                      {state.startTime ? formatTime(ev.timestamp - state.startTime) : '--:--:--'}
                    </span>
                    <span className={`text-[11px] leading-tight ${
                      ev.type === 'condition' ? 'text-yellow-300' :
                      ev.type === 'state'     ? 'text-blue-300' :
                      ev.isCorrect === false  ? 'text-red-300' :
                      ev.isCorrect === true   ? 'text-[#00ff88]' :
                      'text-white/70'
                    }`}>
                      {ev.description}
                    </span>
                  </div>
                ))}
              </div>
              {/* Free-text note entry */}
              <div className="p-2 border-t border-[#1a2a1a] flex gap-1.5 shrink-0">
                <input
                  type="text"
                  value={noteText}
                  onChange={e => setNoteText(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === 'Enter' && noteText.trim()) {
                      addIntervention(`📝 ${noteText.trim()}`);
                      setNoteText('');
                    }
                  }}
                  placeholder="Añadir nota al registro..."
                  className="flex-1 bg-[#060b14] border border-[#1a2a1a] rounded px-2 py-1 text-xs text-white placeholder-white/20 focus:outline-none focus:border-[#00ff88]/50"
                />
                <button
                  onClick={() => {
                    if (noteText.trim()) {
                      addIntervention(`📝 ${noteText.trim()}`);
                      setNoteText('');
                    }
                  }}
                  className="px-2.5 py-1 rounded bg-[#00ff88]/10 border border-[#00ff88]/30 text-[#00ff88] text-xs font-bold hover:bg-[#00ff88]/20 transition-all">
                  +
                </button>
              </div>
            </div>
          )}
        </aside>
      </div>

      {/* Debrief modal */}
      {showDebrief && debriefSnapshot && (
        <DebriefModal
          patientInfo={state.patientInfo}
          conditionId={debriefSnapshot.conditionId}
          roleId={state.roleId}
          duration={debriefSnapshot.duration}
          events={debriefSnapshot.events}
          finalState={debriefSnapshot.finalState}
          onClose={() => setShowDebrief(false)}
        />
      )}
    </div>
  );
}
