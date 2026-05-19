import { useMemo } from 'react';
import type { SimulatorEvent, PatientInfo, PatientStateKey, RoleId } from '@/types/clinical';
import { getConditionById } from '@/data/conditions';
import { interventions } from '@/data/interventions';

interface Props {
  patientInfo: PatientInfo;
  conditionId: string | null;
  roleId: RoleId;
  duration: number;            // milliseconds
  events: SimulatorEvent[];
  finalState: PatientStateKey;
  onClose: () => void;
}

function formatTime(ms: number): string {
  const s = Math.floor(ms / 1000);
  const m = Math.floor(s / 60);
  const h = Math.floor(m / 60);
  return `${String(h).padStart(2,'0')}:${String(m % 60).padStart(2,'0')}:${String(s % 60).padStart(2,'0')}`;
}

function formatTs(ms: number): string {
  const s = Math.floor(ms / 1000);
  const m = Math.floor(s / 60);
  return `${String(m).padStart(2,'0')}:${String(s % 60).padStart(2,'0')}`;
}

function generatePrintHtml(data: {
  patientInfo: PatientInfo;
  conditionId: string | null;
  roleId: RoleId;
  duration: number;
  events: SimulatorEvent[];
  finalState: PatientStateKey;
  score: number;
  scoreLabel: string;
  scoreColor: string;
  correct: number;
  incorrect: number;
  neutral: number;
  outcome: { label: string; color: string; emoji: string };
  criticalDone: string[];
  criticalMissed: string[];
  condition: ReturnType<typeof getConditionById> | null;
}): string {
  const { patientInfo, conditionId, roleId, duration, events, score, scoreLabel,
    correct, incorrect, neutral, outcome, criticalDone, criticalMissed, condition } = data;

  const dateStr = new Date().toLocaleString('es-ES', { dateStyle: 'full', timeStyle: 'short' });

  const eventsHtml = events.map(ev => {
    const color = ev.type === 'condition' ? '#d4a017' : ev.isCorrect === false ? '#ff4444' : ev.isCorrect === true ? '#00cc66' : ev.type === 'complication' ? '#ff8c00' : '#888';
    return `<tr><td style="color:#888;width:60px">${ev.timestamp > 0 ? formatTs(ev.timestamp) : '--:--'}</td><td style="color:${color}">${ev.description}</td></tr>`;
  }).join('');

  const critDoneHtml = criticalDone.map(a => `<li style="color:#00cc66">✓ ${a}</li>`).join('');
  const critMissedHtml = criticalMissed.map(a => `<li style="color:#ff4444">✗ ${a}</li>`).join('');
  const protocolHtml = condition?.protocol?.map((s, i) => `<li>${i+1}. ${s}</li>`).join('') ?? '';

  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8"/>
  <title>Informe de Caso — ${condition?.name ?? 'Sesión libre'}</title>
  <style>
    body { font-family: 'Courier New', monospace; background: #fff; color: #111; padding: 32px; max-width: 760px; margin: 0 auto; }
    h1 { font-size: 22px; margin-bottom: 4px; }
    h2 { font-size: 14px; font-weight: bold; border-bottom: 1px solid #ccc; padding-bottom: 4px; margin-top: 24px; text-transform: uppercase; letter-spacing: 0.1em; }
    .badge { display: inline-block; padding: 2px 10px; border-radius: 20px; font-weight: bold; }
    .grid3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 12px; margin: 12px 0; }
    .box { border: 1px solid #ccc; padding: 12px; text-align: center; border-radius: 6px; }
    .score { font-size: 48px; font-weight: bold; }
    table { width: 100%; border-collapse: collapse; font-size: 12px; }
    td { padding: 3px 6px; vertical-align: top; border-bottom: 1px solid #eee; }
    ul { margin: 6px 0; padding-left: 20px; font-size: 13px; }
    .meta { font-size: 12px; color: #666; margin-bottom: 20px; }
    @media print { body { padding: 0; } }
  </style>
</head>
<body>
  <h1>📋 Informe de Debriefing Clínico</h1>
  <div class="meta">
    ${dateStr} &nbsp;·&nbsp; Rol: ${roleId.toUpperCase()} &nbsp;·&nbsp;
    Duración: ${formatTime(duration)}
    ${conditionId ? `&nbsp;·&nbsp; Caso: ${condition?.name ?? conditionId}` : ''}
  </div>

  <h2>Paciente</h2>
  <p>${patientInfo.name} &nbsp;·&nbsp; ${patientInfo.age > 0 ? patientInfo.age + ' años' : ''} &nbsp;·&nbsp; ${patientInfo.gender === 'M' ? 'Hombre' : 'Mujer'} &nbsp;·&nbsp; ${patientInfo.weight > 0 ? patientInfo.weight + ' kg' : ''}</p>

  <h2>Resultado</h2>
  <div class="grid3">
    <div class="box">
      <div style="font-size:11px;color:#666;margin-bottom:4px">Puntuación</div>
      <div class="score">${score}</div>
      <div style="font-weight:bold">${scoreLabel}</div>
    </div>
    <div class="box">
      <div style="font-size:11px;color:#666;margin-bottom:4px">Estado final</div>
      <div style="font-size:28px">${outcome.emoji}</div>
      <div style="font-weight:bold">${outcome.label}</div>
    </div>
    <div class="box" style="text-align:left">
      <div style="font-size:11px;color:#666;margin-bottom:8px">Estadísticas</div>
      <div>✓ Correctas: <strong style="color:#00aa44">${correct}</strong></div>
      <div>✗ Incorrectas: <strong style="color:#cc2200">${incorrect}</strong></div>
      ${neutral > 0 ? `<div>— Neutras: ${neutral}</div>` : ''}
    </div>
  </div>

  ${(criticalDone.length + criticalMissed.length > 0) ? `
  <h2>Acciones críticas</h2>
  <ul>${critDoneHtml}${critMissedHtml}</ul>
  ` : ''}

  ${protocolHtml ? `
  <h2>Protocolo de referencia</h2>
  <ul>${protocolHtml}</ul>
  ` : ''}

  <h2>Cronología de eventos</h2>
  <table>${eventsHtml}</table>
</body>
</html>`;
}

const outcomeConfig: Record<PatientStateKey, { label: string; color: string; emoji: string }> = {
  improving:    { label: 'MEJORANDO',    color: '#00bfff', emoji: '📈' },
  stable:       { label: 'ESTABLE',      color: '#00ff88', emoji: '✅' },
  deteriorating:{ label: 'DETERIORANDO', color: '#ffd700', emoji: '📉' },
  critical:     { label: 'CRÍTICO',      color: '#ff3333', emoji: '🚨' },
};

export default function DebriefModal({
  patientInfo, conditionId, roleId, duration, events, finalState, onClose,
}: Props) {
  const condition = conditionId ? getConditionById(conditionId) : null;

  const { score, correct, incorrect, neutral } = useMemo(() => {
    const interventionEvents = events.filter(e => e.type === 'intervention' && e.interventionId);
    const c = interventionEvents.filter(e => e.isCorrect === true).length;
    const w = interventionEvents.filter(e => e.isCorrect === false).length;
    const n = interventionEvents.filter(e => e.isCorrect === undefined || e.isCorrect === null).length;
    const total = c + w;
    const raw = total === 0 ? 50 : Math.round(((c - w * 0.5) / Math.max(total, 1)) * 100);
    const s = Math.max(0, Math.min(100, raw));
    return { score: s, correct: c, incorrect: w, neutral: n };
  }, [events]);

  const scoreColor = score >= 80 ? '#00ff88' : score >= 50 ? '#ffd700' : '#ff3333';
  const scoreLabel = score >= 80 ? 'EXCELENTE' : score >= 60 ? 'BUENO' : score >= 40 ? 'MEJORABLE' : 'INSUFICIENTE';

  const outcome = outcomeConfig[finalState];

  // Protocol adherence — show critical actions that were/weren't done
  const criticalMissed: string[] = [];
  const criticalDone: string[] = [];
  if (condition?.criticalActions) {
    for (const action of condition.criticalActions) {
      const ivId = interventions.find(i => i.name.toLowerCase().includes(action.toLowerCase()))?.id;
      const done = events.some(e => e.interventionId === ivId);
      (done ? criticalDone : criticalMissed).push(action);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        className="bg-[#060b14] border border-[#1a2a1a] rounded-2xl shadow-2xl overflow-hidden flex flex-col"
        style={{ width: 760, maxHeight: '90vh', fontFamily: '"JetBrains Mono", monospace' }}
      >
        {/* Header */}
        <div className="bg-[#0a0e1a] border-b border-[#1a2a1a] px-6 py-4 flex items-center justify-between">
          <div>
            <div className="text-[10px] tracking-[0.35em] text-[#00ff88]/70 uppercase mb-1">Debriefing de caso</div>
            <div className="text-white font-bold text-lg leading-tight">
              {condition ? `${condition.emoji} ${condition.name}` : 'Sesión libre'}
            </div>
            <div className="text-white/30 text-xs mt-0.5">
              {patientInfo.name} · {patientInfo.age > 0 ? `${patientInfo.age}a · ` : ''}{patientInfo.gender}
              {patientInfo.weight > 0 ? ` · ${patientInfo.weight}kg` : ''}
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full bg-white/5 hover:bg-white/10 text-white/40 hover:text-white transition-all text-lg"
          >
            ×
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-5">

          {/* Score + Outcome row */}
          <div className="grid grid-cols-3 gap-3">
            {/* Score */}
            <div className="col-span-1 bg-[#0a0e1a] border border-[#1a2a1a] rounded-xl p-4 flex flex-col items-center">
              <div className="text-[9px] tracking-[0.3em] text-white/30 uppercase mb-2">Puntuación</div>
              <div className="font-mono font-bold text-5xl leading-none" style={{ color: scoreColor, textShadow: `0 0 20px ${scoreColor}55` }}>
                {score}
              </div>
              <div className="text-[10px] font-bold mt-1" style={{ color: scoreColor }}>{scoreLabel}</div>
            </div>

            {/* Outcome */}
            <div className="bg-[#0a0e1a] border border-[#1a2a1a] rounded-xl p-4 flex flex-col items-center justify-center">
              <div className="text-[9px] tracking-[0.3em] text-white/30 uppercase mb-2">Estado final</div>
              <div className="text-3xl mb-1">{outcome.emoji}</div>
              <div className="text-sm font-bold" style={{ color: outcome.color }}>{outcome.label}</div>
            </div>

            {/* Duration + stats */}
            <div className="bg-[#0a0e1a] border border-[#1a2a1a] rounded-xl p-4 space-y-2">
              <div className="text-[9px] tracking-[0.3em] text-white/30 uppercase mb-2">Estadísticas</div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-white/40">Duración</span>
                <span className="font-mono text-white/80">{formatTime(duration)}</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#00ff88]/70">✓ Correctas</span>
                <span className="font-mono text-[#00ff88]">{correct}</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-red-400/70">✗ Incorrectas</span>
                <span className="font-mono text-red-400">{incorrect}</span>
              </div>
              {neutral > 0 && (
                <div className="flex items-center justify-between text-xs">
                  <span className="text-white/30">— Neutras</span>
                  <span className="font-mono text-white/40">{neutral}</span>
                </div>
              )}
            </div>
          </div>

          {/* Critical actions */}
          {condition?.criticalActions && condition.criticalActions.length > 0 && (
            <div>
              <div className="text-[10px] tracking-[0.25em] text-[#00ff88]/70 uppercase mb-2">Acciones críticas</div>
              <div className="space-y-1">
                {condition.criticalActions.map(action => {
                  const done = criticalDone.includes(action);
                  return (
                    <div key={action}
                      className={`flex items-center gap-2.5 px-3 py-2 rounded-lg border text-xs ${
                        done
                          ? 'border-[#00ff88]/20 bg-[#00ff88]/5 text-[#00ff88]'
                          : 'border-red-800/40 bg-red-950/20 text-red-400'
                      }`}>
                      <span className="shrink-0">{done ? '✓' : '✗'}</span>
                      <span>{action}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ── Narrative clinical feedback ─────────────────────────────────── */}
          {(() => {
            const interventionEvts = events.filter(e => e.type === 'intervention' && e.interventionId);
            const firstCorrect = interventionEvts.find(e => e.isCorrect === true);
            const firstIncorrect = interventionEvts.find(e => e.isCorrect === false);
            const totalIv = interventionEvts.length;
            if (totalIv === 0) return null;

            const lines: string[] = [];

            // Opening sentence
            if (score >= 80) {
              lines.push(`Manejo excelente. Se realizaron ${correct} de ${totalIv} intervenciones correctamente.`);
            } else if (score >= 60) {
              lines.push(`Buen manejo general. ${correct} intervenciones correctas sobre ${totalIv} totales.`);
            } else if (score >= 40) {
              lines.push(`Manejo mejorable. Solo ${correct} de ${totalIv} intervenciones fueron apropiadas.`);
            } else {
              lines.push(`Manejo insuficiente. Se necesita revisar el protocolo: solo ${correct} de ${totalIv} intervenciones fueron correctas.`);
            }

            // Timing of first correct action
            if (firstCorrect && firstCorrect.timestamp > 0) {
              const iv = interventions.find(i => i.id === firstCorrect.interventionId);
              lines.push(`Primera acción correcta (${iv?.shortName ?? iv?.name ?? firstCorrect.interventionId}) a los ${formatTs(firstCorrect.timestamp)} desde el inicio.`);
            }

            // First incorrect action
            if (firstIncorrect) {
              const iv = interventions.find(i => i.id === firstIncorrect.interventionId);
              lines.push(`Primer error: ${iv?.shortName ?? iv?.name ?? firstIncorrect.interventionId} — contraindicado en este caso.`);
            }

            // Missed critical actions
            if (criticalMissed.length > 0) {
              lines.push(`Acciones críticas no realizadas: ${criticalMissed.join(', ')}.`);
            }

            // Outcome remark
            if (finalState === 'stable' || finalState === 'improving') {
              lines.push('El paciente evolucionó favorablemente al final de la simulación.');
            } else if (finalState === 'critical' || finalState === 'deteriorating') {
              lines.push('El paciente permanecía en situación grave al finalizar la simulación.');
            }

            return (
              <div className="bg-[#0a0e1a] border border-[#1a2a1a] rounded-xl p-4">
                <div className="text-[10px] tracking-[0.25em] text-[#00ff88]/70 uppercase mb-2">Análisis del caso</div>
                <div className="space-y-1.5">
                  {lines.map((line, i) => (
                    <p key={i} className="text-xs text-white/60 leading-relaxed">{line}</p>
                  ))}
                </div>
              </div>
            );
          })()}

          {/* ── Per-intervention detailed review ───────────────────────────── */}
          {events.filter(e => e.type === 'intervention' && e.interventionId && e.isCorrect !== undefined).length > 0 && (
            <div>
              <div className="text-[10px] tracking-[0.25em] text-[#00ff88]/70 uppercase mb-2">Revisión de intervenciones</div>
              <div className="space-y-2">
                {events
                  .filter(e => e.type === 'intervention' && e.interventionId && e.isCorrect !== undefined)
                  .map(ev => {
                    const iv = interventions.find(i => i.id === ev.interventionId);
                    const correct = ev.isCorrect === true;
                    const incorrect = ev.isCorrect === false;
                    return (
                      <div key={ev.id}
                        className={`rounded-xl border p-3 ${
                          correct
                            ? 'border-[#00ff88]/20 bg-[#00ff88]/5'
                            : incorrect
                            ? 'border-red-800/40 bg-red-950/15'
                            : 'border-white/5 bg-white/[0.02]'
                        }`}>
                        <div className="flex items-start gap-2.5">
                          {/* Time badge */}
                          <span className="font-mono text-[10px] text-white/25 shrink-0 mt-0.5 w-9 text-right">
                            {ev.timestamp > 0 ? formatTs(ev.timestamp) : '--:--'}
                          </span>
                          {/* Emoji */}
                          <span className="text-base shrink-0">{iv?.emoji ?? '💊'}</span>
                          <div className="flex-1 min-w-0">
                            {/* Name + verdict */}
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className={`text-xs font-bold ${correct ? 'text-[#00ff88]' : incorrect ? 'text-red-300' : 'text-white/60'}`}>
                                {correct ? '✓' : incorrect ? '✗' : '·'} {iv?.name ?? ev.interventionId}
                              </span>
                            </div>
                            {/* Effect description */}
                            {ev.description && (
                              <p className="text-[11px] text-white/50 mt-0.5 leading-relaxed">{ev.description}</p>
                            )}
                            {/* Why incorrect: list conditions this is wrong for */}
                            {incorrect && conditionId && iv?.incorrectFor?.includes(conditionId) && (
                              <p className="text-[11px] text-red-400/70 mt-1 leading-relaxed">
                                ⚠ Contraindicado en este caso. Puede empeorar el cuadro clínico o causar efectos adversos.
                              </p>
                            )}
                            {/* Why correct: category context */}
                            {correct && iv?.category && (
                              <p className="text-[10px] text-white/25 mt-0.5">{iv.category}</p>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })
                }
              </div>
            </div>
          )}

          {/* Protocol */}
          {condition?.protocol && condition.protocol.length > 0 && (
            <div>
              <div className="text-[10px] tracking-[0.25em] text-[#00ff88]/70 uppercase mb-2">Protocolo de referencia</div>
              <div className="bg-[#0a0e1a] border border-[#1a2a1a] rounded-xl p-4 space-y-1">
                {condition.protocol.map((step, i) => (
                  <div key={i} className="flex items-start gap-2 text-xs text-white/60">
                    <span className="text-[#00ff88]/50 shrink-0 w-4 text-right">{i + 1}.</span>
                    <span>{step}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Timeline */}
          <div>
            <div className="text-[10px] tracking-[0.25em] text-[#00ff88]/70 uppercase mb-2">Cronología completa</div>
            <div className="bg-[#0a0e1a] border border-[#1a2a1a] rounded-xl overflow-hidden">
              <div className="max-h-48 overflow-y-auto">
                {events.length === 0 && (
                  <div className="text-white/20 text-xs text-center py-4">Sin eventos</div>
                )}
                {events.map((ev, i) => (
                  <div key={ev.id}
                    className={`flex gap-3 items-start px-4 py-2 text-xs ${
                      i % 2 === 0 ? 'bg-white/[0.02]' : ''
                    } border-b border-white/5 last:border-0`}>
                    <span className="font-mono text-white/25 shrink-0 w-10 text-right">
                      {ev.timestamp > 0 ? formatTs(ev.timestamp) : '--:--'}
                    </span>
                    <span className={
                      ev.type === 'condition'      ? 'text-yellow-300' :
                      ev.type === 'state'          ? 'text-blue-300' :
                      ev.isCorrect === false       ? 'text-red-300' :
                      ev.isCorrect === true        ? 'text-[#00ff88]' :
                      ev.type === 'complication'   ? 'text-orange-300' :
                      'text-white/50'
                    }>
                      {ev.description}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-[#0a0e1a] border-t border-[#1a2a1a] px-6 py-3 flex items-center justify-between gap-3">
          <div className="text-[10px] text-white/20 tracking-widest uppercase">
            Rol: {roleId.toUpperCase()}
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                const html = generatePrintHtml({
                  patientInfo, conditionId, roleId, duration, events, finalState,
                  score, scoreLabel, scoreColor, correct, incorrect, neutral,
                  outcome, criticalDone, criticalMissed, condition,
                });
                const w = window.open('', '_blank', 'width=820,height=900');
                if (!w) return;
                w.document.write(html);
                w.document.close();
                w.focus();
                setTimeout(() => w.print(), 400);
              }}
              className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-white/60 font-bold text-sm hover:bg-white/10 hover:text-white transition-all"
            >
              📄 Exportar PDF
            </button>
            <button
              onClick={onClose}
              className="px-6 py-2 rounded-xl bg-[#00ff88] text-black font-bold text-sm tracking-wide hover:bg-[#00e577] transition-all"
            >
              Cerrar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
