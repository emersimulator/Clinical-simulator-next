'use client';

import { useState, useEffect, useRef } from 'react';
import type { SimulatorState, PatientVitals, LeadView } from '@/types/clinical';
import { defaultPatientVitals } from '@/data/conditions';
import { useBroadcast } from '@/hooks/useBroadcast';
import { useMonitorSound } from '@/hooks/useMonitorSound';
import { useSpeechAlerts } from '@/hooks/useSpeechAlerts';
import MultiLeadECG from '@/components/MultiLeadECG';
import SpO2Waveform from '@/components/SpO2Waveform';
import CapnographyWaveform from '@/components/CapnographyWaveform';

interface VitalRange {
  low: number;
  high: number;
  critLow?: number;
  critHigh?: number;
}

const vitalRanges: Partial<Record<keyof PatientVitals, VitalRange>> = {
  hr:          { critLow: 30, low: 50, high: 100, critHigh: 150 },
  bpSystolic:  { critLow: 60, low: 90, high: 140, critHigh: 180 },
  bpDiastolic: { critLow: 40, low: 60, high: 90,  critHigh: 110 },
  spo2:        { critLow: 80, low: 94, high: 100 },
  rr:          { critLow: 6,  low: 12, high: 20,  critHigh: 30 },
  temp:        { critLow: 35, low: 36, high: 38,  critHigh: 40 },
  gcs:         { critLow: 7,  low: 9,  high: 15 },
  etco2:       { critLow: 20, low: 35, high: 45,  critHigh: 55 },
  glucose:     { critLow: 50, low: 70, high: 140, critHigh: 200 },
};

type VitalStatus = 'normal' | 'warning' | 'critical';

function getVitalStatus(key: keyof PatientVitals, value: number | string): VitalStatus {
  if (typeof value !== 'number') return 'normal';
  const range = vitalRanges[key];
  if (!range) return 'normal';
  if (
    (range.critLow !== undefined && value <= range.critLow) ||
    (range.critHigh !== undefined && value >= range.critHigh)
  ) return 'critical';
  if (value < range.low || (range.high !== undefined && value > range.high)) return 'warning';
  return 'normal';
}

const statusColors: Record<VitalStatus, string> = {
  normal:   '#00ff88',
  warning:  '#ffd700',
  critical: '#ff3333',
};

const rhythmLabels: Record<string, string> = {
  normal:      'RITMO SINUSAL',
  tachycardia: 'TAQUICARDIA SINUSAL',
  bradycardia: 'BRADICARDIA SINUSAL',
  vf:          '⚡ FV',
  pea:         '⚠ AESP',
  asystole:    '⚠ ASISTOLIA',
  afib:        'FA',
  flutter:     'FLUTTER AURICULAR',
  stemi_ant:   '⚡ STEMI ANTERIOR',
  stemi_inf:   '⚡ STEMI INFERIOR',
  stemi_lat:   '⚡ STEMI LATERAL',
  svt:         'TSV',
  vt:          '⚡ TV CON PULSO',
  torsades:    '⚡ TORSADES',
  lbbb:        'BRI',
  rbbb:        'BRD',
  block3rd:    'BAV III',
  idio:        'RITMO IDIOVENTRICULAR',
  nsr_paced:   'RITMO MARCAPASOS',
  wpw:         'WPW',
};

function formatElapsed(ms: number): string {
  const s = Math.floor(ms / 1000);
  const m = Math.floor(s / 60);
  const h = Math.floor(m / 60);
  return `${String(h).padStart(2,'0')}:${String(m%60).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;
}

const initialState: SimulatorState = {
  patientInfo: { name: '---', age: 0, weight: 0, gender: 'M', allergies: '' },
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

function VitalBox({
  label, value, unit, color, sub, subColor, flash,
}: {
  label: string; value: string | number; unit: string;
  color: string; sub?: string; subColor?: string; flash?: boolean;
}) {
  return (
    <div
      className={`bg-[#060b14] border rounded-xl p-2.5 flex flex-col gap-0.5 transition-all ${flash ? 'animate-pulse' : ''}`}
      style={{ borderColor: color + '55', boxShadow: `inset 0 0 16px ${color}07` }}
    >
      <div className="text-[9px] tracking-[0.2em] uppercase font-bold" style={{ color: color + '88' }}>{label}</div>
      <div className="font-mono font-bold text-[1.7rem] leading-none" style={{ color, textShadow: `0 0 10px ${color}77` }}>
        {value}
        <span className="text-[10px] font-normal ml-1" style={{ color: color + '55' }}>{unit}</span>
      </div>
      {sub && <div className="text-[10px] font-mono" style={{ color: subColor ?? color + '66' }}>{sub}</div>}
    </div>
  );
}

