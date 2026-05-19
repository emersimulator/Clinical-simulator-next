/**
 * Random but clinically realistic patient histories for each condition.
 * The examinee sees this on the tablet to contextualise the case without
 * knowing the final diagnosis.
 */

export interface ClinicalHistory {
  motivo: string;       // Chief complaint as presented by patient/bystander
  evolucion: string;    // How/when it started
  antecedentes: string[]; // Past medical history
  medicacion: string[];   // Current medications
  alergias: string;       // Drug/food allergies
  otros?: string;         // Additional relevant info (social, obs, etc.)
}

type HistoryBank = ClinicalHistory[];

const histories: Record<string, HistoryBank> = {

  // ── CARDIAC ARREST ──────────────────────────────────────────────────────
  cardiac_arrest_vf: [
    {
      motivo: 'Pérdida brusca de conciencia presenciada por familiar',
      evolucion: 'Se encontraba viendo la televisión cuando colapsó de forma súbita. Familiar refiere que no responde y que no observa respiración.',
      antecedentes: ['Cardiopatía isquémica (IAM hace 4 años)', 'HTA', 'DLP', 'DM tipo 2', 'Exfumador 30 paquetes/año'],
      medicacion: ['Atorvastatina 40 mg', 'Ramipril 10 mg', 'Metformina 850 mg', 'AAS 100 mg', 'Bisoprolol 5 mg'],
      alergias: 'No conocidas',
    },
    {
      motivo: 'Colapso presenciado en la vía pública',
      evolucion: 'Testigos refieren que el paciente iba caminando cuando cayó al suelo sin previo aviso. Estaba pálido y sin pulso cuando llegaron los primeros respondedores.',
      antecedentes: ['Miocardiopatía dilatada (FE 30%)', 'FA crónica anticoagulada', 'Insuficiencia cardíaca (CF III)'],
      medicacion: ['Acenocumarol', 'Furosemida 40 mg', 'Carvedilol 12.5 mg', 'Espironolactona 25 mg', 'Digoxina 0.125 mg'],
      alergias: 'Penicilina (exantema)',
    },
    {
      motivo: 'Colapso durante esfuerzo en gimnasio',
      evolucion: 'Paciente realizando ejercicio intenso en cinta rodante cuando presenta colapso súbito. Testigos iniciaron RCP inmediatamente. DAE disponible en el centro.',
      antecedentes: ['HTA mal controlada', 'Hipertrofia ventricular izquierda (ECG previo)', 'Antecedente familiar de muerte súbita (hermano, 48 años)'],
      medicacion: ['Amlodipino 10 mg', 'Losartán 100 mg'],
      alergias: 'No conocidas',
      otros: 'Deportista habitual. Última revisión médica hace 3 años.',
    },
  ],

  cardiac_arrest_pea: [
    {
      motivo: 'Encontrado inconsciente en domicilio',
      evolucion: 'Familiar lo encuentra inconsciente en el baño. Antecedentes de dolor torácico en las últimas 48 h que el paciente no consultó. Tiempo de no-flujo desconocido.',
      antecedentes: ['EPOC grave (FEV1 38%)', 'DM tipo 2', 'Obesidad IMC 38', 'HTA'],
      medicacion: ['Tiotropio 18 mcg inhalado', 'Salmeterol/Fluticasona', 'Metformina 1 g', 'Enalapril 20 mg'],
      alergias: 'AINEs (broncoespasmo)',
    },
    {
      motivo: 'PCR en UCI tras procedimiento invasivo',
      evolucion: 'Paciente postoperatorio de cirugía abdominal mayor. Presenta desaturación progresiva y después pérdida de pulso. Personal médico presente en el momento.',
      antecedentes: ['Neoplasia de colon operada', 'HTA', 'Insuficiencia renal crónica (ERC G3)'],
      medicacion: ['Morfina IV PCA', 'Enoxaparina 40 mg s.c.', 'Omeprazol 40 mg IV'],
      alergias: 'Contraste yodado (urticaria)',
    },
  ],

  cardiac_arrest_asystole: [
    {
      motivo: 'PCR en paciente con patología terminal',
      evolucion: 'Paciente con neoplasia avanzada en cuidados paliativos. Presentó deterioro respiratorio progresivo en las últimas horas y después parada cardiorrespiratoria.',
      antecedentes: ['Neoplasia de pulmón estadio IV con metástasis hepáticas', 'EPOC', 'Pérdida de 12 kg en 3 meses'],
      medicacion: ['Morfina SC (parche 75 mcg/h)', 'Dexametasona 4 mg', 'Midazolam 15 mg SC/24h'],
      alergias: 'No conocidas',
    },
    {
      motivo: 'PCR en paciente de 83 años institucionalizado',
      evolucion: 'Residente de centro sociosanitario encontrado sin respuesta en su habitación. Llevaba varias horas sin ser visto. Tiempo de parada indeterminado.',
      antecedentes: ['Demencia avanzada (GDS 6)', 'Fibrilación auricular', 'Insuficiencia cardíaca', 'HTA', 'DM tipo 2'],
      medicacion: ['Digoxina 0.125 mg', 'Furosemida 40 mg', 'Quetiapina 25 mg', 'Ramipril 5 mg'],
      alergias: 'No conocidas',
    },
  ],

  // ── SÍNDROMES CORONARIOS ─────────────────────────────────────────────────
  stemi_ant: [
    {
      motivo: 'Dolor torácico opresivo intenso de 90 minutos de evolución',
      evolucion: 'Inicio brusco en reposo. Dolor de carácter opresivo ("como si me aplastara el pecho"), irradiado a brazo izquierdo y mandíbula. Acompañado de sudoración fría, náuseas y sensación de muerte inminente.',
      antecedentes: ['HTA de 15 años de evolución', 'DLP', 'DM tipo 2', 'Fumador activo 2 paquetes/día', 'Obesidad IMC 34'],
      medicacion: ['Metformina 850 mg c/12h', 'Atorvastatina 20 mg', 'Amlodipino 10 mg'],
      alergias: 'No conocidas',
      otros: 'Refiere episodios previos de angina de esfuerzo no estudiados.',
    },
    {
      motivo: 'Dolor torácico en trabajador de mediana edad',
      evolucion: 'Aparece mientras realizaba trabajo físico moderado. Persiste en reposo. Compañeros notan palidez y diaforesis. Ha tardado 2 horas en solicitar asistencia.',
      antecedentes: ['Exfumador (5 años)', 'HTA leve no tratada', 'Padre fallecido de IAM a los 55 años'],
      medicacion: ['Ibuprofeno ocasional'],
      alergias: 'No conocidas',
    },
  ],

  stemi_inf: [
    {
      motivo: 'Epigastralgia intensa con vómitos y mareo',
      evolucion: 'El paciente acude pensando en un cuadro digestivo. Describe dolor en epigastrio e hipocondrio derecho desde hace 2 horas, con náuseas y 3 vómitos. Está sudoroso y refiere palpitaciones lentas.',
      antecedentes: ['DM tipo 2 (mal controlada, Hb A1c 9.2%)', 'HTA', 'Neuropatía diabética', 'Exfumador'],
      medicacion: ['Insulina glargina 28 U nocturna', 'Metformina 1 g', 'Ramipril 10 mg', 'Gabapentina 300 mg'],
      alergias: 'No conocidas',
      otros: 'La DM puede enmascarar el dolor torácico clásico (presentación atípica frecuente).',
    },
    {
      motivo: 'Mareo, bradicardia y sensación de desvanecimiento',
      evolucion: 'Inicio brusco hace 1 hora. Refiere molestia dorsal y en hombro derecho. No lo identifica como dolor torácico. Presenta bradicardia sinusal en el monitor.',
      antecedentes: ['Cardiopatía valvular (estenosis aórtica leve)', 'HTA', 'DLP'],
      medicacion: ['Atorvastatina 40 mg', 'Enalapril 10 mg'],
      alergias: 'Aspirina (intolerancia GI)',
    },
  ],

  stemi_lat: [
    {
      motivo: 'Dolor precordial con irradiación a brazo izquierdo',
      evolucion: 'Presentación clásica en mujer de mediana edad. Inició hace 3 horas mientras dormía. Asocia disnea de novo y sensación de palpitaciones.',
      antecedentes: ['Menopausia a los 48 años', 'Tabaquismo 1 paquete/día desde los 20 años', 'Hipercolesterolemia familiar', 'Antecedente familiar de muerte súbita'],
      medicacion: ['Simvastatina 40 mg', 'THS (parche estradiol)'],
      alergias: 'Penicilina',
    },
  ],

  // ── ARRITMIAS ─────────────────────────────────────────────────────────────
  svt: [
    {
      motivo: 'Palpitaciones rápidas y regulares de inicio brusco',
      evolucion: 'La paciente describe "corazón disparado" con inicio exacto (estaba leyendo). Episodio similar hace 2 años resuelto espontáneamente. Actualmente lleva 45 minutos con la taquicardia.',
      antecedentes: ['Sin cardiopatía conocida', 'Ansiedad tratada', 'Hipertiroidismo hace 5 años (actualmente eutiroidea)'],
      medicacion: ['Sertralina 50 mg', 'Alprazolam 0.25 mg'],
      alergias: 'No conocidas',
      otros: 'Refiere consumo ocasional de café (5-6 cafés/día) y poco sueño en los últimos días.',
    },
    {
      motivo: 'Palpitaciones con mareo y debilidad',
      evolucion: 'Inicio brusco hace 1 hora. Síncope previo de segundos hace 6 meses no estudiado. Actualmente mantiene conciencia pero refiere que "casi se cae".',
      antecedentes: ['HTA leve', 'Síndrome de Wolff-Parkinson-White diagnosticado de niño (no ablacionado)'],
      medicacion: ['Amlodipino 5 mg'],
      alergias: 'No conocidas',
    },
  ],

  vt_pulse: [
    {
      motivo: 'Palpitaciones y presíncope en paciente con cardiopatía',
      evolucion: 'Aparece en reposo. Paciente refiere "latidos muy rápidos y fuertes". Se siente mareado y con presión en el pecho. Pareja llama a emergencias porque lo ve pálido.',
      antecedentes: ['Miocardiopatía dilatada isquémica (FE 25%)', 'TV previa tratada con DAI (2 descargas previas)', 'IC CF III', 'HTA', 'DM tipo 2'],
      medicacion: ['Amiodarona 200 mg', 'Carvedilol 25 mg', 'Furosemida 80 mg', 'Espironolactona 50 mg', 'Sacubitrilo/valsartán'],
      alergias: 'No conocidas',
    },
  ],

  torsades: [
    {
      motivo: 'Síncopes repetidos y palpitaciones en paciente polimedicado',
      evolucion: 'Tres episodios de pérdida de conciencia breve en las últimas 8 horas. Recuperación espontánea tras segundos. Entre episodios el paciente está bien.',
      antecedentes: ['QT largo congénito no diagnosticado', 'Depresión mayor', 'Gastroenteritis aguda con vómitos en los últimos 2 días (probable hipopotasemia)'],
      medicacion: ['Haloperidol 5 mg (iniciado hace 1 semana)', 'Amitriptilina 50 mg', 'Metoclopramida 10 mg (iniciado ayer)'],
      alergias: 'No conocidas',
      otros: 'Ingesta oral reducida. ECG previo con QTc 510 ms no valorado.',
    },
  ],

  flutter: [
    {
      motivo: 'Palpitaciones persistentes de 12 horas de evolución',
      evolucion: 'Inicio gradual. El paciente nota el corazón "acelerado pero regular". No ha tenido episodios previos. Asocia ligera dificultad respiratoria al esfuerzo.',
      antecedentes: ['HTA de 20 años de evolución', 'EPOC moderado (FEV1 58%)', 'Apnea del sueño (CPAP nocturna)', 'Obesidad IMC 36'],
      medicacion: ['Indacaterol/Glicopirronio inhalado', 'Losartán 100 mg', 'Omeprazol 20 mg'],
      alergias: 'No conocidas',
    },
  ],

  afib_rvr: [
    {
      motivo: 'Palpitaciones irregulares con disnea de 6 horas',
      evolucion: 'Paciente con FA conocida que nota "el corazón muy revuelto" más que de costumbre. Presenta mayor disnea que la basal y dos episodios de mareo. No hay dolor torácico.',
      antecedentes: ['FA persistente anticoagulada', 'HTA', 'Enfermedad renal crónica G3', 'Tirotoxicosis hace 10 años'],
      medicacion: ['Rivaroxabán 20 mg', 'Bisoprolol 10 mg', 'Enalapril 20 mg', 'Amlodipino 5 mg'],
      alergias: 'Contraste yodado',
    },
    {
      motivo: 'FA de novo con frecuencia ventricular rápida',
      evolucion: 'Primera vez que el paciente presenta FA. Inicia como palpitaciones irregulares y va empeorando. Está muy nervioso y refiere "sentir el corazón en la garganta".',
      antecedentes: ['Hipertiroidismo recién diagnosticado (TSH suprimida)', 'Sin cardiopatía estructural conocida', 'Bebedor moderado'],
      medicacion: ['Metimazol 30 mg (inicio reciente)', 'Propranolol 40 mg'],
      alergias: 'No conocidas',
    },
  ],

  bradycardia_symptomatic: [
    {
      motivo: 'Síncope con traumatismo craneal leve y bradicardia en el monitor',
      evolucion: 'Paciente encuentra tirado en el baño por familiar. Breve pérdida de conciencia. Refiere mareos y debilidad durante toda la mañana. Monitor muestra pulso lento.',
      antecedentes: ['Cardiopatía isquémica con antecedente de IAM inferior (hace 8 años)', 'BAV de 1er grado en ECG previo', 'HTA', 'DM tipo 2'],
      medicacion: ['Metoprolol 100 mg (dosis doble ayer por error)', 'Verapamilo 120 mg', 'Metformina 1 g', 'AAS 100 mg'],
      alergias: 'No conocidas',
      otros: 'Posible causa farmacológica. Revisar medicación.',
    },
    {
      motivo: 'Mareo, debilidad y pulso muy lento en paciente de 79 años',
      evolucion: 'Proceso gradual de 48 horas. El paciente se siente "sin energía" y nota el corazón lento. Esta mañana casi se cae al levantarse. Hijo le toma el pulso y cuenta 32 latidos por minuto.',
      antecedentes: ['Enfermedad del nodo sinusal (diagnóstico reciente)', 'HTA', 'Insuficiencia cardíaca leve', 'Sin marcapasos'],
      medicacion: ['Digoxina 0.25 mg', 'Amiodarona 200 mg', 'Furosemida 40 mg'],
      alergias: 'No conocidas',
    },
  ],

  // ── INSUFICIENCIA CARDÍACA / PULMONAR ────────────────────────────────────
  eap: [
    {
      motivo: 'Disnea intensa de madrugada que obliga a sentarse',
      evolucion: 'El paciente se despertó hace 2 horas con sensación de ahogo. Ha dormido con 3 almohadas porque en posición horizontal se ahoga. Presenta tos con esputo rosado. Muy ansioso.',
      antecedentes: ['Insuficiencia cardíaca sistólica (FE 35%)', 'HTA mal controlada', 'FA crónica', 'DLP', 'Infarto previo (hace 6 años)'],
      medicacion: ['Furosemida 40 mg (sin tomar en 3 días)', 'Ramipril 10 mg', 'Carvedilol 25 mg', 'Espironolactona 50 mg', 'Apixabán 5 mg'],
      alergias: 'No conocidas',
      otros: 'Refiere ingesta elevada de sal y abandono del diurético esta semana.',
    },
    {
      motivo: 'Dificultad respiratoria progresiva en paciente hipertenso no controlado',
      evolucion: 'Lleva 4 días con "falta de aire" que ha ido empeorando. Hoy no puede hablar sin parar. Tiene los pies muy hinchados y no orina bien desde ayer.',
      antecedentes: ['Crisis hipertensiva previa hace 2 años', 'HTA severa (TAS habitual 180-200 mmHg)', 'Sin tratamiento regular'],
      medicacion: ['Ninguna (mal cumplidor)'],
      alergias: 'Sulfonamidas',
    },
  ],

  lbbb_new: [
    {
      motivo: 'Dolor torácico con BCRIHH de nueva aparición en ECG',
      evolucion: 'Dolor opresivo retroesternal de 2 horas con irradiación a brazo izquierdo. Disnea asociada. ECG realizado en urgencias muestra BCRIHH no presente en ECG de hace 6 meses.',
      antecedentes: ['HTA', 'DLP', 'Fumador 20 paquetes/año', 'Antecedente familiar de cardiopatía'],
      medicacion: ['Atorvastatina 20 mg', 'Amlodipino 5 mg'],
      alergias: 'No conocidas',
    },
  ],

  // ── RESPIRATORIO ──────────────────────────────────────────────────────────
  respiratory_distress: [
    {
      motivo: 'Crisis de broncoespasmo grave en paciente asmático',
      evolucion: 'Paciente con asma grave conocida presenta agudización tras exposición a gato de un vecino. Lleva 1 hora con sibilancias importantes y uso de musculatura accesoria. Ha usado 10 puffs de salbutamol sin mejoría.',
      antecedentes: ['Asma grave persistente (en seguimiento de neumología)', 'Rinitis alérgica', 'Alergia a ácaros y epitelio de gato', 'Ingreso previo en UCI hace 2 años por estado de mal asmático'],
      medicacion: ['Budesonida/Formoterol 400/12 inhalado c/12h', 'Montelukast 10 mg', 'Salbutamol a demanda'],
      alergias: 'Aspirina (asma aspirina-inducida), AINEs',
    },
    {
      motivo: 'Dificultad respiratoria grave con sibilancias en adulto joven',
      evolucion: 'Inicio brusco tras picadura de abeja (¿anafilaxia + broncoespasmo?). Paciente muy agitado, con disnea severa y cianosis incipiente. Amigos refieren que es alérgico a insectos.',
      antecedentes: ['Asma extrínseca desde la infancia', 'Alergia a veneno de himenópteros conocida', 'Sin kit de adrenalina en el momento'],
      medicacion: ['Fluticasona/Salmeterol inhalado', 'Cetirizina 10 mg'],
      alergias: 'Veneno de abeja/avispa (anafilaxia previa), penicilinas',
    },
  ],

  tension_pneumothorax: [
    {
      motivo: 'Dolor torácico pleurítico brusco con dificultad respiratoria severa',
      evolucion: 'Varón joven, alto y delgado, que inicia de forma brusca con dolor pleurítico en hemitórax izquierdo y disnea progresiva. Empeoramiento rápido en los últimos 20 minutos.',
      antecedentes: ['Neumotórax espontáneo hace 3 años (tratado con drenaje)', 'Síndrome de Marfan no confirmado', 'Fumador ocasional'],
      medicacion: ['Ninguna'],
      alergias: 'No conocidas',
      otros: 'IMC 17. Hábito marfanoide (talla 194 cm, envergadura >200 cm).',
    },
    {
      motivo: 'Deterioro respiratorio en paciente con VM tras trauma torácico',
      evolucion: 'Paciente en UCI con VM invasiva por traumatismo torácico cerrado. Presenta desaturación brusca, aumento de presiones en el ventilador y shock. Se auscultán asimetría ventilatoria.',
      antecedentes: ['RTA de alta energía hace 3 horas', 'Fractura de costillas 4ª-7ª hemitórax derecho', 'Sin antecedentes previos relevantes'],
      medicacion: ['Propofol IV', 'Fentanilo IV', 'Noradrenalina 0.2 mcg/kg/min'],
      alergias: 'No conocidas',
    },
  ],

  tep: [
    {
      motivo: 'Disnea súbita, dolor pleurítico y hemoptisis en paciente encamada',
      evolucion: 'Paciente que lleva 3 semanas de reposo relativo post-fractura de cadera. Inicia con disnea brusca, dolor en hemitórax derecho al respirar, y episodio de hemoptisis (esputo con sangre). Pierna derecha levemente hinchada.',
      antecedentes: ['Fractura de cadera intervenida hace 3 semanas', 'Neoplasia de colon estadio II (intervenida, sin QT)', 'Trombosis venosa profunda previa hace 5 años'],
      medicacion: ['Enoxaparina 40 mg SC/día profiláctica', 'Tramadol 50 mg', 'Calcio + vitamina D'],
      alergias: 'No conocidas',
    },
    {
      motivo: 'Disnea intensa con inestabilidad hemodinámica tras viaje largo',
      evolucion: 'Paciente que acaba de llegar de un vuelo de 11 horas. En el aeropuerto presenta disnea intensa, presíncope y tensión arterial muy baja. Refería pierna izquierda "pesada" durante el viaje.',
      antecedentes: ['Anticonceptivos orales (estrógenos)', 'Trombofilia no diagnosticada (madre con TVP)'],
      medicacion: ['Levonorgestrel/etinilestradiol', 'Paracetamol ocasional'],
      alergias: 'No conocidas',
      otros: 'Fumadora de 10 cigarrillos/día. Índice de Wells alto.',
    },
  ],

  epoc_exacerbation: [
    {
      motivo: 'Aumento de disnea, tos productiva y expectoración purulenta',
      evolucion: 'Paciente con EPOC grave que nota empeoramiento desde hace 3 días. Hoy ya no puede levantarse de la silla sin ahogarse. Esputo amarillo-verdoso. Temperatura de 37.9°C en casa.',
      antecedentes: ['EPOC muy grave (GOLD IV, FEV1 28%)', 'Exfumador 50 paquetes/año', 'Insuficiencia respiratoria crónica con O2 domiciliario (15h/día)', 'Poliglobulia secundaria'],
      medicacion: ['O2 domiciliario 2 L/min', 'Tiotropio 18 mcg', 'Salmeterol/Fluticasona 50/500', 'Roflumilast 500 mcg', 'Prednisona 5 mg (mantenimiento)'],
      alergias: 'No conocidas',
      otros: 'Tiene VMNI domiciliaria pero no la ha usado esta vez.',
    },
    {
      motivo: 'Insuficiencia respiratoria aguda en EPOC moderado',
      evolucion: 'EPOC moderado que sufre una infección respiratoria alta desde hace 5 días. Hoy aparece con disnea en reposo, cianosis y disminución del nivel de conciencia.',
      antecedentes: ['EPOC moderado (GOLD II)', 'Fumador activo 25 cig/día', 'Hipertensión', 'Síndrome metabólico'],
      medicacion: ['Indacaterol 150 mcg', 'Tiotropio', 'Ibuprofeno (toma habitualmente para la EPOC)'],
      alergias: 'AINEs (no los ha conectado con su enfermedad)',
    },
  ],

  // ── NEUROLOGÍA ────────────────────────────────────────────────────────────
  stroke: [
    {
      motivo: 'Aparición brusca de desviación de comisura labial, debilidad en brazo y dificultad para hablar',
      evolucion: 'Familiar refiere inicio exacto hace 55 minutos. El paciente estaba desayunando cuando de repente no podía mover el brazo derecho y al hablar las palabras "salían mezcladas".',
      antecedentes: ['FA no anticoagulada', 'HTA', 'DM tipo 2', 'Episodio previo de amaurosis fugaz no estudiada hace 6 meses'],
      medicacion: ['Metformina 1 g', 'Enalapril 20 mg'],
      alergias: 'No conocidas',
      otros: 'Tiempo desde inicio: 55 min. NIHSS estimado: 14 (afasia + hemiplejia D).',
    },
    {
      motivo: 'Cefalea intensa + hemiparesia en paciente con FA',
      evolucion: 'Inicio brusco durante la noche. Paciente con FA que no tomó la medicación ayer. Lleva menos de 4 horas con los síntomas. Presenta hemiplejia izquierda y desorientación.',
      antecedentes: ['FA crónica (sin anticoagular por "miedo a sangrar")', 'HTA severa', 'Tabaquismo activo'],
      medicacion: ['Bisoprolol 5 mg', 'Lormetazepam 1 mg'],
      alergias: 'No conocidas',
    },
  ],

  status_epilepticus: [
    {
      motivo: 'Crisis epiléptica que no cede',
      evolucion: 'Paciente con epilepsia conocida que no ha tomado la medicación en 2 días por vómitos. Familiar presenció inicio de la crisis hace 25 minutos. No ha habido ningún período de recuperación de conciencia.',
      antecedentes: ['Epilepsia focal con generalización secundaria (desde los 22 años)', 'Traumatismo craneal en la infancia', 'Depresión mayor'],
      medicacion: ['Levetiracetam 1 g c/12h (no tomado)', 'Lamotrigina 100 mg c/12h (no tomada)', 'Escitalopram 20 mg'],
      alergias: 'No conocidas',
      otros: 'Refieren que durante el último mes ha tenido más crisis por estrés laboral.',
    },
    {
      motivo: 'Status epiléptico febril',
      evolucion: 'Paciente con proceso infeccioso febril (fiebre de 39.8°C desde ayer). Inicia crisis que se prolonga más de 30 minutos sin ceder. Posiblemente desencadenada por infección + disminución del umbral epiléptico.',
      antecedentes: ['Epilepsia controlada con fármacos', 'Infección urinaria febril de 24 horas de evolución'],
      medicacion: ['Valproico 1000 mg c/12h', 'Cotrimoxazol (prescrito ayer por el médico de cabecera)'],
      alergias: 'Fenitoína (reacción previa grave)',
    },
  ],

  hs_bleed: [
    {
      motivo: 'Cefalea brusca "en trueno" — la peor de su vida',
      evolucion: 'El paciente describe una cefalea de instauración en segundos, de máxima intensidad, mientras realizaba un esfuerzo. Náuseas y dos vómitos. Rigidez de nuca incipiente. Fotofobia.',
      antecedentes: ['HTA no tratada', 'Aneurisma intracraneal conocido (pendiente de intervención)', 'Fumador activo'],
      medicacion: ['Ninguna habitual'],
      alergias: 'No conocidas',
      otros: 'Cifras de TA previas documentadas: 190/110 mmHg en revisión de empresa hace 6 meses.',
    },
  ],

  // ── TOXICOLOGÍA ───────────────────────────────────────────────────────────
  anaphylaxis: [
    {
      motivo: 'Reacción alérgica grave tras administración de antibiótico',
      evolucion: 'Minutos después de la primera dosis de amoxicilina presenta urticaria generalizada, angioedema facial, sibilancias y caída brusca de la TA. Está muy agitado y refiere "cierre de garganta".',
      antecedentes: ['Alergia a penicilina (episodio leve de exantema hace 10 años, sin estudio alergológico formal)', 'Rinitis alérgica', 'Asma leve'],
      medicacion: ['Budesonida inhalada'],
      alergias: 'Penicilina (referida)',
      otros: 'El médico de AP prescribió amoxicilina sin revisar correctamente las alergias.',
    },
    {
      motivo: 'Reacción grave tras picadura múltiple de avispas',
      evolucion: 'Jardinero que recibió múltiples picaduras de avispas (aprox. 20-30). Minutos después presenta urticaria, edema en labios y lengua, estridor y pérdida de tensión arterial. Nunca había tenido reacción a picaduras.',
      antecedentes: ['Asma alérgica', 'HTA leve'],
      medicacion: ['Enalapril 10 mg', 'Salbutamol a demanda'],
      alergias: 'No conocidas previas',
      otros: 'Posible sensibilización previa asintomática. Inhibidores de la ECA (enalapril) pueden exacerbar las reacciones alérgicas.',
    },
  ],

  opioid_toxicity: [
    {
      motivo: 'Encontrado inconsciente con respiración muy lenta',
      evolucion: 'Compañero de piso encuentra al paciente sin responder en el baño. Respiración de 4-5 rpm, muy ruidosa. Pupilas puntiformes. Jeringuilla en el suelo. No se conoce sustancia exacta.',
      antecedentes: ['Dependencia a heroína desde hace 8 años', 'VHC crónico', 'Antecedente de sobredosis hace 1 año'],
      medicacion: ['Metadona 80 mg/día (programa de mantenimiento)'],
      alergias: 'No conocidas',
      otros: 'Posible mezcla con opioides sintéticos (fentanilo). Riesgo de dosis de naloxona insuficiente.',
    },
    {
      motivo: 'Paciente oncológico con somnolencia y bradipnea en planta',
      evolucion: 'Paciente con dolor oncológico que recibió dosis incorrecta de morfina IV (error de medicación). Progresiva disminución del nivel de conciencia y frecuencia respiratoria de 6 rpm.',
      antecedentes: ['Neoplasia de páncreas estadio IV', 'Insuficiencia renal CKD G3 (aumenta acumulación de morfina)'],
      medicacion: ['Morfina IV perfusión continua', 'Dexametasona', 'Metoclopramida'],
      alergias: 'No conocidas',
    },
  ],

  co_toxicity: [
    {
      motivo: 'Cefalea, náuseas y confusión en varios miembros de la misma familia',
      evolucion: 'Llamada al 112 por vecinos que oyen caer a alguien. Dentro del domicilio hay 3 personas inconscientes o confusas. Calefacción de gas en marcha en habitación cerrada. Detector de CO alarmando.',
      antecedentes: ['Sin antecedentes relevantes (familia joven y sana)'],
      medicacion: ['Anticonceptivos (mujer)', 'Ibuprofeno ocasional'],
      alergias: 'No conocidas',
      otros: 'Escenario de intoxicación colectiva. Buscar más víctimas en el domicilio.',
    },
    {
      motivo: 'Trabajador inconsciente en local cerrado con motor en marcha',
      evolucion: 'Mecánico encontrado inconsciente en taller con motor de vehículo en marcha. Compañero lo encontró al cabo de ~40 minutos. No se conoce tiempo exacto de exposición.',
      antecedentes: ['Tabaquismo activo (COHb basal levemente elevada)', 'Sin otros antecedentes'],
      medicacion: ['Ninguna'],
      alergias: 'No conocidas',
    },
  ],

  // ── TRAUMA / SEPSIS / OTROS ───────────────────────────────────────────────
  trauma: [
    {
      motivo: 'Politraumatismo grave por accidente de tráfico de alta energía',
      evolucion: 'Conductor de turismo implicado en colisión frontal a alta velocidad. Airbag activado pero no llevaba cinturón. Encontrado atrapado con pérdida de conciencia de breve duración. Hay sangrado activo visible.',
      antecedentes: ['Sin antecedentes médicos relevantes', 'No toma medicación habitual'],
      medicacion: ['Ninguna'],
      alergias: 'No conocidas',
      otros: 'Mecanismo de alta energía. Sospecha de lesión interna. Tensión en descenso desde el rescate.',
    },
    {
      motivo: 'Herida por arma blanca con hemorragia activa',
      evolucion: 'Hombre joven herido en reyerta. Presenta herida penetrante en abdomen e hipocondrio derecho. Llegó consciente pero con tensión en descenso rápido. Muy taquicárdico y sudoroso.',
      antecedentes: ['Sin antecedentes médicos conocidos'],
      medicacion: ['Ninguna'],
      alergias: 'No conocidas',
    },
  ],

  tce_grave: [
    {
      motivo: 'TCE grave por caída desde altura con pérdida de conciencia prolongada',
      evolucion: 'Operario de construcción que cae desde andamio (aprox. 4 metros). GCS en el lugar: 7. Anisocoria discreta (derecha > izquierda). Herida abierta occipital. PA en descenso.',
      antecedentes: ['Sin antecedentes médicos', 'Toma AAS 100 mg (antiagregado por lesión meniscal)'],
      medicacion: ['AAS 100 mg'],
      alergias: 'No conocidas',
      otros: 'Anticoagulación con AAS puede empeorar el sangrado intracraneal.',
    },
  ],

  sepsis: [
    {
      motivo: 'Fiebre alta, confusión y hipotensión en paciente con infección respiratoria',
      evolucion: 'Paciente con neumonía diagnosticada hace 4 días que no mejoraba con antibiótico oral. Hoy presenta fiebre 39.8°C, confusión, respiración muy rápida y tensión de 80/50 mmHg.',
      antecedentes: ['DM tipo 2 mal controlada', 'Insuficiencia renal crónica G2', 'Esplenectomizado hace 10 años', 'EPOC moderado'],
      medicacion: ['Metformina 850 mg', 'Sitagliptina 100 mg', 'Amoxicilina-clavulánico (suspendida por intolerancia digestiva)'],
      alergias: 'Sulfamidas',
    },
    {
      motivo: 'Sepsis urinaria en paciente de 80 años con deterioro del estado general',
      evolucion: 'Lleva 3 días con fiebre, orina oscura y dolor supúpubico. Hoy la encuentran muy confusa, con tensión de 85/55 mmHg y pulso de 120 lpm. Temperatura 38.9°C axilar.',
      antecedentes: ['DM tipo 2', 'HTA', 'Infecciones urinarias de repetición (3 en el último año)', 'Insuficiencia cardíaca leve'],
      medicacion: ['Insulina glargina 20 U', 'Ramipril 5 mg', 'Amlodipino 5 mg', 'Furosemida 20 mg'],
      alergias: 'Quinolonas (cristaluria)',
    },
  ],

  hypertensive_crisis: [
    {
      motivo: 'Cefalea holocraneal pulsátil intensa y cifras de TA altísimas',
      evolucion: 'Paciente que no toma la medicación antihipertensiva "porque se encontraba bien". Tensión en urgencias de 235/130 mmHg. Además presenta visión borrosa y epistaxis.',
      antecedentes: ['HTA grado III de 12 años de evolución', 'Insuficiencia renal CKD G3', 'DLP', 'Fumador activo'],
      medicacion: ['Amlodipino 10 mg', 'Enalapril 20 mg', 'Hidroclorotiazida 12.5 mg (sin tomar en 2 semanas)'],
      alergias: 'No conocidas',
    },
  ],

  hypothermia: [
    {
      motivo: 'Encontrado inconsciente en la calle con temperatura corporal muy baja',
      evolucion: 'Persona sin hogar encontrada a primera hora de la mañana. Temperatura exterior 3°C. Temperatura timpánica < 30°C. Responde mínimamente a estímulos. Latido cardíaco muy lento.',
      antecedentes: ['Alcoholismo crónico', 'Desnutrición', 'Probable exposición prolongada (toda la noche)'],
      medicacion: ['Desconocida'],
      alergias: 'No conocidas',
      otros: '"No se considera muerto hasta que está caliente y muerto" — no suspender reanimación hasta recalentamiento.',
    },
    {
      motivo: 'Hipotermia accidental tras inmersión en agua fría',
      evolucion: 'Joven que cayó a río en invierno. Rescatado por bomberos tras 20 minutos en el agua. Temperatura corporal 28°C. Arritmias en el monitor.',
      antecedentes: ['Sin antecedentes médicos'],
      medicacion: ['Ninguna'],
      alergias: 'No conocidas',
    },
  ],

  hypoglycemia: [
    {
      motivo: 'Confusión, sudoración y temblor en diabético insulinodependiente',
      evolucion: 'Familiar llama porque el paciente "no razona bien, está sudando y nervioso". Ha saltado la cena y se puso la insulina habitual. Glucemia capilar: 28 mg/dL.',
      antecedentes: ['DM tipo 1 desde los 14 años', 'Hipoglucemias frecuentes (hipoglucemia inadvertida)', 'Nefropatía diabética incipiente'],
      medicacion: ['Insulina aspart antes de comidas (ratio carb variable)', 'Insulina detemir 28 U nocturnas'],
      alergias: 'No conocidas',
    },
    {
      motivo: 'Pérdida de conciencia en paciente de 79 años con DM tipo 2 tratado con sulfonilurea',
      evolucion: 'Residente en domicilio que no comió al mediodía (anorexia) y recibió la dosis habitual de glibenclamida. Se le encontró inconsciente en la tarde. Glucemia: 32 mg/dL.',
      antecedentes: ['DM tipo 2 de larga evolución', 'Insuficiencia renal leve (prolonga efecto de la sulfonilurea)', 'Demencia leve'],
      medicacion: ['Glibenclamida 5 mg c/12h', 'Metformina 500 mg', 'Omeprazol 20 mg'],
      alergias: 'No conocidas',
    },
  ],

  dka: [
    {
      motivo: 'Náuseas, vómitos, dolor abdominal y poliuria en diabético',
      evolucion: 'Paciente con DM tipo 1 que lleva 3 días con gastroenteritis y no se ha puesto la insulina "porque no comía". Respiración de Kussmaul. Aliento cetónico. Muy deshidratado.',
      antecedentes: ['DM tipo 1 desde los 11 años', 'Sin complicaciones crónicas relevantes', 'Sin cardiopatía ni nefropatía'],
      medicacion: ['Insulina aspart antes de comidas', 'Insulina detemir 22 U (no puesta en 3 días)'],
      alergias: 'No conocidas',
      otros: 'Probable factor precipitante: infección y omisión de insulina.',
    },
  ],

  eclampsia: [
    {
      motivo: 'Crisis convulsiva en embarazada con hipertensión',
      evolucion: 'Primigesta de 36 semanas, seguida en Obstetricia por preeclampsia. Acude a urgencias por cefalea occipital intensa y visión borrosa. Minutos después presenta crisis tónico-clónica generalizada.',
      antecedentes: ['Preeclampsia diagnosticada hace 2 semanas (TA 158/105)', 'Primigesta', 'Proteinuria en controles recientes'],
      medicacion: ['Metildopa 500 mg c/8h', 'Calcio 600 mg/día'],
      alergias: 'No conocidas',
      otros: 'Embarazo 36+4 semanas. Feto con monitorización externa normal previo al episodio.',
    },
  ],

  // ── PEDIATRÍA ─────────────────────────────────────────────────────────────
  ped_cardiac_arrest: [
    {
      motivo: 'Lactante que deja de respirar y se queda sin respuesta',
      evolucion: 'Madre refiere que el bebé presentó episodio de "cianosis y rigidez" mientras dormía. Al cogerlo está fláccido y no respira. Inicio inmediato de RCP por los padres.',
      antecedentes: ['Prematuro de 34 semanas (2 meses de edad corregida)', 'Ingresos previos por apneas del prematuro'],
      medicacion: ['Cafeína 20 mg/día (tratamiento apneas prematuro)'],
      alergias: 'No conocidas',
    },
    {
      motivo: 'Niño de 4 años con pérdida de conciencia y parada respiratoria',
      evolucion: 'Niño que se atraganta con un trozo de manzana. Maniobras de Heimlich por los padres sin éxito completo. Llega en parada respiratoria con cianosis.',
      antecedentes: ['Sin antecedentes relevantes', 'Niño previamente sano'],
      medicacion: ['Ninguna'],
      alergias: 'No conocidas',
      otros: 'Posible cuerpo extraño en vía aérea. Laringoscopia directa indicada.',
    },
  ],

  ped_bronchiolitis: [
    {
      motivo: 'Lactante de 3 meses con dificultad respiratoria y rechazo del alimento',
      evolucion: 'Lleva 3 días con rinitis y tos. Desde esta mañana come mal, presenta quejido, retracción intercostal y subcostal, y saturación del 87% en casa.',
      antecedentes: ['Sin antecedentes médicos', 'Prematuro de 35 semanas', 'Hermano mayor con cuadro catarral actualmente'],
      medicacion: ['Ninguna'],
      alergias: 'No conocidas',
      otros: 'Época epidémica de VRS. Sin palivizumab profiláctico.',
    },
  ],

  ped_croup: [
    {
      motivo: 'Niño de 2 años con estridor y llanto disfónico de madrugada',
      evolucion: 'Padres refieren inicio brusco a las 3 AM con tos "de perro" (metálica), estridor inspiratorio y ronquera. Llevaban bien el día. Afebril. Muy angustiado.',
      antecedentes: ['Episodio similar hace 6 meses (diagnóstico de croup viral)', 'Sin alergias conocidas', 'Vacunación correcta'],
      medicacion: ['Ninguna habitual'],
      alergias: 'No conocidas',
      otros: 'Stridor de reposo → Croup moderado-severo. Descartar epiglotitis (afebril favorece croup).',
    },
  ],
};

/** Deterministic pick based on seed (age+weight keeps it stable per session) */
export function getClinicalHistory(
  conditionId: string,
  seed: number
): ClinicalHistory | null {
  const bank = histories[conditionId];
  if (!bank || bank.length === 0) return null;
  return bank[Math.abs(seed) % bank.length];
}
