import type { Intervention, RoleId } from '@/types/clinical';

const ALL: RoleId[] = ['tes', 'mfr', 'enfermero', 'medico', 'usva', 'pediatria'];
const ADV: RoleId[] = ['enfermero', 'medico', 'usva', 'pediatria'];
const MED: RoleId[] = ['medico', 'usva', 'pediatria'];
// const USVA_MED: RoleId[] = ['medico', 'usva']; // reserved for future use

export const interventions: Intervention[] = [

  // ══ VÍA AÉREA ══════════════════════════════════════════════════════════
  {
    id: 'o2_high_flow', name: 'O2 Alto Flujo (15 L/min) — Mascarilla reservorio', shortName: 'O2 Alto Flujo',
    category: 'Vía Aérea', emoji: '💨', roles: ALL,
    correctFor: ['anaphylaxis', 'respiratory_distress', 'tension_pneumothorax', 'cardiac_arrest_vf', 'cardiac_arrest_pea',
                 'cardiac_arrest_asystole', 'eap', 'trauma', 'opioid_toxicity', 'tep', 'hypothermia', 'co_toxicity',
                 'ped_cardiac_arrest', 'ped_bronchiolitis', 'ped_croup', 'hs_bleed', 'eclampsia',
                 'bradycardia_symptomatic', 'stemi_inferior', 'sepsis'],  // O2 correcto en desaturación
    effects: [
      { vitalDeltas: { spo2: 7, rr: -3 }, message: '✅ O2 alto flujo iniciado. SpO2 mejorando.' },
      { conditionId: 'epoc_exacerbation', vitalDeltas: { spo2: 3 }, message: '⚠ En EPOC: usar O2 controlado (Venturi). Riesgo retención CO2.' },
      { conditionId: 'co_toxicity', vitalDeltas: { gcs: 1, rr: 2 }, newState: 'improving', message: '✅ O2 100%: reduce semivida COHb 5h → 1h.' },
    ],
  },
  {
    id: 'o2_venturi', name: 'O2 Venturi 28-35% (Controlado)', shortName: 'O2 Venturi',
    category: 'Vía Aérea', emoji: '🎭', roles: ADV,
    correctFor: ['epoc_exacerbation'],
    incorrectFor: ['cardiac_arrest_vf', 'cardiac_arrest_pea', 'cardiac_arrest_asystole', 'co_toxicity'],
    effects: [
      { conditionId: 'epoc_exacerbation', vitalDeltas: { spo2: 5, rr: -4 }, message: '✅ O2 controlado Venturi 28%. SpO2 objetivo 88-92%.' },
    ],
  },
  {
    id: 'bvm', name: 'Ventilación con Bolsa-Mascarilla (BVM)', shortName: 'BVM',
    category: 'Vía Aérea', emoji: '🫁', roles: ALL,
    correctFor: ['cardiac_arrest_vf', 'cardiac_arrest_pea', 'cardiac_arrest_asystole', 'opioid_toxicity', 'ped_cardiac_arrest'],
    effects: [
      { vitalDeltas: { spo2: 9, etco2: 5, rr: 10 }, message: '✅ Ventilación con BVM activa. Perfusión mejorando.' },
    ],
  },
  {
    id: 'iot', name: 'Intubación Orotraqueal (IOT)', shortName: 'IOT',
    category: 'Vía Aérea', emoji: '🔧', roles: ADV,
    correctFor: ['cardiac_arrest_vf', 'cardiac_arrest_pea', 'cardiac_arrest_asystole', 'respiratory_distress',
                 'eap', 'tce_grave', 'opioid_toxicity', 'status_epilepticus', 'co_toxicity', 'ped_cardiac_arrest'],
    effects: [
      { vitalDeltas: { spo2: 12, rr: -10, etco2: -8 }, message: '✅ IOT exitosa. Ventilación mecánica iniciada.' },
      { conditionId: 'epoc_exacerbation', vitalDeltas: { spo2: 8, rr: -15 }, message: '⚠ IOT en EPOC. Ajustar VM para permisividad hipercápnica.' },
    ],
  },
  {
    id: 'vmni', name: 'VMNI — CPAP / BiPAP', shortName: 'VMNI',
    category: 'Vía Aérea', emoji: '😷', roles: ADV,
    correctFor: ['eap', 'respiratory_distress', 'epoc_exacerbation', 'ped_bronchiolitis'],
    incorrectFor: ['cardiac_arrest_vf', 'cardiac_arrest_pea', 'cardiac_arrest_asystole', 'opioid_toxicity'],
    effects: [
      { conditionId: 'eap', vitalDeltas: { spo2: 10, rr: -14, hr: -15 }, newState: 'improving', message: '✅ CPAP/BiPAP en EAP. Reducción rápida del trabajo respiratorio.' },
      { conditionId: 'epoc_exacerbation', vitalDeltas: { spo2: 8, rr: -12, etco2: -10 }, newState: 'improving', message: '✅ BiPAP en EPOC. EtCO2 descendiendo, pH mejorando.' },
      { conditionId: 'respiratory_distress', vitalDeltas: { spo2: 8, rr: -10 }, message: '✅ VMNI activa. Soporte ventilatorio iniciado.' },
    ],
  },
  {
    id: 'needle_decomp', name: 'Descompresión con Aguja 14G — 2º EIC MCL', shortName: 'Descomp. Aguja',
    category: 'Vía Aérea', emoji: '💉', roles: ADV,
    correctFor: ['tension_pneumothorax'],
    incorrectFor: ['normal', 'stemi_ant', 'stemi_inf', 'anaphylaxis', 'eap'],
    effects: [
      { conditionId: 'tension_pneumothorax', vitalDeltas: { spo2: 18, bpSystolic: 35, rr: -20, hr: -30 }, newState: 'improving', message: '✅ Descompresión efectiva. "Silbido" de aire. SpO2 y TA mejorando rápidamente.' },
      { vitalDeltas: {}, message: '⚠ Neumotórax no confirmado. Valorar indicación.' },
    ],
  },
  {
    id: 'chest_drain', name: 'Drenaje Torácico — 5º EIC LAA', shortName: 'Drenaje Torácico',
    category: 'Vía Aérea', emoji: '🔩', roles: MED,
    correctFor: ['tension_pneumothorax'],
    effects: [
      { conditionId: 'tension_pneumothorax', vitalDeltas: { spo2: 12, bpSystolic: 22, rr: -18 }, newState: 'improving', message: '✅ Drenaje torácico funcional. Salida de aire confirmada.' },
    ],
  },
  {
    id: 'nebulized_epinephrine', name: 'Adrenalina Nebulizada 5ml 1:1000', shortName: 'Adr. Neb.',
    category: 'Vía Aérea', emoji: '💨', roles: ADV,
    correctFor: ['ped_croup', 'anaphylaxis'],
    effects: [
      { conditionId: 'ped_croup', vitalDeltas: { rr: -18, spo2: 8, hr: 15 }, newState: 'improving', message: '✅ Adrenalina neb. en croup. Estridor mejorando en 10-15 min.' },
      { conditionId: 'anaphylaxis', vitalDeltas: { rr: -10, spo2: 5 }, message: '✅ Adrenalina neb. broncoespasmo.' },
    ],
  },

  // ══ CARDIOVASCULAR ═════════════════════════════════════════════════════
  {
    id: 'defibrillation', name: 'Desfibrilación 200J (Bifásico)', shortName: 'Desfibrilación',
    category: 'Cardiovascular', emoji: '⚡', roles: ALL,
    correctFor: ['cardiac_arrest_vf', 'vt_pulse', 'torsades', 'hypothermia'],
    incorrectFor: ['cardiac_arrest_asystole', 'cardiac_arrest_pea', 'bradycardia_symptomatic'],
    effects: [
      { conditionId: 'cardiac_arrest_vf', probability: 0.60, newRhythm: 'normal', newState: 'improving', vitalDeltas: { hr: 80, bpSystolic: 95, spo2: 10, etco2: 20 }, message: '✅ ROSC obtenido. Ritmo sinusal restaurado.' },
      { conditionId: 'cardiac_arrest_vf', probability: 0.22, newRhythm: 'asystole', vitalDeltas: {}, message: '⚠ FV degenerada a asistolia post-shock. Continuar RCP.' },
      { conditionId: 'cardiac_arrest_vf', probability: 0.18, vitalDeltas: {}, message: '⚠ FV persiste. Reanudar RCP 2 min y volver a analizar.' },
      { conditionId: 'vt_pulse', probability: 0.80, newRhythm: 'normal', newState: 'improving', vitalDeltas: { hr: -80, bpSystolic: 28 }, message: '✅ Cardioversión 200J efectiva. Ritmo sinusal.' },
      { conditionId: 'torsades', probability: 0.70, newRhythm: 'normal', newState: 'improving', vitalDeltas: { hr: -120, bpSystolic: 20 }, message: '✅ Torsades terminadas. Ritmo sinusal.' },
      { conditionId: 'cardiac_arrest_asystole', vitalDeltas: {}, message: '❌ Desfibrilación NO indicada en asistolia. Sin efecto clínico.' },
      { conditionId: 'cardiac_arrest_pea', vitalDeltas: {}, message: '❌ Desfibrilación NO indicada en AESP. Buscar causa reversible.' },
    ],
  },
  {
    id: 'cardioversion', name: 'Cardioversión Eléctrica Sincronizada (100-200J)', shortName: 'Cardioversión',
    category: 'Cardiovascular', emoji: '🔌', roles: ADV,
    correctFor: ['svt', 'vt_pulse', 'afib_rvr', 'flutter'],
    incorrectFor: ['cardiac_arrest_vf', 'cardiac_arrest_asystole', 'torsades'],
    effects: [
      { conditionId: 'svt', probability: 0.92, newRhythm: 'normal', newState: 'improving', vitalDeltas: { hr: -120, bpSystolic: 22 }, message: '✅ Cardioversión exitosa. Ritmo sinusal.' },
      { conditionId: 'vt_pulse', probability: 0.88, newRhythm: 'normal', newState: 'improving', vitalDeltas: { hr: -80, bpSystolic: 32 }, message: '✅ TV terminada con cardioversión. RS.' },
      { conditionId: 'afib_rvr', probability: 0.75, newRhythm: 'normal', newState: 'improving', vitalDeltas: { hr: -60, bpSystolic: 15 }, message: '✅ FA cardiovertida a ritmo sinusal.' },
      { conditionId: 'flutter', probability: 0.95, newRhythm: 'normal', newState: 'improving', vitalDeltas: { hr: -72, bpSystolic: 18 }, message: '✅ Flutter cardiovertido a RS. Energía baja (100J) eficaz en flutter.' },
    ],
  },
  {
    id: 'cpr', name: 'RCP de Alta Calidad (30:2 · 100-120/min · 5-6cm)', shortName: 'RCP',
    category: 'Cardiovascular', emoji: '🫸', roles: ALL,
    correctFor: ['cardiac_arrest_vf', 'cardiac_arrest_pea', 'cardiac_arrest_asystole', 'ped_cardiac_arrest'],
    effects: [
      { vitalDeltas: { etco2: 14, spo2: 8 }, message: '✅ RCP activa. EtCO2 y SpO2 mejoran. Continuar sin interrupciones.' },
    ],
  },
  {
    id: 'adrenaline_iv', name: 'Adrenalina 1mg IV (Adrenalina en PCR)', shortName: 'Adrenalina IV 1mg',
    category: 'Cardiovascular', emoji: '💊', roles: ADV,
    correctFor: ['cardiac_arrest_vf', 'cardiac_arrest_pea', 'cardiac_arrest_asystole', 'ped_cardiac_arrest', 'anaphylaxis'],
    incorrectFor: ['svt', 'hypertensive_crisis', 'torsades', 'afib_rvr'],
    effects: [
      { conditionId: 'cardiac_arrest_pea', vitalDeltas: { hr: 12, etco2: 5 }, message: '✅ Adrenalina IV. Buscando actividad mecánica.' },
      { conditionId: 'cardiac_arrest_asystole', probability: 0.28, newRhythm: 'pea', vitalDeltas: { hr: 30, etco2: 7 }, message: '⚠ Actividad eléctrica organizada. Buscar causa reversible.' },
      { conditionId: 'cardiac_arrest_vf', vitalDeltas: { etco2: 4 }, message: '✅ Adrenalina IV en FV. Mayor probabilidad ROSC próximo ciclo.' },
      { conditionId: 'anaphylaxis', vitalDeltas: { bpSystolic: 18, hr: -15, spo2: 5 }, message: '⚠ Adrenalina IV en anafilaxia (sólo si parada cardiaca). Vía IM preferida.' },
    ],
  },
  {
    id: 'adrenaline_im', name: 'Adrenalina 0.5mg IM — Muslo Antero-Lateral (1:1000)', shortName: 'Adrenalina IM',
    category: 'Cardiovascular', emoji: '💉', roles: ALL,
    correctFor: ['anaphylaxis'],
    incorrectFor: ['cardiac_arrest_vf', 'hypertensive_crisis'],
    effects: [
      { conditionId: 'anaphylaxis', vitalDeltas: { bpSystolic: 30, hr: -22, spo2: 9, rr: -8 }, newState: 'improving', message: '✅ Adrenalina IM efectiva. TA y SpO2 mejorando en 5-15 min.' },
    ],
  },
  {
    id: 'amiodarone', name: 'Amiodarona 300mg IV (Bolo PCR)', shortName: 'Amiodarona 300mg',
    category: 'Cardiovascular', emoji: '💊', roles: ADV,
    correctFor: ['cardiac_arrest_vf', 'vt_pulse', 'afib_rvr'],
    incorrectFor: ['cardiac_arrest_pea', 'cardiac_arrest_asystole', 'bradycardia_symptomatic'],
    effects: [
      { conditionId: 'cardiac_arrest_vf', vitalDeltas: { etco2: 4 }, message: '✅ Amiodarona 300mg IV. Mayor probabilidad de éxito en próxima desfibrilación.' },
      { conditionId: 'vt_pulse', probability: 0.72, newRhythm: 'normal', newState: 'improving', vitalDeltas: { hr: -55, bpSystolic: 18 }, message: '✅ TV terminada con amiodarona.' },
      { conditionId: 'afib_rvr', vitalDeltas: { hr: -35 }, message: '✅ Amiodarona 150mg IV en FA-RVR. FC descendiendo.' },
    ],
  },
  {
    id: 'adenosine', name: 'Adenosina 6mg IV Rápido + Flush 20ml', shortName: 'Adenosina 6mg',
    category: 'Cardiovascular', emoji: '⚡', roles: ADV,
    correctFor: ['svt'],
    incorrectFor: ['afib_rvr', 'vt_pulse', 'flutter', 'cardiac_arrest_vf'],
    effects: [
      { conditionId: 'svt', probability: 0.72, newRhythm: 'normal', newState: 'improving', vitalDeltas: { hr: -110, bpSystolic: 18 }, message: '✅ TSV terminada con adenosina 6mg. Ritmo sinusal.' },
      { conditionId: 'svt', probability: 0.28, vitalDeltas: {}, message: '⚠ Sin respuesta a adenosina 6mg. Valorar 12mg o cardioversión.' },
    ],
  },
  {
    id: 'atropine', name: 'Atropina 0.5mg IV (Repetir hasta 3mg)', shortName: 'Atropina 0.5mg',
    category: 'Cardiovascular', emoji: '💊', roles: ADV,
    correctFor: ['bradycardia_symptomatic', 'stemi_inf', 'cardiac_arrest_pea'],
    incorrectFor: ['svt', 'afib_rvr', 'flutter'],
    effects: [
      { conditionId: 'bradycardia_symptomatic', vitalDeltas: { hr: 22, bpSystolic: 12 }, newState: 'improving', message: '✅ Atropina: FC en aumento. Hemodinámica mejorando.' },
      { conditionId: 'stemi_inf', vitalDeltas: { hr: 18, bpSystolic: 10 }, message: '✅ Atropina: FC mejorando en STEMI inferior.' },
      { conditionId: 'cardiac_arrest_pea', vitalDeltas: { hr: 10 }, message: 'Atropina en AESP. Sin evidencia clara de beneficio.' },
    ],
  },
  {
    id: 'external_pacing', name: 'Marcapasos Externo Transcutáneo', shortName: 'Marcapasos Ext.',
    category: 'Cardiovascular', emoji: '🔋', roles: ADV,
    correctFor: ['bradycardia_symptomatic', 'stemi_inf', 'torsades'],
    incorrectFor: ['cardiac_arrest_vf', 'svt', 'afib_rvr'],
    effects: [
      { conditionId: 'bradycardia_symptomatic', vitalDeltas: { hr: 40, bpSystolic: 25 }, newRhythm: 'nsr_paced', newState: 'improving', message: '✅ Marcapasos transcutáneo efectivo. Captura eléctrica y mecánica.' },
      { conditionId: 'stemi_inf', vitalDeltas: { hr: 35, bpSystolic: 18 }, newRhythm: 'nsr_paced', newState: 'improving', message: '✅ Marcapasos externo. BAV III resuelto temporalmente.' },
      { conditionId: 'torsades', vitalDeltas: { hr: 20, bpSystolic: 10 }, newRhythm: 'nsr_paced', message: '✅ Overdrive pacing: supresión de torsades.' },
    ],
  },
  {
    id: 'noradrenaline', name: 'Noradrenalina 0.1-0.5 mcg/kg/min IV', shortName: 'Noradrenalina',
    category: 'Cardiovascular', emoji: '💉', roles: ADV,
    correctFor: ['sepsis', 'anaphylaxis', 'trauma', 'tep', 'eap'],
    incorrectFor: ['hypertensive_crisis', 'torsades'],
    effects: [
      { vitalDeltas: { bpSystolic: 28, bpDiastolic: 14 }, message: '✅ Noradrenalina activa. TA mejorando.' },
      { conditionId: 'sepsis', vitalDeltas: { bpSystolic: 32, bpDiastolic: 16 }, newState: 'improving', message: '✅ Noradrenalina en shock séptico. MAP > 65 mmHg objetivo.' },
      { conditionId: 'eap', vitalDeltas: { bpSystolic: -20 }, message: '⚠ Noradrenalina en EAP hipotensivo. Usar solo si MAP < 65.' },
    ],
  },
  {
    id: 'dopamine', name: 'Dopamina 5-15 mcg/kg/min IV', shortName: 'Dopamina',
    category: 'Cardiovascular', emoji: '💉', roles: ADV,
    correctFor: ['bradycardia_symptomatic', 'sepsis'],
    effects: [
      { conditionId: 'bradycardia_symptomatic', vitalDeltas: { hr: 25, bpSystolic: 18 }, newState: 'improving', message: '✅ Dopamina: FC y TA mejorando.' },
      { conditionId: 'sepsis', vitalDeltas: { bpSystolic: 20, hr: 12 }, message: '✅ Dopamina en shock séptico (alternativa a noradrenaline).' },
    ],
  },
  {
    id: 'lidocaine', name: 'Lidocaína 1.5mg/kg IV', shortName: 'Lidocaína',
    category: 'Cardiovascular', emoji: '💊', roles: ADV,
    correctFor: ['vt_pulse', 'cardiac_arrest_vf'],
    incorrectFor: ['bradycardia_symptomatic', 'block3rd'],
    effects: [
      { conditionId: 'vt_pulse', probability: 0.60, newRhythm: 'normal', newState: 'improving', vitalDeltas: { hr: -45, bpSystolic: 12 }, message: '✅ Lidocaína: TV terminada.' },
      { conditionId: 'cardiac_arrest_vf', vitalDeltas: { etco2: 3 }, message: '✅ Lidocaína en FV. Alternativa a amiodarona.' },
    ],
  },
  {
    id: 'magnesium_iv', name: 'Sulfato de Magnesio 2g IV en 2 min', shortName: 'MgSO4 2g IV',
    category: 'Cardiovascular', emoji: '💊', roles: ADV,
    correctFor: ['torsades', 'respiratory_distress', 'eclampsia'],
    effects: [
      { conditionId: 'torsades', vitalDeltas: { hr: -40, bpSystolic: 10 }, newState: 'improving', message: '✅ MgSO4: Torsades cediendo. QT corrigiéndose.' },
      { conditionId: 'respiratory_distress', vitalDeltas: { rr: -8, spo2: 5 }, message: '✅ MgSO4 broncodilatador. Crisis asmática mejorando.' },
      { conditionId: 'eclampsia', vitalDeltas: { hr: -12, bpSystolic: -20, gcs: 3 }, newState: 'improving', message: '✅ MgSO4: convulsiones cediendo. Neuroprotección materna.' },
    ],
  },
  {
    id: 'beta_blocker', name: 'Metoprolol 5mg IV / Bisoprolol VO', shortName: 'Betabloqueante',
    category: 'Cardiovascular', emoji: '💊', roles: ADV,
    correctFor: ['afib_rvr', 'flutter', 'svt', 'hypertensive_crisis'],
    incorrectFor: ['bradycardia_symptomatic', 'block3rd', 'respiratory_distress', 'epoc_exacerbation'],
    effects: [
      { conditionId: 'afib_rvr', vitalDeltas: { hr: -45, bpSystolic: -10 }, newState: 'improving', message: '✅ Metoprolol IV: FC controlada en FA.' },
      { conditionId: 'flutter', vitalDeltas: { hr: -50, bpSystolic: -8 }, message: '✅ Control de FC en flutter.' },
      { conditionId: 'respiratory_distress', vitalDeltas: { rr: 8, spo2: -5 }, message: '❌ CONTRAINDICADO en asma. Broncoespasmo paradójico.' },
    ],
  },
  {
    id: 'anticoagulation', name: 'Heparina 80 UI/kg IV Bolo + Infusión', shortName: 'Anticoagulación',
    category: 'Cardiovascular', emoji: '🩸', roles: MED,
    correctFor: ['tep', 'afib_rvr', 'flutter', 'stemi_ant', 'stemi_inf'],
    incorrectFor: ['trauma', 'hs_bleed', 'eclampsia'],
    effects: [
      { conditionId: 'tep', vitalDeltas: { hr: -10, bpSystolic: 8 }, message: '✅ Anticoagulación en TEP. Previene embolismo recurrente.' },
      { conditionId: 'trauma', vitalDeltas: { hr: 15, bpSystolic: -20 }, message: '❌ CONTRAINDICADA en trauma hemorrágico activo. Hemorragia empeorada.' },
    ],
  },
  {
    id: 'aspirin', name: 'Ácido Acetilsalicílico 300mg VO (Antiagregación)', shortName: 'AAS 300mg',
    category: 'Cardiovascular', emoji: '💊', roles: ALL,
    correctFor: ['stemi_ant', 'stemi_inf', 'stemi_lat', 'lbbb_new'],
    effects: [
      { vitalDeltas: { hr: -3 }, message: '✅ AAS 300mg administrado. Antiagregación activa.' },
    ],
  },
  {
    id: 'heparin', name: 'Heparina No Fraccionada 60 UI/kg IV', shortName: 'Heparina IV',
    category: 'Cardiovascular', emoji: '💊', roles: MED,
    correctFor: ['stemi_ant', 'stemi_inf', 'stemi_lat', 'lbbb_new'],
    effects: [
      { vitalDeltas: { hr: -4 }, message: '✅ Heparina IV. Anticoagulación para ICP activa.' },
    ],
  },
  {
    id: 'morphine', name: 'Morfina 3mg IV Titulada', shortName: 'Morfina IV',
    category: 'Cardiovascular', emoji: '💊', roles: ADV,
    correctFor: ['stemi_ant', 'stemi_inf', 'stemi_lat', 'eap'],
    incorrectFor: ['opioid_toxicity', 'respiratory_distress', 'epoc_exacerbation'],
    effects: [
      { vitalDeltas: { hr: -8, rr: -3, bpSystolic: -10 }, message: '✅ Morfina IV. Analgesia, vasodilatación venosa.' },
      { conditionId: 'opioid_toxicity', vitalDeltas: { rr: -4, spo2: -6, gcs: -2 }, message: '❌ CONTRAINDICADA en intox. opiáceos. Depresión respiratoria grave.' },
    ],
  },
  {
    id: 'nitrates', name: 'Nitroglicerina 0.4mg SL / 10 mcg/min IV', shortName: 'Nitroglicerina',
    category: 'Cardiovascular', emoji: '💊', roles: ADV,
    correctFor: ['eap', 'stemi_ant', 'stemi_lat', 'hypertensive_crisis'],
    incorrectFor: ['stemi_inf', 'bradycardia_symptomatic'],
    effects: [
      { conditionId: 'eap', vitalDeltas: { bpSystolic: -28, hr: -12, rr: -10 }, newState: 'improving', message: '✅ Nitroglicerina IV. Reducción postcarga. EAP mejorando.' },
      { conditionId: 'stemi_inf', vitalDeltas: { bpSystolic: -40, hr: 22 }, message: '❌ ¡CONTRAINDICADA en STEMI inferior! Hipotensión grave por afectación VD.' },
      { conditionId: 'hypertensive_crisis', vitalDeltas: { bpSystolic: -35, bpDiastolic: -18 }, newState: 'improving', message: '✅ Nitroglicerina: TA descendiendo.' },
    ],
  },
  {
    id: 'furosemide', name: 'Furosemida 40-80mg IV', shortName: 'Furosemida IV',
    category: 'Cardiovascular', emoji: '💊', roles: ADV,
    correctFor: ['eap'],
    incorrectFor: ['hypovolemia', 'trauma'],
    effects: [
      { conditionId: 'eap', vitalDeltas: { rr: -12, spo2: 9, bpSystolic: -18 }, newState: 'improving', message: '✅ Furosemida activa. Diuresis iniciada. Alivio de sobrecarga.' },
    ],
  },
  {
    id: 'labetalol', name: 'Labetalol 20mg IV (Repetible hasta 300mg)', shortName: 'Labetalol IV',
    category: 'Cardiovascular', emoji: '💊', roles: MED,
    correctFor: ['hypertensive_crisis', 'eclampsia', 'hs_bleed'],
    incorrectFor: ['bradycardia_symptomatic', 'respiratory_distress', 'epoc_exacerbation'],
    effects: [
      { conditionId: 'hypertensive_crisis', vitalDeltas: { bpSystolic: -48, bpDiastolic: -26, hr: -12 }, newState: 'improving', message: '✅ Labetalol IV. TA descendiendo gradualmente (25% en 1h).' },
      { conditionId: 'eclampsia', vitalDeltas: { bpSystolic: -35, bpDiastolic: -20 }, newState: 'improving', message: '✅ Labetalol: TA materna controlada.' },
    ],
  },
  {
    id: 'urapidil', name: 'Urapidilo 25mg IV + Infusión 9-30mg/h', shortName: 'Urapidilo IV',
    category: 'Cardiovascular', emoji: '💊', roles: MED,
    correctFor: ['hypertensive_crisis'],
    effects: [
      { conditionId: 'hypertensive_crisis', vitalDeltas: { bpSystolic: -42, bpDiastolic: -24 }, newState: 'improving', message: '✅ Urapidilo IV. TA descendiendo de forma controlada.' },
    ],
  },
  {
    id: 'thrombolysis_tep', name: 'Fibrinolisis — Alteplasa 100mg IV en 2h', shortName: 'Fibrinolisis TEP',
    category: 'Cardiovascular', emoji: '🩸', roles: MED,
    correctFor: ['tep'],
    incorrectFor: ['stroke', 'hs_bleed', 'trauma'],
    effects: [
      { conditionId: 'tep', probability: 0.70, vitalDeltas: { bpSystolic: 35, spo2: 14, hr: -30, rr: -15 }, newState: 'improving', message: '✅ Fibrinolisis TEP. Resolución del trombo. Hemodinámica mejorando.' },
      { conditionId: 'tep', probability: 0.30, vitalDeltas: { spo2: 5, bpSystolic: 12 }, message: '⚠ Respuesta parcial. Valorar fibrinolisis rescue o embolectomía.' },
    ],
  },

  // ══ FLUIDOTERAPIA ══════════════════════════════════════════════════════
  {
    id: 'fluid_bolus', name: 'SF 0.9% 500ml IV en Bolo (15-30 min)', shortName: 'Bolo SF 500ml',
    category: 'Fluidoterapia', emoji: '💧', roles: ALL,
    correctFor: ['anaphylaxis', 'sepsis', 'trauma', 'cardiac_arrest_pea', 'tep', 'hypothermia', 'dka'],
    incorrectFor: ['eap', 'tce_grave'],
    effects: [
      { vitalDeltas: { bpSystolic: 16, bpDiastolic: 8, hr: -10 }, message: '✅ Bolo SF 500ml. Mejorando precarga y perfusión.' },
      { conditionId: 'eap', vitalDeltas: { spo2: -6, rr: 10 }, message: '❌ CONTRAINDICADO en EAP. Sobrecarga de volumen. Empeoramiento grave.' },
      { conditionId: 'sepsis', vitalDeltas: { bpSystolic: 20, hr: -14 }, message: '✅ Resucitación volumétrica en shock séptico.' },
      { conditionId: 'trauma', vitalDeltas: { bpSystolic: 22, hr: -18 }, message: '✅ Reposición en shock hemorrágico.' },
    ],
  },

  // ══ ANTÍDOTOS ══════════════════════════════════════════════════════════
  {
    id: 'naloxone', name: 'Naloxona 0.4mg IV/IM/IN (Repetir c/2-3 min)', shortName: 'Naloxona',
    category: 'Antídotos', emoji: '🔬', roles: ALL,
    correctFor: ['opioid_toxicity'],
    effects: [
      { conditionId: 'opioid_toxicity', vitalDeltas: { rr: 12, spo2: 16, gcs: 9, hr: 20 }, newState: 'improving', message: '✅ Naloxona efectiva. FR y nivel de consciencia mejorando rápidamente.' },
    ],
  },
  {
    id: 'glucose_iv', name: 'Glucosa 33% 100ml IV (Dextrosa 50%)', shortName: 'Glucosa IV',
    category: 'Antídotos', emoji: '🍬', roles: ALL,
    correctFor: ['hypoglycemia'],
    effects: [
      { conditionId: 'hypoglycemia', vitalDeltas: { glucose: 85, gcs: 6, hr: -20 }, newState: 'improving', message: '✅ Glucosa IV. Glucemia normalizando. Consciencia recuperando.' },
    ],
  },
  {
    id: 'glucagon', name: 'Glucagón 1mg IM/IN (Sin Vía IV)', shortName: 'Glucagón IM',
    category: 'Antídotos', emoji: '💉', roles: ALL,
    correctFor: ['hypoglycemia'],
    effects: [
      { conditionId: 'hypoglycemia', vitalDeltas: { glucose: 58, gcs: 3, hr: -12 }, message: '⚠ Glucagón IM. Efecto en 10-15 min. Posición lateral de seguridad.' },
    ],
  },
  {
    id: 'calcium_gluconate', name: 'Gluconato Cálcico 1g IV (Antídoto MgSO4)', shortName: 'CaGluconato',
    category: 'Antídotos', emoji: '🧪', roles: MED,
    correctFor: ['eclampsia'],
    effects: [
      { message: '✅ Gluconato cálcico IV. Antídoto ante signos de toxicidad por MgSO4.' },
    ],
  },

  // ══ RESPIRATORIO ═══════════════════════════════════════════════════════
  {
    id: 'salbutamol', name: 'Salbutamol Nebulizado 5mg (Puede repetirse)', shortName: 'Salbutamol Neb.',
    category: 'Respiratorio', emoji: '💨', roles: ALL,
    correctFor: ['respiratory_distress', 'epoc_exacerbation', 'anaphylaxis'],
    effects: [
      { conditionId: 'respiratory_distress', vitalDeltas: { rr: -10, spo2: 7, hr: 18 }, message: '✅ Salbutamol neb. Broncoespasmo cediendo. Sibilancias reducidas.' },
      { conditionId: 'epoc_exacerbation', vitalDeltas: { rr: -8, spo2: 5, hr: 12 }, message: '✅ Salbutamol + ipratropio en EPOC agudizado.' },
    ],
  },
  {
    id: 'methylprednisolone', name: 'Metilprednisolona 1mg/kg IV', shortName: 'Metilpred. IV',
    category: 'Respiratorio', emoji: '💊', roles: ADV,
    correctFor: ['respiratory_distress', 'anaphylaxis', 'epoc_exacerbation', 'ped_croup'],
    effects: [
      { conditionId: 'respiratory_distress', vitalDeltas: { rr: -6, spo2: 5 }, message: '✅ Corticoide IV. Reducción inflamación bronquial.' },
      { conditionId: 'anaphylaxis', vitalDeltas: { rr: -5, hr: -10 }, message: '✅ Corticoide en anafilaxia. Previene recidiva tardía.' },
      { conditionId: 'epoc_exacerbation', vitalDeltas: { rr: -5, spo2: 4 }, message: '✅ Corticoide en EPOC. Reduce duración de la exacerbación.' },
      { conditionId: 'ped_croup', vitalDeltas: { rr: -12, spo2: 6 }, newState: 'improving', message: '✅ Dexametasona 0.6mg/kg en croup. Estridor reduciendo en 30-60 min.' },
    ],
  },

  // ══ NEUROLÓGICO ════════════════════════════════════════════════════════
  {
    id: 'diazepam', name: 'Diazepam 10mg IV / Midazolam 10mg IM', shortName: 'Diazepam IV',
    category: 'Neurológico', emoji: '💊', roles: ADV,
    correctFor: ['status_epilepticus', 'eclampsia'],
    effects: [
      { conditionId: 'status_epilepticus', probability: 0.68, vitalDeltas: { gcs: 4, hr: -15, rr: -6 }, newState: 'improving', message: '✅ Crisis cediendo con benzodiacepina.' },
      { conditionId: 'status_epilepticus', probability: 0.32, vitalDeltas: {}, message: '⚠ Sin respuesta a 1ª BZD. Administrar 2ª dosis o fenitoína.' },
    ],
  },
  {
    id: 'levetiracetam', name: 'Levetiracetam 1500-3000mg IV en 15 min', shortName: 'Levetiracetam',
    category: 'Neurológico', emoji: '💊', roles: MED,
    correctFor: ['status_epilepticus'],
    effects: [
      { conditionId: 'status_epilepticus', probability: 0.65, vitalDeltas: { gcs: 4, hr: -10, rr: -5 }, newState: 'improving', message: '✅ Status cediendo con levetiracetam.' },
    ],
  },
  {
    id: 'phenytoin', name: 'Fenitoína 18mg/kg IV (< 50mg/min)', shortName: 'Fenitoína IV',
    category: 'Neurológico', emoji: '💊', roles: MED,
    correctFor: ['status_epilepticus'],
    effects: [
      { conditionId: 'status_epilepticus', probability: 0.60, vitalDeltas: { gcs: 4, hr: -12, rr: -6 }, newState: 'improving', message: '✅ Status cediendo con fenitoína.' },
    ],
  },
  {
    id: 'mannitol', name: 'Manitol 20% 0.25-1g/kg IV (Rápido)', shortName: 'Manitol IV',
    category: 'Neurológico', emoji: '🧠', roles: MED,
    correctFor: ['tce_grave', 'stroke', 'hs_bleed'],
    incorrectFor: ['trauma', 'anaphylaxis'],
    effects: [
      { conditionId: 'tce_grave', vitalDeltas: { gcs: 2, hr: 8, bpSystolic: -12 }, message: '✅ Manitol IV. Reducción PIC. Efecto osmótico.' },
      { conditionId: 'hs_bleed', vitalDeltas: { gcs: 1, bpSystolic: -10 }, message: '✅ Manitol IV en HSA. Reducción HTIC.' },
    ],
  },
  {
    id: 'tc_brain', name: 'TC Craneal Urgente (Sin Contraste)', shortName: 'TC Craneal',
    category: 'Diagnóstico', emoji: '🔬', roles: MED,
    correctFor: ['stroke', 'tce_grave', 'hs_bleed', 'status_epilepticus'],
    effects: [
      { conditionId: 'stroke', vitalDeltas: {}, message: '✅ TC solicitado. Resultado en 10-15 min. Descartar hemorragia.' },
      { conditionId: 'hs_bleed', vitalDeltas: {}, message: '✅ TC sin contraste: sensibilidad > 95% en primeras 6h de HSA.' },
    ],
  },
  {
    id: 'tpa_alteplase', name: 'Alteplasa (tPA) 0.9mg/kg IV (Máx 90mg)', shortName: 'tPA Alteplase',
    category: 'Neurológico', emoji: '💊', roles: MED,
    correctFor: ['stroke'],
    incorrectFor: ['hs_bleed', 'trauma', 'tce_grave'],
    effects: [
      { conditionId: 'stroke', probability: 0.62, vitalDeltas: { gcs: 3, bpSystolic: -18 }, newState: 'improving', message: '✅ tPA 0.9mg/kg IV. Recanalización arterial. Déficit mejorando.' },
      { conditionId: 'stroke', probability: 0.38, vitalDeltas: { gcs: -2, hr: 15 }, message: '⚠ Transformación hemorrágica post-tPA. Monitorización neurológica urgente.' },
    ],
  },

  // ══ INFECCIÓN ══════════════════════════════════════════════════════════
  {
    id: 'antibiotics', name: 'Piperacilina-Tazobactam 4.5g IV + Amikacina', shortName: 'ATB Empírico IV',
    category: 'Infección', emoji: '🦠', roles: MED,
    correctFor: ['sepsis'],
    effects: [
      { conditionId: 'sepsis', vitalDeltas: { temp: -0.6, hr: -12 }, message: '✅ ATB IV empírico iniciado. Cobertura gramnegativa + grampositiva.' },
    ],
  },

  // ══ TRAUMA / HEMOSTASIA ════════════════════════════════════════════════
  {
    id: 'tourniquet', name: 'Torniquete Hemostático (CAT/SOFT-T)', shortName: 'Torniquete',
    category: 'Hemostasia', emoji: '🩹', roles: ALL,
    correctFor: ['trauma'],
    effects: [
      { conditionId: 'trauma', vitalDeltas: { hr: -22, bpSystolic: 18 }, message: '✅ Torniquete colocado 5cm proximal. Hemorragia controlada. Hora anotada.' },
    ],
  },
  {
    id: 'tranexamic_acid', name: 'Ácido Tranexámico 1g IV en 10 min (< 3h trauma)', shortName: 'TXA 1g IV',
    category: 'Hemostasia', emoji: '🩸', roles: ADV,
    correctFor: ['trauma'],
    effects: [
      { conditionId: 'trauma', vitalDeltas: { hr: -14, bpSystolic: 12 }, message: '✅ TXA 1g IV. Hemostasia farmacológica activa. Reducción mortalidad.' },
    ],
  },

  // ══ ENDOCRINOLÓGICO ════════════════════════════════════════════════════
  {
    id: 'insulin_infusion', name: 'Insulina Regular 0.1 U/kg/h IV (Sin bolo inicial)', shortName: 'Insulina IV',
    category: 'Endocrinológico', emoji: '💉', roles: MED,
    correctFor: ['dka'],
    effects: [
      { conditionId: 'dka', vitalDeltas: { glucose: -85, rr: -7, hr: -14 }, message: '✅ Insulina IV. Glucemia descendiendo (~75 mg/dL por hora). Cetonemia reduciendo.' },
    ],
  },
  {
    id: 'potassium_iv', name: 'KCl IV Según Potasemia (Protocolo CAD)', shortName: 'KCl IV',
    category: 'Endocrinológico', emoji: '🧪', roles: MED,
    correctFor: ['dka'],
    effects: [
      { conditionId: 'dka', vitalDeltas: { hr: -8, etco2: 3 }, message: '✅ KCl IV. K+ < 3.5: no iniciar insulina hasta corregir hipopotasemia.' },
    ],
  },

  // ══ FLUIDOTERAPIA ADICIONAL ════════════════════════════════════════════
  {
    id: 'ringer_bolus', name: 'Ringer Lactato 500ml IV en Bolo (15-20 min)', shortName: 'Ringer 500ml bolo',
    category: 'Fluidoterapia', emoji: '💧', roles: ALL,
    correctFor: ['trauma', 'sepsis', 'anaphylaxis', 'dka', 'hypothermia'],
    incorrectFor: ['eap', 'tce_grave'],
    effects: [
      { vitalDeltas: { bpSystolic: 18, bpDiastolic: 9, hr: -12 }, message: '✅ Ringer lactato 500ml en bolo. Menos acidosis hiperclorémica que SF. Primera elección en trauma.' },
      { conditionId: 'trauma', vitalDeltas: { bpSystolic: 24, hr: -16 }, message: '✅ Ringer Lactato en trauma. Mejor perfil que SF 0.9%.' },
      { conditionId: 'eap', vitalDeltas: { spo2: -6, rr: 10 }, message: '❌ CONTRAINDICADO en EAP. Sobrecarga de volumen.' },
    ],
  },
  {
    id: 'ringer_maintenance', name: 'Ringer Lactato 1000ml IV en 8h (Mantenimiento)', shortName: 'Ringer mant. 1000ml',
    category: 'Fluidoterapia', emoji: '💧', roles: ADV,
    correctFor: ['sepsis', 'trauma', 'dka'],
    incorrectFor: ['eap'],
    effects: [
      { vitalDeltas: { bpSystolic: 8, hr: -5 }, message: '✅ Ringer lactato mantenimiento iniciado (125ml/h). Perfusión sostenida.' },
    ],
  },
  {
    id: 'sf_maintenance', name: 'SF 0.9% 500ml IV en 8h (Mantenimiento)', shortName: 'SF mant. 500ml',
    category: 'Fluidoterapia', emoji: '💧', roles: ADV,
    incorrectFor: ['eap'],
    effects: [
      { vitalDeltas: { bpSystolic: 5, hr: -4 }, message: '✅ SF 0.9% mantenimiento iniciado (60ml/h). Hidratación basal asegurada.' },
    ],
  },
  {
    id: 'dextrose5', name: 'Dextrosa 5% 500ml IV (Mantenimiento / Hipoglucemia Leve)', shortName: 'Glucosado 5%',
    category: 'Fluidoterapia', emoji: '🍬', roles: ADV,
    correctFor: ['hypoglycemia', 'dka'],
    incorrectFor: ['stroke', 'tce_grave'],
    effects: [
      { conditionId: 'hypoglycemia', vitalDeltas: { glucose: 35, hr: -8 }, message: '✅ Glucosado 5% IV. Mantenimiento glucémico suave. Complementar con glucosa hipertónica si glucemia crítica.' },
      { conditionId: 'dka', vitalDeltas: { glucose: 20 }, message: '✅ Glucosado 5% en CAD: añadir cuando glucemia < 200 mg/dL para evitar hipoglucemia con insulina activa.' },
      { conditionId: 'stroke', vitalDeltas: { gcs: -1 }, message: '❌ Dextrosa en ictus: EVITAR. La hiperglucemia empeora el área periinfarto.' },
    ],
  },
  {
    id: 'glucosaline', name: 'Glucosalino 0.45%/5% 500ml IV', shortName: 'Glucosalino',
    category: 'Fluidoterapia', emoji: '💧', roles: ADV,
    correctFor: ['dka'],
    effects: [
      { conditionId: 'dka', vitalDeltas: { glucose: 15, hr: -6 }, message: '✅ Glucosalino en CAD. Mantener glucemia 150-250 mg/dL mientras sigue insulina.' },
      { vitalDeltas: { bpSystolic: 5 }, message: '✅ Glucosalino. Mantenimiento con aporte glucémico.' },
    ],
  },
  {
    id: 'hypertonic_saline', name: 'SSH 7.5% 250ml IV (HTIC / TCE Grave)', shortName: 'SSH 7.5% 250ml',
    category: 'Fluidoterapia', emoji: '🧪', roles: MED,
    correctFor: ['tce_grave', 'hs_bleed'],
    incorrectFor: ['dka', 'hypertensive_crisis', 'eap'],
    effects: [
      { conditionId: 'tce_grave', vitalDeltas: { gcs: 2, bpSystolic: 10, hr: -8 }, message: '✅ SSH 7.5% 250ml IV. Reduce PIC por gradiente osmótico. Alternativa al manitol.' },
      { conditionId: 'hs_bleed', vitalDeltas: { gcs: 1, bpSystolic: 12 }, message: '✅ SSH en HSA con HTIC. Efecto 20-30 min. Monitorizar sodio.' },
    ],
  },
  {
    id: 'albumin_20', name: 'Albúmina 20% 100ml IV (Shock Séptico Refractario)', shortName: 'Albúmina 20%',
    category: 'Fluidoterapia', emoji: '🧪', roles: MED,
    correctFor: ['sepsis'],
    effects: [
      { conditionId: 'sepsis', vitalDeltas: { bpSystolic: 18, bpDiastolic: 10, hr: -14 }, message: '✅ Albúmina 20% IV. Reposición de volumen coloidea. Objetivo albúmina > 30 g/L en sepsis.' },
    ],
  },
  {
    id: 'packed_red_cells', name: 'Concentrado de Hematíes 1-2U IV', shortName: 'CH 2U IV',
    category: 'Fluidoterapia', emoji: '🩸', roles: ADV,
    correctFor: ['trauma', 'hs_bleed'],
    effects: [
      { conditionId: 'trauma', vitalDeltas: { bpSystolic: 22, hr: -20, spo2: 5 }, newState: 'improving', message: '✅ Transfusión 2U CH. Hb subiendo ~2 g/dL por unidad. Mejoría hemodinámica.' },
      { conditionId: 'hs_bleed', vitalDeltas: { bpSystolic: 18, hr: -16 }, message: '✅ CH en HSA hemorrágica. Objetivo Hb > 10 g/dL en neurológicos.' },
    ],
  },
  {
    id: 'fresh_frozen_plasma', name: 'Plasma Fresco Congelado 2U IV (Coagulopatía)', shortName: 'PFC 2U IV',
    category: 'Fluidoterapia', emoji: '🩸', roles: MED,
    correctFor: ['trauma', 'hs_bleed'],
    effects: [
      { conditionId: 'trauma', vitalDeltas: { bpSystolic: 12, hr: -10 }, message: '✅ PFC 2U IV. Reposición de factores coagulación. Ratio PFC:CH 1:1 en hemorragia masiva.' },
      { vitalDeltas: { hr: -8 }, message: '✅ PFC IV. INR objetivo < 1.5. Coagulopatía corrigiéndose.' },
    ],
  },
  {
    id: 'fibrinogen_iv', name: 'Fibrinógeno 2g IV (Hemorragia Masiva / HPP)', shortName: 'Fibrinógeno 2g',
    category: 'Fluidoterapia', emoji: '🩸', roles: MED,
    correctFor: ['trauma', 'hs_bleed'],
    effects: [
      { vitalDeltas: { bpSystolic: 10, hr: -8 }, message: '✅ Fibrinógeno 2g IV. Fibrinógeno objetivo > 1.5 g/L. Hemostasia mejorando.' },
    ],
  },
  {
    id: 'io_access', name: 'Vía Intraósea (IO) EZ-IO — Tibia Proximal', shortName: 'Vía IO EZ-IO',
    category: 'Fluidoterapia', emoji: '🦴', roles: ALL,
    effects: [
      { message: '✅ Vía IO EZ-IO colocada en tibia proximal. Funcional en 30 s. Perfusión con SF 10ml flush. Válida para toda medicación IV.' },
    ],
  },
  {
    id: 'iv_access', name: 'Vía Venosa Periférica (14-18G) × 2', shortName: 'VVP 14-18G ×2',
    category: 'Fluidoterapia', emoji: '💉', roles: ALL,
    correctFor: ['trauma', 'cardiac_arrest_vf', 'cardiac_arrest_pea', 'cardiac_arrest_asystole', 'anaphylaxis', 'sepsis'],
    effects: [
      { message: '✅ 2 VVP de grueso calibre. Fosa antecubital bilateral. Flujo > 400ml/min. Lista para fluidoterapia y medicación.' },
    ],
  },
  {
    id: 'urinary_catheter', name: 'Sondaje Vesical (Monitorización Diuresis)', shortName: 'Sondaje Vesical',
    category: 'Fluidoterapia', emoji: '🌊', roles: ADV,
    correctFor: ['sepsis', 'trauma', 'dka'],
    effects: [
      { message: '✅ Sondaje vesical. Monitorización diuresis horaria. Objetivo > 0.5ml/kg/h. Control de respuesta a fluidoterapia.' },
    ],
  },

  // ══ TÉCNICAS / PROCEDIMIENTOS ══════════════════════════════════════════
  {
    id: 'guedel', name: 'Cánula Orofaríngea Guedel (Talla 3-5)', shortName: 'Cánula Guedel',
    category: 'Vía Aérea', emoji: '🫁', roles: ALL,
    effects: [
      { vitalDeltas: { spo2: 4, rr: -3 }, message: '✅ Guedel colocada. Vía aérea permeabilizada. Medición: lóbulo-comisura bucal.' },
      { conditionId: 'status_epilepticus', vitalDeltas: { spo2: 3 }, message: '✅ Guedel en status. Solo insertar entre crisis, nunca con mandíbula apretada.' },
    ],
  },
  {
    id: 'nasopharyngeal', name: 'Cánula Nasofaríngea (6-8mm) + Lubricante', shortName: 'Cánula Nasofaríngea',
    category: 'Vía Aérea', emoji: '🫁', roles: ALL,
    effects: [
      { vitalDeltas: { spo2: 5, rr: -4 }, message: '✅ Cánula nasofaríngea colocada. Mejor tolerada que Guedel en semicons­cientes. Contraindicada en fractura base cráneo.' },
    ],
  },
  {
    id: 'lateral_recovery', name: 'Posición Lateral de Seguridad (DLS)', shortName: 'Pos. Lateral DLS',
    category: 'Vía Aérea', emoji: '🔄', roles: ALL,
    effects: [
      { vitalDeltas: { rr: -2, spo2: 3 }, message: '✅ Posición lateral de seguridad. Vía aérea protegida ante riesgo aspiración. Vigilar SpO2 y FR.' },
    ],
  },
  {
    id: 'trendelenburg', name: 'Posición Trendelenburg / Antishock (30°)', shortName: 'Trendelenburg',
    category: 'Técnicas', emoji: '🛏️', roles: ALL,
    correctFor: ['anaphylaxis', 'trauma', 'sepsis'],
    incorrectFor: ['eap', 'tce_grave', 'hs_bleed'],
    effects: [
      { vitalDeltas: { bpSystolic: 10, hr: -8 }, message: '✅ Trendelenburg. Mejora retorno venoso. Efecto temporal — no sustituye fluidoterapia.' },
      { conditionId: 'tce_grave', vitalDeltas: { gcs: -1 }, message: '❌ CONTRAINDICADO en TCE. Aumenta PIC. Cabecero 30° neutro.' },
      { conditionId: 'eap', vitalDeltas: { spo2: -5, rr: 8 }, message: '❌ CONTRAINDICADO en EAP. Aumenta retorno venoso y sobrecarga cardíaca.' },
    ],
  },
  {
    id: 'head_up_30', name: 'Cabecero 30° (Anti-HTIC / EAP / Semisentado)', shortName: 'Cabecero 30°',
    category: 'Técnicas', emoji: '🛏️', roles: ALL,
    correctFor: ['tce_grave', 'hs_bleed', 'eap', 'respiratory_distress', 'sepsis'],
    incorrectFor: ['anaphylaxis', 'trauma'],
    effects: [
      { conditionId: 'tce_grave', vitalDeltas: { gcs: 1 }, message: '✅ Cabecero 30° en TCE. Reduce PIC. Cabeza en posición neutra.' },
      { conditionId: 'eap', vitalDeltas: { spo2: 5, rr: -6 }, message: '✅ Semisentado en EAP. Reduce retorno venoso y trabajo respiratorio.' },
      { conditionId: 'respiratory_distress', vitalDeltas: { spo2: 4, rr: -5 }, message: '✅ Posición semisentada. Facilita mecánica respiratoria.' },
    ],
  },
  {
    id: 'valsalva_modified', name: 'Maniobra de Valsalva Modificada (REVERT)', shortName: 'Valsalva REVERT',
    category: 'Técnicas', emoji: '💨', roles: ALL,
    correctFor: ['svt'],
    incorrectFor: ['cardiac_arrest_vf', 'cardiac_arrest_asystole', 'afib_rvr'],
    effects: [
      { conditionId: 'svt', probability: 0.43, newRhythm: 'normal', newState: 'improving', vitalDeltas: { hr: -90, bpSystolic: 15 }, message: '✅ Valsalva modificado (REVERT): TSV terminada. 43% éxito — superior a técnica clásica.' },
      { conditionId: 'svt', probability: 0.57, vitalDeltas: {}, message: '⚠ Sin respuesta a maniobra vagal. Proceder con adenosina o cardioversión.' },
    ],
  },
  {
    id: 'carotid_massage', name: 'Masaje del Seno Carotídeo (Derecho primero)', shortName: 'Masaje Carotídeo',
    category: 'Técnicas', emoji: '🤚', roles: ADV,
    correctFor: ['svt'],
    incorrectFor: ['stroke', 'cardiac_arrest_vf'],
    effects: [
      { conditionId: 'svt', probability: 0.25, newRhythm: 'normal', newState: 'improving', vitalDeltas: { hr: -70 }, message: '✅ Masaje seno carotídeo: TSV terminada.' },
      { conditionId: 'svt', probability: 0.75, vitalDeltas: {}, message: '⚠ Sin respuesta al masaje. Pasar a adenosina.' },
    ],
  },
  {
    id: 'nasogastric_tube', name: 'Sonda Nasogástrica (SNG) — Aspiración / Lavado', shortName: 'SNG',
    category: 'Técnicas', emoji: '🔧', roles: ADV,
    effects: [
      { message: '✅ SNG colocada y comprobada. Aspiración gástrica activa. Confirmar posición radiológicamente.' },
    ],
  },
  {
    id: 'pericardiocentesis', name: 'Pericardiocentesis de Urgencia (4T — Taponamiento)', shortName: 'Pericardiocentesis',
    category: 'Técnicas', emoji: '💉', roles: MED,
    correctFor: ['cardiac_arrest_pea'],
    effects: [
      { conditionId: 'cardiac_arrest_pea', probability: 0.78, vitalDeltas: { bpSystolic: 40, hr: -20, etco2: 12 }, newState: 'improving', message: '✅ Pericardiocentesis: 30-50ml drenados. Taponamiento cardiaco como causa 4T identificada y tratada.' },
      { vitalDeltas: { bpSystolic: 5 }, message: '✅ Pericardiocentesis realizada. Sin mejoría evidente — valorar otras causas.' },
    ],
  },
  {
    id: 'cricothyrotomy', name: 'Cricotirotomía de Emergencia (No-intubable)', shortName: 'Cricotirotomía',
    category: 'Vía Aérea', emoji: '🔩', roles: MED,
    effects: [
      { vitalDeltas: { spo2: 15, rr: -20 }, message: '✅ Cricotirotomía realizada. Vía aérea definitiva en escenario CICO (Cannot Intubate Cannot Oxygenate).' },
    ],
  },

  // ══ DIAGNÓSTICO (TÉCNICAS) ═════════════════════════════════════════════
  {
    id: 'ecg_12', name: 'ECG 12 Derivaciones (Trazado Urgente)', shortName: 'ECG 12D',
    category: 'Diagnóstico', emoji: '📈', roles: ALL,
    correctFor: ['stemi_ant', 'stemi_inf', 'stemi_lat', 'lbbb_new', 'svt', 'afib_rvr', 'flutter', 'bradycardia_symptomatic', 'torsades', 'vt_pulse', 'block3rd', 'tep', 'hypertensive_crisis'],
    effects: [
      { conditionId: 'stemi_ant', vitalDeltas: {}, message: '📈 ECG: Elevación ST V1-V4. STEMI anterior confirmado. Activar código infarto.' },
      { conditionId: 'stemi_inf', vitalDeltas: {}, message: '📈 ECG: ST↑ II-III-aVF. STEMI inferior. Vigilar BAV. Solicitar V3R-V4R.' },
      { conditionId: 'afib_rvr', vitalDeltas: {}, message: '📈 ECG: FA con RVR. FC irregular > 130. Sin onda P. Calcular CHA2DS2-VASc.' },
      { conditionId: 'tep', vitalDeltas: {}, message: '📈 ECG TEP: S1Q3T3. Taquicardia sinusal. Bloqueo rama derecha. Apoyo diagnóstico.' },
      { vitalDeltas: {}, message: '📈 ECG 12 derivaciones realizado. Resultado disponible para interpretación.' },
    ],
  },
  {
    id: 'glucose_capillary', name: 'Glucemia Capilar (Hemoglucotest)', shortName: 'Glucemia Capilar',
    category: 'Diagnóstico', emoji: '🩸', roles: ALL,
    effects: [
      { message: '🩸 Glucemia capilar medida. Resultado disponible en 5 segundos. Repetir ante alteración del nivel de consciencia.' },
    ],
  },
  {
    id: 'abg', name: 'Gasometría Arterial (Punción Radial)', shortName: 'Gasometría Arterial',
    category: 'Diagnóstico', emoji: '🔬', roles: ADV,
    correctFor: ['respiratory_distress', 'epoc_exacerbation', 'dka', 'eap', 'sepsis'],
    effects: [
      { conditionId: 'dka', vitalDeltas: {}, message: '🔬 Gasometría: pH bajo, HCO3 reducido, anión gap elevado. CAD confirmada. Guía respuesta a bicarbonato.' },
      { conditionId: 'epoc_exacerbation', vitalDeltas: {}, message: '🔬 Gasometría: retención CO2, pH respiratorio. Indicación VMNI.' },
      { vitalDeltas: {}, message: '🔬 Gasometría arterial obtenida. pH, pO2, pCO2, HCO3, lactato disponibles.' },
    ],
  },
  {
    id: 'fast_echo', name: 'Ecografía POCUS/FAST (Urgente)', shortName: 'FAST / POCUS',
    category: 'Diagnóstico', emoji: '📡', roles: MED,
    correctFor: ['trauma', 'cardiac_arrest_pea', 'tep', 'eap'],
    effects: [
      { conditionId: 'trauma', vitalDeltas: {}, message: '📡 FAST: Líquido libre perihepático / periesplénico detectado. Activar cirugía urgente.' },
      { conditionId: 'cardiac_arrest_pea', vitalDeltas: {}, message: '📡 POCUS en PCR: buscar taponamiento, neumotórax, hipovolemia severa, FV fina.' },
      { conditionId: 'tep', vitalDeltas: {}, message: '📡 POCUS: VD dilatado, tabique desviado, signo McConnell. Alta sospecha TEP masivo.' },
      { conditionId: 'eap', vitalDeltas: {}, message: '📡 POCUS: líneas B difusas bilaterales. Congestión pulmonar confirmada. Derrame pleural valorable.' },
    ],
  },
  {
    id: 'blood_cultures', name: 'Hemocultivos ×2 (Antes ATB) + Urocultivo', shortName: 'Hemocultivos ×2',
    category: 'Diagnóstico', emoji: '🧫', roles: ADV,
    correctFor: ['sepsis'],
    effects: [
      { message: '🧫 Hemocultivos ×2 extraídos (aerobio y anaerobio). Urocultivo. No demorar ATB más de 1h. Resultado en 24-48h.' },
    ],
  },
  {
    id: 'spinal_tap', name: 'Punción Lumbar (Meningitis / HSA con TC normal)', shortName: 'Punción Lumbar',
    category: 'Diagnóstico', emoji: '🔬', roles: MED,
    correctFor: ['sepsis', 'status_epilepticus'],
    incorrectFor: ['tce_grave', 'hs_bleed'],
    effects: [
      { message: '🔬 Punción lumbar realizada. LCR enviado para citoquímica, cultivo y xantocromía. Contraindicada si signos de HTIC.' },
    ],
  },

  // ══ SEDOANALGESIA / RSI ════════════════════════════════════════════════
  {
    id: 'fentanyl', name: 'Fentanilo 1-2 mcg/kg IV Titulado', shortName: 'Fentanilo IV',
    category: 'Neurológico', emoji: '💊', roles: ADV,
    correctFor: ['trauma', 'stemi_ant', 'stemi_inf', 'tce_grave'],
    incorrectFor: ['opioid_toxicity', 'epoc_exacerbation'],
    effects: [
      { conditionId: 'trauma', vitalDeltas: { hr: -15, bpSystolic: -8, rr: -4 }, message: '✅ Fentanilo IV en trauma. Analgesia potente. Vigiar depresión respiratoria.' },
      { vitalDeltas: { hr: -12, bpSystolic: -6, rr: -5 }, message: '✅ Fentanilo titulado. Analgesia eficaz en 2-3 min. Monitorización SpO2 obligatoria.' },
      { conditionId: 'opioid_toxicity', vitalDeltas: { rr: -6, spo2: -8, gcs: -3 }, message: '❌ CONTRAINDICADO en intoxicación opiácea. Depresión respiratoria grave.' },
    ],
  },
  {
    id: 'ketamine', name: 'Ketamina 1-2 mg/kg IV / 4 mg/kg IM (Disociativa)', shortName: 'Ketamina IV',
    category: 'Neurológico', emoji: '💊', roles: ADV,
    correctFor: ['trauma', 'respiratory_distress', 'status_epilepticus'],
    incorrectFor: ['tce_grave', 'hs_bleed', 'hypertensive_crisis'],
    effects: [
      { conditionId: 'trauma', vitalDeltas: { bpSystolic: 15, hr: 12, gcs: 2 }, message: '✅ Ketamina IV. Analgesia disociativa. Mantiene TA y protege vía aérea. Ideal en trauma hipovolémico.' },
      { conditionId: 'respiratory_distress', vitalDeltas: { rr: -8, spo2: 5, hr: 14 }, message: '✅ Ketamina en asma grave. Efecto broncodilatador. Broncospasmo mejorando.' },
      { conditionId: 'tce_grave', vitalDeltas: { gcs: -1, bpSystolic: 20 }, message: '⚠ Ketamina en TCE: puede aumentar PIC — usar con caución, solo si hipotensión grave. Valorar riesgo-beneficio.' },
    ],
  },
  {
    id: 'midazolam', name: 'Midazolam 5mg IV / 10mg IN / 5mg IM', shortName: 'Midazolam',
    category: 'Neurológico', emoji: '💊', roles: ADV,
    correctFor: ['status_epilepticus', 'eclampsia'],
    effects: [
      { conditionId: 'status_epilepticus', probability: 0.72, vitalDeltas: { gcs: 3, hr: -12, rr: -5 }, newState: 'improving', message: '✅ Midazolam IM/IV. Crisis cediendo. Alternativa IM cuando no hay vía.' },
      { conditionId: 'status_epilepticus', probability: 0.28, vitalDeltas: {}, message: '⚠ Sin respuesta a midazolam. Segunda dosis o levetiracetam.' },
      { vitalDeltas: { gcs: -2, hr: -8, rr: -5 }, message: '✅ Midazolam. Sedación leve. Vigilar depresión respiratoria.' },
    ],
  },
  {
    id: 'propofol', name: 'Propofol 1-2 mg/kg IV (Sedación Inductora)', shortName: 'Propofol IV',
    category: 'Neurológico', emoji: '💊', roles: MED,
    incorrectFor: ['trauma', 'anaphylaxis', 'sepsis'],
    effects: [
      { vitalDeltas: { gcs: -8, hr: -10, bpSystolic: -25, rr: -10 }, message: '✅ Propofol inductivo. Sedación profunda. Hipotensión frecuente — fluido previo.' },
      { conditionId: 'trauma', vitalDeltas: { bpSystolic: -35, hr: 20 }, message: '❌ Propofol en shock hemorrágico: hipotensión grave. Usar ketamina.' },
    ],
  },
  {
    id: 'succinylcholine', name: 'Succinilcolina 1.5 mg/kg IV (RSI — Despolarizante)', shortName: 'Succinilcolina',
    category: 'Vía Aérea', emoji: '💉', roles: MED,
    incorrectFor: ['tce_grave', 'hs_bleed', 'torsades'],
    effects: [
      { vitalDeltas: { rr: 0 }, message: '✅ Succinilcolina 1.5mg/kg IV. Parálisis en 45-60s. Duración 8-10 min. Contraindicada si hiperpotasemia, quemados > 24h, enfermedades neuromusculares.' },
    ],
  },
  {
    id: 'rocuronium', name: 'Rocuronio 1.2 mg/kg IV (RSI — No Despolarizante)', shortName: 'Rocuronio',
    category: 'Vía Aérea', emoji: '💉', roles: MED,
    effects: [
      { vitalDeltas: { rr: 0 }, message: '✅ Rocuronio 1.2mg/kg IV. Parálisis en 60-90s. Duración 60 min. Reversible con sugammadex 16mg/kg.' },
    ],
  },
  {
    id: 'sugammadex', name: 'Sugammadex 16 mg/kg IV (Reversión Rocuronio)', shortName: 'Sugammadex',
    category: 'Vía Aérea', emoji: '🔬', roles: MED,
    effects: [
      { vitalDeltas: { rr: 8, spo2: 5 }, message: '✅ Sugammadex 16mg/kg IV. Reversión completa del bloqueo neuromuscular en 3 min.' },
    ],
  },

  // ══ ANTIBIÓTICOS ADICIONALES ═══════════════════════════════════════════
  {
    id: 'ceftriaxone', name: 'Ceftriaxona 2g IV (Meningitis / Sepsis / Neumonía)', shortName: 'Ceftriaxona 2g',
    category: 'Infección', emoji: '🦠', roles: ADV,
    correctFor: ['sepsis', 'status_epilepticus'],
    effects: [
      { conditionId: 'sepsis', vitalDeltas: { temp: -0.5, hr: -10 }, message: '✅ Ceftriaxona 2g IV. Cobertura gramnegativa. En meningitis: + ampicilina si > 50 años.' },
      { vitalDeltas: { temp: -0.4, hr: -8 }, message: '✅ Ceftriaxona 2g IV. Cobertura gramnegativa bacteriana amplia.' },
    ],
  },
  {
    id: 'amoxicillin_clav', name: 'Amoxicilina-Clavulánico 1.2g IV (Infección Leve-Mod)', shortName: 'Amoxi-Clav IV',
    category: 'Infección', emoji: '🦠', roles: ADV,
    correctFor: ['sepsis'],
    effects: [
      { conditionId: 'sepsis', vitalDeltas: { temp: -0.4, hr: -8 }, message: '✅ Amoxicilina-Clavulánico IV. Cobertura grampositivos + anaerobios. Adecuado en sepsis comunitaria leve-moderada.' },
    ],
  },

  // ══ ANTICOAGULACIÓN / HEMOSTASIA ADICIONAL ════════════════════════════
  {
    id: 'enoxaparin', name: 'Enoxaparina 1mg/kg SC / 0.5mg/kg IV (TEP/SCA)', shortName: 'Enoxaparina HBPM',
    category: 'Cardiovascular', emoji: '💊', roles: ADV,
    correctFor: ['tep', 'stemi_ant', 'stemi_inf', 'stemi_lat', 'afib_rvr'],
    incorrectFor: ['trauma', 'hs_bleed', 'eclampsia'],
    effects: [
      { conditionId: 'tep', vitalDeltas: { hr: -8, bpSystolic: 6 }, message: '✅ Enoxaparina 1mg/kg SC. HBPM en TEP no masivo. Efecto en 3-5h. Dos dosis al día.' },
      { conditionId: 'stemi_ant', vitalDeltas: { hr: -4 }, message: '✅ Enoxaparina en SCA. Anticoagulación puente hasta ICP.' },
      { conditionId: 'trauma', vitalDeltas: { hr: 12, bpSystolic: -15 }, message: '❌ CONTRAINDICADA en trauma hemorrágico activo.' },
    ],
  },
  {
    id: 'ticagrelor', name: 'Ticagrelor 180mg VO (Doble Antiagregación — SCA)', shortName: 'Ticagrelor 180mg',
    category: 'Cardiovascular', emoji: '💊', roles: ADV,
    correctFor: ['stemi_ant', 'stemi_inf', 'stemi_lat', 'lbbb_new'],
    incorrectFor: ['stroke', 'hs_bleed', 'trauma'],
    effects: [
      { vitalDeltas: { hr: -4 }, message: '✅ Ticagrelor 180mg VO. Doble antiagregación con AAS. No triturar. Preferido a clopidogrel en SCA.' },
    ],
  },
  {
    id: 'clopidogrel', name: 'Clopidogrel 300-600mg VO (Alternativa Ticagrelor)', shortName: 'Clopidogrel',
    category: 'Cardiovascular', emoji: '💊', roles: ADV,
    correctFor: ['stemi_ant', 'stemi_inf', 'stemi_lat'],
    incorrectFor: ['hs_bleed', 'trauma'],
    effects: [
      { vitalDeltas: { hr: -3 }, message: '✅ Clopidogrel 600mg VO. Antiagregante P2Y12. Alternativa si ticagrelor contraindicado.' },
    ],
  },
  {
    id: 'vitamin_k', name: 'Vitamina K1 10mg IV Lenta (Anticoagulantes Orales)', shortName: 'Vitamina K1 IV',
    category: 'Hemostasia', emoji: '🩸', roles: ADV,
    correctFor: ['hs_bleed', 'trauma'],
    effects: [
      { vitalDeltas: { hr: -6, bpSystolic: 8 }, message: '✅ Vitamina K1 10mg IV. Reversión anticoagulación oral (AVK). Efecto en 6-12h. Complementar con PFC o CCP si urgente.' },
    ],
  },
  {
    id: 'idarucizumab', name: 'Idarucizumab 5g IV (Reversión Dabigatrán)', shortName: 'Idarucizumab',
    category: 'Hemostasia', emoji: '🧪', roles: MED,
    correctFor: ['hs_bleed', 'trauma'],
    effects: [
      { vitalDeltas: { hr: -8, bpSystolic: 10 }, message: '✅ Idarucizumab 5g IV. Reversión completa de dabigatrán en 5 min. Para sangrado grave o cirugía urgente.' },
    ],
  },

  // ══ CONTROL FRECUENCIA CARDÍACA ════════════════════════════════════════
  {
    id: 'digoxin', name: 'Digoxina 0.5mg IV + 0.25mg a las 4h (FA Crónica)', shortName: 'Digoxina IV',
    category: 'Cardiovascular', emoji: '💊', roles: ADV,
    correctFor: ['afib_rvr', 'flutter'],
    incorrectFor: ['vt_pulse', 'torsades', 'bradycardia_symptomatic'],
    effects: [
      { conditionId: 'afib_rvr', vitalDeltas: { hr: -30, bpSystolic: 5 }, message: '✅ Digoxina IV. Control de FC en FA. Inicio efecto 1-2h. Segunda elección tras betabloqueantes.' },
      { conditionId: 'flutter', vitalDeltas: { hr: -40 }, message: '✅ Digoxina en flutter. Menos eficaz que betabloqueante. Complementar.' },
    ],
  },
  {
    id: 'verapamil', name: 'Verapamilo 5mg IV Lento (3 min) — Repetir 10mg', shortName: 'Verapamilo IV',
    category: 'Cardiovascular', emoji: '💊', roles: ADV,
    correctFor: ['svt', 'afib_rvr', 'flutter'],
    incorrectFor: ['vt_pulse', 'bradycardia_symptomatic', 'epoc_exacerbation', 'eap'],
    effects: [
      { conditionId: 'svt', probability: 0.70, newRhythm: 'normal', newState: 'improving', vitalDeltas: { hr: -100, bpSystolic: 10 }, message: '✅ Verapamilo IV: TSV terminada. Contraindicado en TV.' },
      { conditionId: 'svt', probability: 0.30, vitalDeltas: { hr: -40 }, message: '⚠ Respuesta parcial a verapamilo. Repetir 10mg o cardioversión.' },
      { conditionId: 'afib_rvr', vitalDeltas: { hr: -40, bpSystolic: -10 }, message: '✅ Verapamilo en FA. Control de FC. Atención a la hipotensión.' },
      { conditionId: 'vt_pulse', vitalDeltas: { hr: -10, bpSystolic: -30 }, message: '❌ CONTRAINDICADO en TV. Puede provocar colapso hemodinámico.' },
    ],
  },

  // ══ BRONCODILATADORES / RESPIRATORIO ADICIONAL ════════════════════════
  {
    id: 'ipratropium', name: 'Ipratropio Nebulizado 0.5mg (+ Salbutamol)', shortName: 'Ipratropio Neb.',
    category: 'Respiratorio', emoji: '💨', roles: ADV,
    correctFor: ['epoc_exacerbation', 'respiratory_distress'],
    effects: [
      { conditionId: 'epoc_exacerbation', vitalDeltas: { rr: -10, spo2: 6, hr: 8 }, newState: 'improving', message: '✅ Ipratropio neb. + salbutamol. Triple broncodilatación. Primera línea en EPOC agudo.' },
      { conditionId: 'respiratory_distress', vitalDeltas: { rr: -7, spo2: 5 }, message: '✅ Ipratropio neb. en asma. Añadir a salbutamol en crisis moderada-grave.' },
    ],
  },
  {
    id: 'salbutamol_iv', name: 'Salbutamol 250 mcg IV Lento (Asma Grave)', shortName: 'Salbutamol IV',
    category: 'Respiratorio', emoji: '💉', roles: MED,
    correctFor: ['respiratory_distress'],
    incorrectFor: ['afib_rvr', 'svt', 'torsades'],
    effects: [
      { conditionId: 'respiratory_distress', vitalDeltas: { rr: -14, spo2: 9, hr: 25 }, newState: 'improving', message: '✅ Salbutamol IV en asma casi fatal. Broncodilatación potente. Vigilar taquicardia.' },
    ],
  },
  {
    id: 'aminophylline', name: 'Aminofilina 5mg/kg IV Lenta + Infusión 0.5mg/kg/h', shortName: 'Aminofilina IV',
    category: 'Respiratorio', emoji: '💊', roles: MED,
    correctFor: ['respiratory_distress', 'epoc_exacerbation'],
    effects: [
      { conditionId: 'respiratory_distress', vitalDeltas: { rr: -8, spo2: 5, hr: 18 }, message: '✅ Aminofilina IV. Broncodilatación adicional. Margen terapéutico estrecho.' },
      { conditionId: 'epoc_exacerbation', vitalDeltas: { rr: -6, spo2: 4, hr: 15 }, message: '✅ Aminofilina en EPOC. Uso controvertido — solo si sin respuesta a broncodilatadores inhalados.' },
    ],
  },

  // ══ ANTÍDOTOS ESPECIALES ═══════════════════════════════════════════════
  {
    id: 'activated_charcoal', name: 'Carbón Activado 50g VO/SNG (< 1h Ingesta)', shortName: 'Carbón Activado',
    category: 'Antídotos', emoji: '⚫', roles: ADV,
    incorrectFor: ['opioid_toxicity', 'cardiac_arrest_vf', 'tce_grave'],
    effects: [
      { vitalDeltas: { hr: -6, gcs: 0 }, message: '✅ Carbón activado 50g. Reduce absorción del tóxico. Solo si < 1h ingesta y GCS > 12 con reflejos de protección.' },
    ],
  },
  {
    id: 'n_acetylcysteine', name: 'N-Acetilcisteína 150mg/kg IV (Intox. Paracetamol)', shortName: 'NAC IV',
    category: 'Antídotos', emoji: '🧪', roles: MED,
    effects: [
      { vitalDeltas: { hr: -8, temp: -0.4 }, message: '✅ N-Acetilcisteína IV. Repone glutatión hepático. Eficaz si < 8-10h de ingesta. Reacción anafilactoide posible.' },
    ],
  },
  {
    id: 'hydroxocobalamin', name: 'Hidroxocobalamina 5g IV (Intoxicación por Cianuro)', shortName: 'Hidroxocobalamina',
    category: 'Antídotos', emoji: '🔴', roles: MED,
    effects: [
      { vitalDeltas: { gcs: 3, hr: -12, spo2: 8 }, newState: 'improving', message: '✅ Hidroxocobalamina 5g IV. Antídoto de elección en intoxicación por cianuro (humo incendio). Piel y orina roja.' },
    ],
  },
  {
    id: 'thiamine', name: 'Tiamina 100mg IV / IM (Encefalopatía Wernicke)', shortName: 'Tiamina 100mg',
    category: 'Antídotos', emoji: '💊', roles: ADV,
    effects: [
      { vitalDeltas: { gcs: 2 }, message: '✅ Tiamina 100mg IV. Prevenir encefalopatía Wernicke. SIEMPRE antes de glucosa en alcohólicos / desnutridos.' },
    ],
  },
  {
    id: 'flumazenil', name: 'Flumazenil 0.2mg IV (Repetir c/60s hasta 1mg)', shortName: 'Flumazenil IV',
    category: 'Antídotos', emoji: '🔬', roles: ADV,
    effects: [
      { vitalDeltas: { gcs: 5, rr: 8, hr: 10 }, message: '✅ Flumazenil IV. Reversión de sedación por benzodiacepinas. Riesgo convulsiones en epilépticos. Duración corta — vigilar resedación.' },
    ],
  },
  {
    id: 'oxytocin', name: 'Oxitocina 10-40 UI IV/IM (HPP — Hemorragia Postparto)', shortName: 'Oxitocina IV',
    category: 'Hemostasia', emoji: '💉', roles: ADV,
    effects: [
      { vitalDeltas: { hr: -12, bpSystolic: 8 }, message: '✅ Oxitocina IV. Uterotónico de primera línea en HPP. Contracción uterina en 1-2 min.' },
    ],
  },

  // ══ TRAUMA TÉRMICO ═════════════════════════════════════════════════════
  {
    id: 'rewarming', name: 'Recalentamiento Activo Externo/Interno', shortName: 'Recalentamiento',
    category: 'Trauma', emoji: '🔥', roles: ADV,
    correctFor: ['hypothermia'],
    effects: [
      { conditionId: 'hypothermia', vitalDeltas: { temp: 1.5, hr: 12, bpSystolic: 15 }, newState: 'improving', message: '✅ Recalentamiento activo. Temperatura ascendiendo 0.5-1°C por hora.' },
    ],
  },

  // ══ ANALGESIA / ANTITÉRMICOS / ANTIEMÉTICOS ════════════════════════════
  {
    id: 'paracetamol', name: 'Paracetamol 1g IV / 1g VO', shortName: 'Paracetamol',
    category: 'Neurológico', emoji: '💊', roles: ALL,
    correctFor: ['sepsis', 'trauma', 'tce_grave'],
    effects: [
      { vitalDeltas: { temp: -0.8, hr: -10 }, message: '✅ Paracetamol 1g. Antipirético y analgésico suave. Sin efecto antiagregante.' },
      { conditionId: 'sepsis', vitalDeltas: { temp: -1.0, hr: -12 }, message: '✅ Paracetamol IV en sepsis febril. Reducción de la fiebre.' },
    ],
  },
  {
    id: 'ketorolac', name: 'Ketorolac 30mg IM / 15-30mg IV', shortName: 'Ketorolac',
    category: 'Neurológico', emoji: '💊', roles: ADV,
    incorrectFor: ['trauma', 'tce_grave', 'hs_bleed'],
    effects: [
      { vitalDeltas: { hr: -10, bpSystolic: -6 }, message: '✅ Ketorolac. AINE parenteral potente. Analgesia eficaz sin depresión respiratoria.' },
      { conditionId: 'trauma', vitalDeltas: { hr: 8, bpSystolic: -10 }, message: '⚠ Ketorolac en trauma: riesgo hemorragia por efecto antiagregante. Preferir paracetamol.' },
    ],
  },
  {
    id: 'ondansetron', name: 'Ondansetrón 4mg IV / 8mg IM', shortName: 'Ondansetrón',
    category: 'Neurológico', emoji: '💊', roles: ADV,
    effects: [
      { message: '✅ Ondansetrón 4mg IV. Antiemético 5-HT3. Efecto en 5-10 min. Sin efectos hemodinámicos significativos.' },
    ],
  },
  {
    id: 'metoclopramide', name: 'Metoclopramida 10mg IV / IM', shortName: 'Metoclopramida',
    category: 'Neurológico', emoji: '💊', roles: ADV,
    incorrectFor: ['stroke', 'status_epilepticus'],
    effects: [
      { message: '✅ Metoclopramida 10mg IV. Antiemético + procinético. Precaución en neurológicos (riesgo distonía).' },
    ],
  },

  // ══ HTA — ANTIHIPERTENSIVOS ADICIONALES ════════════════════════════════
  {
    id: 'captopril_sl', name: 'Captopril 25mg Sublingual', shortName: 'Captopril SL',
    category: 'Cardiovascular', emoji: '💊', roles: MED,
    correctFor: ['hypertensive_crisis'],
    incorrectFor: ['sepsis', 'anaphylaxis', 'cardiac_arrest_pea'],
    effects: [
      { conditionId: 'hypertensive_crisis', vitalDeltas: { bpSystolic: -30, bpDiastolic: -16 }, message: '✅ Captopril SL 25mg. TA descendiendo gradualmente en 30-60 min (IECA). Control suave.' },
    ],
  },
  {
    id: 'nifedipine_sl', name: 'Nifedipino 10mg VO / Morder y tragar', shortName: 'Nifedipino 10mg',
    category: 'Cardiovascular', emoji: '💊', roles: MED,
    correctFor: ['hypertensive_crisis'],
    incorrectFor: ['stemi_ant', 'stemi_inf', 'bradycardia_symptomatic'],
    effects: [
      { conditionId: 'hypertensive_crisis', vitalDeltas: { bpSystolic: -35, bpDiastolic: -18, hr: 14 }, message: '✅ Nifedipino 10mg VO. TA descendiendo rápido. Puede causar taquicardia refleja. Vigilar hipotensión.' },
    ],
  },
  {
    id: 'hydralazine', name: 'Hidralazina 10-20mg IV lenta (Eclampsia / HTA grave)', shortName: 'Hidralazina IV',
    category: 'Cardiovascular', emoji: '💊', roles: MED,
    correctFor: ['hypertensive_crisis', 'eclampsia'],
    effects: [
      { conditionId: 'hypertensive_crisis', vitalDeltas: { bpSystolic: -40, bpDiastolic: -22, hr: 18 }, message: '✅ Hidralazina IV. Vasodilatación arterial directa. Inicio 10-20 min. Taquicardia refleja posible.' },
      { conditionId: 'eclampsia', vitalDeltas: { bpSystolic: -35, bpDiastolic: -20, hr: 16 }, message: '✅ Hidralazina IV en eclampsia. Control TA seguro en embarazo.' },
    ],
  },

  // ══ ANTÍDOTOS ADICIONALES ═══════════════════════════════════════════════
  {
    id: 'oral_glucose', name: 'Glucosa Oral — Zumo / Azúcar / Gel (Si Consciente)', shortName: 'Glucosa Oral',
    category: 'Antídotos', emoji: '🍬', roles: ALL,
    correctFor: ['hypoglycemia'],
    effects: [
      { conditionId: 'hypoglycemia', vitalDeltas: { glucose: 45, gcs: 2, hr: -10 }, message: '✅ Glucosa oral. Glucemia subiendo en 10-15 min. Solo si GCS ≥ 13 y puede tragar.' },
    ],
  },
  {
    id: 'antihistamine', name: 'Dexclorfeniramina 5mg IV / Difenhidramina 50mg IM', shortName: 'Antihistamínico',
    category: 'Antídotos', emoji: '💊', roles: ADV,
    correctFor: ['anaphylaxis'],
    effects: [
      { conditionId: 'anaphylaxis', vitalDeltas: { rr: -3, hr: -8 }, message: '⚠ Antihistamínico IV. Adjunto en anafilaxia — NO sustituye a adrenalina IM como primer tratamiento.' },
    ],
  },
  {
    id: 'calcium_chloride', name: 'Cloruro Cálcico 1g IV (Hiperpotasemia / BCC OD)', shortName: 'CaCl2 IV',
    category: 'Antídotos', emoji: '🧪', roles: MED,
    correctFor: ['cardiac_arrest_pea'],
    effects: [
      { vitalDeltas: { hr: 10, bpSystolic: 14 }, message: '✅ Cloruro cálcico 1g IV. Estabilización de membrana cardíaca en hiperpotasemia o intoxicación por calcioantagonistas.' },
    ],
  },
  {
    id: 'sodium_bicarbonate', name: 'Bicarbonato Sódico 1 mEq/kg IV (Acidosis / TCA)', shortName: 'Bicarbonato IV',
    category: 'Antídotos', emoji: '🧪', roles: MED,
    correctFor: ['cardiac_arrest_pea', 'dka'],
    incorrectFor: ['epoc_exacerbation'],
    effects: [
      { conditionId: 'dka', vitalDeltas: { rr: -4, hr: -8 }, message: '⚠ Bicarbonato en CAD: solo si pH < 7.0. Riesgo paradójico si se administra precozmente.' },
      { conditionId: 'cardiac_arrest_pea', vitalDeltas: { hr: 6, etco2: 4 }, message: '✅ Bicarbonato IV en PCR: útil en acidosis metabólica severa o hiperpotasemia como causa de PCR.' },
      { vitalDeltas: { rr: -3, hr: -5 }, message: '✅ Bicarbonato IV. Corrección alcalosis sistémica. Valorar gasto gasométrico.' },
    ],
  },
  {
    id: 'vasopressin', name: 'Vasopresina 40 UI IV — PCR Refractaria', shortName: 'Vasopresina IV',
    category: 'Cardiovascular', emoji: '💉', roles: MED,
    correctFor: ['cardiac_arrest_vf', 'cardiac_arrest_asystole', 'cardiac_arrest_pea'],
    effects: [
      { conditionId: 'cardiac_arrest_pea', vitalDeltas: { etco2: 7, bpSystolic: 14, hr: 8 }, message: '✅ Vasopresina 40 UI IV. Vasoconstrictor potente en PCR refractaria — alternativa/complemento a adrenalina.' },
      { conditionId: 'cardiac_arrest_vf', vitalDeltas: { etco2: 6 }, message: '✅ Vasopresina en FV refractaria. Mantiene perfusión coronaria entre ciclos de RCP.' },
      { conditionId: 'cardiac_arrest_asystole', vitalDeltas: { etco2: 5 }, message: '✅ Vasopresina en asistolia. Efecto vasoconstrictor sin taquicardia adicional.' },
    ],
  },

  // ══ CORTICOSTEROIDES ═══════════════════════════════════════════════════
  {
    id: 'hydrocortisone', name: 'Hidrocortisona 200mg IV (Shock Séptico / Adrenal)', shortName: 'Hidrocortisona',
    category: 'Respiratorio', emoji: '💊', roles: ADV,
    correctFor: ['sepsis', 'anaphylaxis', 'epoc_exacerbation', 'respiratory_distress'],
    effects: [
      { conditionId: 'sepsis', vitalDeltas: { bpSystolic: 18, hr: -12, temp: -0.5 }, message: '✅ Hidrocortisona 200mg IV en shock séptico refractario a vasopresores. Efecto en 24-48h.' },
      { conditionId: 'anaphylaxis', vitalDeltas: { rr: -5, hr: -6 }, message: '✅ Hidrocortisona IV en anafilaxia. Previene reacciones bifásicas tardías. No sustituye adrenalina.' },
      { conditionId: 'epoc_exacerbation', vitalDeltas: { rr: -5, spo2: 4 }, message: '✅ Hidrocortisona IV en EPOC. Acorta duración de exacerbación. Efecto completo en 4-6h.' },
    ],
  },
  {
    id: 'dexamethasone', name: 'Dexametasona 8-16mg IV / IM', shortName: 'Dexametasona IV',
    category: 'Respiratorio', emoji: '💊', roles: ADV,
    correctFor: ['tce_grave', 'hs_bleed', 'anaphylaxis', 'ped_croup', 'sepsis'],
    effects: [
      { conditionId: 'tce_grave', vitalDeltas: { gcs: 1 }, message: '⚠ Dexametasona en TCE: NO indicada en TCE aislado (aumenta mortalidad). Solo en HTIC tumoral.' },
      { conditionId: 'anaphylaxis', vitalDeltas: { rr: -5, hr: -8 }, message: '✅ Dexametasona IV en anafilaxia. Mayor potencia y duración que hidrocortisona.' },
      { conditionId: 'ped_croup', vitalDeltas: { rr: -15, spo2: 7 }, newState: 'improving', message: '✅ Dexametasona 0.6 mg/kg en croup. Reducción estridor en 30-60 min. Tratamiento de elección.' },
    ],
  },

  // ══ INSULINA SC (HIPERGLUCEMIA SIN CAD) ═══════════════════════════════
  {
    id: 'insulin_rapid_sc', name: 'Insulina Rápida SC — Corrección Hiperglucemia', shortName: 'Insulina SC',
    category: 'Endocrinológico', emoji: '💉', roles: MED,
    effects: [
      { vitalDeltas: { glucose: -60 }, message: '✅ Insulina rápida SC. Glucemia descendiendo en 1-2h. Vigilar hipoglucemia reactiva.' },
    ],
  },
  {
    id: 'glucose_gel_buccal', name: 'Glucogel / Azúcar Bucal (Sin vía IV)', shortName: 'Glucogelr Bucal',
    category: 'Endocrinológico', emoji: '🍯', roles: ALL,
    correctFor: ['hypoglycemia'],
    effects: [
      { conditionId: 'hypoglycemia', vitalDeltas: { glucose: 30, gcs: 1 }, message: '✅ Glucogelr bucal. Absorción transmucosa si semiconsciente. Efecto en 10-15 min. Complementar con glucosa IV.' },
    ],
  },
];

export const interventionCategories = [...new Set(interventions.map(i => i.category))];
export const getInterventionById = (id: string) => interventions.find(i => i.id === id);