function SmallVital({ label, value, unit, color }: { label: string; value: string | number; unit: string; color: string }) {
  return (
    <div className="bg-[#060b14] border rounded-xl p-2 flex flex-col"
         style={{ borderColor: color + '44' }}>
      <div className="text-[9px] tracking-widest uppercase font-bold" style={{ color: color + '77' }}>{label}</div>
      <div className="font-mono font-bold text-lg leading-none mt-1" style={{ color, textShadow: `0 0 8px ${color}55` }}>
        {value}
      </div>
      <div className="text-[9px] font-mono mt-0.5" style={{ color: color + '44' }}>{unit}</div>
    </div>
  );
}

export default function SimulatorScreen() {
  const [simState, setSimState] = useState<SimulatorState>(initialState);
  const [elapsed, setElapsed] = useState(0);
  const [connected, setConnected] = useState(false);
  const [localLeadView, setLocalLeadView] = useState<LeadView>('rhythm');
  const [speechEnabled, setSpeechEnabled] = useState(false);
  const [clockTime, setClockTime] = useState(() => new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', second: '2-digit' }));

  useEffect(() => {
    const id = setInterval(() => {
      setClockTime(new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const { audioEnabled, muted, toggleMute } = useMonitorSound(
    simState.currentVitals,
    simState.isRunning
  );

  const { supported: speechSupported, announceRhythm, announceAlarm } = useSpeechAlerts(speechEnabled);

  // Announce rhythm changes
  const prevRhythmRef = useRef<string>('');
  useEffect(() => {
    const r = simState.currentVitals.ecgRhythm;
    if (r !== prevRhythmRef.current && simState.isRunning) {
      prevRhythmRef.current = r;
      announceRhythm(r);
    }
  }, [simState.currentVitals.ecgRhythm, simState.isRunning, announceRhythm]);

  // Announce new alarms
  const prevAlarmsRef = useRef<string[]>([]);
  useEffect(() => {
    const newAlarms = simState.alarms.filter(a => !prevAlarmsRef.current.includes(a));
    newAlarms.forEach(a => announceAlarm(a));
    prevAlarmsRef.current = simState.alarms;
  }, [simState.alarms, announceAlarm]);

  const { send } = useBroadcast((msg) => {
    if (msg.type === 'STATE_UPDATE') {
      setSimState(msg.payload);
      setConnected(true);
    } else if (msg.type === 'PONG') {
      setConnected(true);
    }
  });

  useEffect(() => { send({ type: 'PING' }); }, [send]);

  useEffect(() => {
    if (!simState.isRunning || !simState.startTime) return;
    const interval = setInterval(() => setElapsed(Date.now() - simState.startTime!), 500);
    return () => clearInterval(interval);
  }, [simState.isRunning, simState.startTime]);

  // Sync lead view from state (set by control panel) OR local override
  const effectiveLeadView: LeadView = simState.leadView ?? localLeadView;

  const v = simState.currentVitals;
  const map = Math.round((v.bpSystolic + 2 * v.bpDiastolic) / 3);
  const isArrest = ['vf','asystole','pea'].includes(v.ecgRhythm);
  const isCritRhythm = ['vf','asystole','vt','torsades'].includes(v.ecgRhythm);
  const ecgColor = isCritRhythm ? '#ff3333' : v.ecgRhythm.startsWith('stemi') ? '#ffd700' : '#00ff88';
  const spo2Color = getVitalStatus('spo2', v.spo2) === 'critical' ? '#ff3333' : getVitalStatus('spo2', v.spo2) === 'warning' ? '#ffd700' : '#00e5ff';
  const hasCritAlarm = simState.alarms.length > 0 || isArrest;

  return (
    <div className="h-screen w-screen bg-[#030508] flex flex-col select-none overflow-hidden relative"
         style={{ fontFamily: '"JetBrains Mono", monospace' }}>

      {/* CRT scanline overlay */}
      <div
        className="pointer-events-none fixed inset-0 z-50"
        style={{
          backgroundImage: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.04) 0px, rgba(0,0,0,0.04) 1px, transparent 1px, transparent 3px)',
          mixBlendMode: 'multiply',
        }}
      />

      {/* Arrest banner */}
      {isArrest && simState.isRunning && (
        <div className="shrink-0 flex items-center justify-center gap-4 py-2 animate-pulse"
             style={{ background: 'rgba(180,0,0,0.95)', borderBottom: '2px solid #ff0000' }}>
          <span className="text-white font-bold tracking-[0.4em] text-sm">⚡ PCR DETECTADA — INICIAR RCP INMEDIATAMENTE</span>
          <span className="text-white font-bold tracking-[0.3em] text-sm" style={{ color: '#ffdd00' }}>
            {rhythmLabels[v.ecgRhythm] ?? v.ecgRhythm.toUpperCase()}
          </span>
        </div>
      )}

      {/* ── Top bar ─────────────────────────────────────────────── */}
      <header className="bg-[#060b14] border-b border-[#0d1f0d] px-4 py-1.5 flex items-center gap-4 shrink-0">
        {/* Patient */}
        <div className="flex items-center gap-3">
          <span className="text-lg">🏥</span>
          <div>
            <div className="text-white font-bold text-sm tracking-wide leading-tight">{simState.patientInfo.name}</div>
            <div className="text-white/30 text-[10px] leading-tight">
              {simState.patientInfo.age > 0 ? `${simState.patientInfo.age}a` : '--'} ·{' '}
              {simState.patientInfo.gender} ·{' '}
              {simState.patientInfo.weight > 0 ? `${simState.patientInfo.weight}kg` : '--'} ·{' '}
              Alergias: {simState.patientInfo.allergies || 'NKDA'}
            </div>
          </div>
        </div>

        {/* Patient state badge intentionally hidden from monitor view */}

        {/* CPR indicator */}
        {simState.cprActive && (
          <div className="px-3 py-0.5 rounded-full bg-red-950 border border-red-600 text-red-400 text-[10px] font-bold animate-pulse tracking-widest">
            🫀 RCP ACTIVA
          </div>
        )}

        <div className="flex-1" />

        {/* Lead view toggle */}
        <div className="flex items-center gap-1">
          {(['rhythm','four','twelve'] as const).map(v => (
            <button key={v}
              onClick={() => setLocalLeadView(v)}
              className={`px-2.5 py-1 rounded text-[10px] font-bold tracking-widest transition-all ${
                effectiveLeadView === v
                  ? 'bg-[#00ff88] text-black'
                  : 'bg-white/5 text-white/30 hover:bg-white/10 hover:text-white/60'
              }`}>
              {v === 'rhythm' ? 'RITMO' : v === 'four' ? '4D' : '12D'}
            </button>
          ))}
        </div>

        {/* Timer */}
        <div className="text-center">
          <div className="text-[9px] text-white/20 tracking-[0.2em]">TIEMPO</div>
          <div className="text-yellow-400 font-mono text-base font-bold tracking-widest">
            {simState.startTime ? formatElapsed(elapsed) : '--:--:--'}
          </div>
        </div>

        {/* Current clock */}
        <div className="text-center border-l border-white/10 pl-4">
          <div className="text-[9px] text-white/20 tracking-[0.2em]">HORA</div>
          <div className="text-white/60 font-mono text-base font-bold tracking-widest">{clockTime}</div>
        </div>

        {/* Alarm indicator */}
        {hasCritAlarm && (
          <div className="flex items-center gap-1.5 bg-red-950/80 border border-red-700 rounded px-2 py-1 animate-pulse">
            <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
            <span className="text-red-400 font-bold text-[10px] tracking-widest">ALARMA</span>
          </div>
        )}

        {/* Sound toggle */}
        <button onClick={toggleMute}
          className={`px-2.5 py-1 rounded border text-[10px] font-bold transition-all ${
            !audioEnabled ? 'border-white/10 text-white/20 hover:border-[#00ff88]/50 hover:text-[#00ff88]' :
            muted ? 'border-white/10 text-white/30' :
            'border-[#00ff88]/50 text-[#00ff88] bg-[#00ff88]/5'
          }`}>
          {!audioEnabled ? '🔇 SONIDO' : muted ? '🔇 MUDO' : '🔊 ON'}
        </button>

        {/* Speech toggle */}
        {speechSupported && (
          <button
            onClick={() => setSpeechEnabled(e => !e)}
            className={`px-2.5 py-1 rounded border text-[10px] font-bold transition-all ${
              speechEnabled
                ? 'border-blue-500/50 text-blue-400 bg-blue-950/30'
                : 'border-white/10 text-white/20 hover:border-blue-500/40 hover:text-blue-400'
            }`}
          >
            🗣 VOZ
          </button>
        )}

        {/* Connection */}
        <div className={`flex items-center gap-1 text-[10px] ${connected ? 'text-[#00ff88]' : 'text-white/20'}`}>
          <span className={`w-1.5 h-1.5 rounded-full ${connected ? 'bg-[#00ff88] animate-pulse' : 'bg-white/20'}`} />
          {connected ? 'LINK' : 'WAIT'}
        </div>
      </header>

      {/* ── Main area ───────────────────────────────────────────── */}
      <div className="flex flex-1 overflow-hidden gap-2 p-2">

        {/* Left: ECG + SpO2 waveforms */}
        <div className="flex flex-col gap-2 flex-1 min-w-0">

          {/* ECG panel — 60% of vertical space */}
          <div className="flex-[6] min-h-0 bg-[#060b14] rounded-xl border overflow-hidden flex flex-col"
               style={{ borderColor: ecgColor + '44', boxShadow: `0 0 24px ${ecgColor}11` }}>
            <div className="flex items-center justify-between px-4 pt-2 pb-1 shrink-0">
              <div className="text-[10px] tracking-[0.25em] uppercase font-bold" style={{ color: ecgColor + '88' }}>
                ECG — {effectiveLeadView === 'rhythm' ? 'DII' : effectiveLeadView === 'four' ? '4 DERIVACIONES' : '12 DERIVACIONES'}
              </div>
              <div className="text-sm font-bold tracking-widest" style={{ color: ecgColor, textShadow: `0 0 10px ${ecgColor}` }}>
                {rhythmLabels[v.ecgRhythm] ?? v.ecgRhythm.toUpperCase()}
              </div>
              <div className="text-[10px] font-bold" style={{ color: ecgColor + '88' }}>
                {v.hr > 0 ? `${v.hr} lpm` : '---'}
              </div>
            </div>
            <div className="flex-1 overflow-hidden">
              <MultiLeadECG
                rhythm={v.ecgRhythm}
                hr={v.hr}
                leadView={effectiveLeadView}
                color={ecgColor}
              />
            </div>
          </div>

          {/* Capnography — 20% of vertical space */}
          <div className="flex-[2] min-h-0 bg-[#060b14] rounded-xl border overflow-hidden flex flex-col"
               style={{ borderColor: '#ff8c0044' }}>
            <div className="flex items-center justify-between px-4 pt-1 shrink-0">
              <div className="text-[10px] tracking-[0.2em] font-bold" style={{ color: '#ff8c0088' }}>CAPNOGRAFÍA</div>
              <div className="text-lg font-bold font-mono" style={{ color: '#ff8c00' }}>
                {v.etco2}<span className="text-xs ml-1" style={{ color: '#ff8c0066' }}>mmHg</span>
              </div>
            </div>
            <div className="flex-1 overflow-hidden">
              <CapnographyWaveform etco2={v.etco2} rr={v.rr} />
            </div>
          </div>

          {/* SpO2 pleth — 20% of vertical space */}
          <div className="flex-[2] min-h-0 bg-[#060b14] rounded-xl border overflow-hidden flex flex-col"
               style={{ borderColor: spo2Color + '44' }}>
            <div className="flex items-center justify-between px-4 pt-1 shrink-0">
              <div className="text-[10px] tracking-[0.2em] font-bold" style={{ color: spo2Color + '88' }}>SpO2 PLETH</div>
              <div className="text-lg font-bold font-mono" style={{ color: spo2Color }}>
                {v.spo2}<span className="text-xs ml-1" style={{ color: spo2Color + '66' }}>%</span>
              </div>
            </div>
            <div className="flex-1 overflow-hidden">
              <SpO2Waveform spo2={v.spo2} hr={v.hr} />
            </div>
          </div>
        </div>

        {/* Right: Vital signs column */}
        <div className="w-[13.5rem] flex flex-col gap-1.5 shrink-0">

          {/* FC — large */}
          <VitalBox
            label="FC"
            value={v.hr === 0 ? '---' : v.hr}
            unit="lpm"
            color={statusColors[getVitalStatus('hr', v.hr)]}
            flash={getVitalStatus('hr', v.hr) === 'critical'}
          />

          {/* BP */}
          <VitalBox
            label="TA"
            value={v.bpSystolic === 0 ? '--/--' : `${v.bpSystolic}/${v.bpDiastolic}`}
            unit="mmHg"
            color={statusColors[getVitalStatus('bpSystolic', v.bpSystolic)]}
            sub={v.bpSystolic > 0 ? `MAP ${map} mmHg${map < 65 ? ' ⚠' : ''}` : ''}
            subColor={v.bpSystolic > 0 ? (map < 65 ? '#ff3333' : map < 70 ? '#ffd700' : undefined) : undefined}
            flash={getVitalStatus('bpSystolic', v.bpSystolic) === 'critical'}
          />

          {/* SpO2 */}
          <VitalBox
            label="SpO2"
            value={v.spo2}
            unit="%"
            color={spo2Color}
            flash={getVitalStatus('spo2', v.spo2) === 'critical'}
          />

          {/* RR */}
          <VitalBox
            label="FR"
            value={v.rr === 0 ? '--' : v.rr}
            unit="rpm"
            color={statusColors[getVitalStatus('rr', v.rr)]}
            flash={getVitalStatus('rr', v.rr) === 'critical'}
          />

          {/* EtCO2 */}
          <VitalBox
            label="EtCO2"
            value={v.etco2 === 0 ? '--' : v.etco2}
            unit="mmHg"
            color={statusColors[getVitalStatus('etco2', v.etco2)]}
          />

          {/* GCS + Temp + Glucose — smaller boxes */}
          <div className="grid grid-cols-3 gap-1.5">
            <SmallVital label="GCS" value={v.gcs} unit="/15" color={statusColors[getVitalStatus('gcs', v.gcs)]} />
            <SmallVital label="Tª" value={v.temp.toFixed(1)} unit="°C" color={statusColors[getVitalStatus('temp', v.temp)]} />
            <SmallVital label="Glu" value={v.glucose} unit="mg/dL" color={statusColors[getVitalStatus('glucose', v.glucose)]} />
          </div>

          {/* Alarms + recent events */}
          <div className="bg-[#060b14] border border-[#0d1f0d] rounded-xl p-2.5 overflow-y-auto" style={{ maxHeight: 120 }}>
            <div className="text-[9px] tracking-[0.2em] uppercase font-bold text-white/20 mb-1.5">ALARMAS</div>
            {simState.alarms.length === 0 && (
              <div className="text-white/10 text-[10px]">Sin alarmas</div>
            )}
            {simState.alarms.map((alarm, i) => (
              <div key={i} className="flex items-center gap-1.5 text-[10px] text-red-400 font-bold leading-tight mb-1">
                <span className="w-1 h-1 rounded-full bg-red-500 animate-pulse shrink-0" />
                {alarm}
              </div>
            ))}
            {simState.events.slice(0,5).map(ev => (
              <div key={ev.id} className={`text-[10px] leading-tight mb-0.5 ${
                ev.type === 'intervention'
                  ? ev.isCorrect === false ? 'text-red-300' : ev.isCorrect === true ? 'text-[#00ff88]' : 'text-white/40'
                  : ev.type === 'condition' ? 'text-yellow-300'
                  : 'text-white/30'
              }`}>
                {ev.description}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Bottom bar ──────────────────────────────────────────── */}
      <footer className="bg-[#060b14] border-t border-[#0d1f0d] px-4 py-1 flex items-center justify-between shrink-0">
        <span className="text-white/15 text-[10px] tracking-widest">SIMULADOR CLÍNICO — USO EXCLUSIVO FORMACIÓN</span>
        <span className="text-white/20 text-[10px] font-mono tracking-widest">
          {new Date().toLocaleTimeString('es-ES')}
        </span>
      </footer>
    </div>
  );
}
