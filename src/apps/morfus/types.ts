
export interface TraitScores {
  esquizoide: number;
  oral: number;
  psicopata: number;
  masoquista: number;
  rigido: number;
}

export interface BodyRegion {
  name: string;      // Ex: "Cabeça", "Ombros"
  trait: string;     // O traço associado (Ex: "Esquizoide")
  observation: string; // O que foi visto (Ex: "Formato alongado")
  x: number;         // Coordenada percentual horizontal (0-100)
  y: number;         // Coordenada percentual vertical (0-100)
}

export interface TokenUsage {
  inputTokens: number;
  outputTokens: number;
  totalCostBRL: number;
}

// Análise facial detalhada (segmentos ocular e oral)
export interface FacialAnalysis {
  ocular_segment: string;    // Análise do olhar, tensão frontal, sobrancelhas
  oral_segment: string;      // Análise da boca, lábios, mandíbula, queixo
  asymmetries: string;       // Assimetrias faciais (lado esquerdo vs direito)
  dominant_trait_face: string; // Traço predominante observado no rosto
}

export interface AnalysisResult {
  scores: TraitScores;
  physical_analysis: string;
  facial_analysis?: FacialAnalysis; // Nova análise facial detalhada
  psychological_profile: string;
  strengths: string[];
  weaknesses: string[];
  clinical_questions: string[]; // Perguntas para o terapeuta fazer
  regions: BodyRegion[];
  usage?: TokenUsage;
}

// Interfaces TRG (Estritas)

export interface TRGItem {
  text: string; // O diagnóstico/conclusão
  quote: string; // O trecho original que justifica
}

export interface TRGSomaticItem {
  symptom: string;
  meaning: string; // Explicação baseada na lógica da emoção (ex: "carregar o mundo")
  quote: string;
  associated_age?: string; // Idade vinculada na linha do tempo
}

export interface TRGTheme {
  theme: string; // Nome do tema (ex: "Escassez", "Abandono")
  description: string; // Explicação do padrão
  intensity: 'alta' | 'média' | 'baixa'; // Nível de carga emocional
  quote: string; // Trecho que evidencia o tema
}

// TRG: Cronologia (Não mudar para "Timeline" genérica)
export interface TimelineEvent {
  age: string; // Ex: "7 anos"
  event: string;
  emotional_impact: 'alto' | 'médio' | 'baixo';
  quote?: string;
}

// TRG: Padrões Inconscientes (Looping / Crenças)
export interface UnconsciousPattern {
  type: 'Looping (Repetição)' | 'Crença Limitante' | 'Autossabotagem';
  name: string;
  description: string;
}

// TRG: Marcas Emocionais (Substitui as 5 Feridas genéricas)
export interface EmotionalMark {
  name: string; // Ex: "Rejeição", "Injustiça", "Desamparo"
  score: number; // 0-100 estimate
  evidence: string; // Evidências no texto
}

// TRG: Reação do Cérebro Reptiliano
export interface ReptilianReaction {
  type: 'Luta' | 'Fuga' | 'Congelamento' | 'Submissão';
  description: string; // Como o corpo/mente reage ao perigo
  trigger: string; // O gatilho (ex: "Gritos", "Autoridade")
}

export interface TRGAnalysisResult {
  patient_name?: string; // Nome extraído automaticamente
  summary: string; // Resumo clínico completo

  // NOVO: Resumo Executivo (Visão em 60 segundos)
  executive_summary?: {
    headline: string;
    core_wound: string;
    defense_mechanism: string;
    therapeutic_entry_point: string;
    risk_level: 'baixo' | 'médio' | 'alto';
    session_priorities: string[];
  };

  // NOVO: Alertas Clínicos (Red Flags)
  clinical_alerts?: Array<{
    type: 'warning' | 'danger';
    category: string;
    message: string;
    recommended_action: string;
  }>;

  // NOVO: Análise por Fase
  phase_analysis?: {
    vida_pessoal?: {
      summary: string;
      red_flags: string[];
      resources: string[];
      key_insights: string[];
    };
    mental?: {
      summary: string;
      limiting_beliefs: string[];
      cognitive_patterns: string[];
      self_image: string;
    };
    infancia?: {
      summary: string;
      traumas: string[];
      patterns_inherited: string[];
      family_beliefs: string[];
    };
    emocional?: {
      summary: string;
      dominant_emotions: string[];
      blocked_emotions: string[];
      defense_patterns: string[];
    };
  };

  // NOVO: Padrões Intergeracionais
  intergenerational_patterns?: Array<{
    parent_pattern: string;
    current_manifestation: string;
    underlying_belief: string;
    breaking_point: string;
  }>;

  // NOVO: Mapa de Emoções
  emotion_map?: {
    dominant_high: string[];
    dominant_medium: string[];
    blocked: string[];
    clusters: {
      medo: number;
      raiva: number;
      tristeza: number;
      culpa: number;
      ansiedade: number;
    };
  };

  // NOVO: Temas Principais para Trabalhar
  main_themes?: Array<{
    theme: string;
    priority: number;
    description: string;
    evidence: string[];
    suggested_approach: string;
    sessions_estimate: string;
    related_age?: string;
  }>;

  // NOVO: Perguntas Poderosas
  powerful_questions?: {
    access_pain: string[];
    reveal_secondary_gains: string[];
    break_defense: string;
  };

  // Hipótese baseada na lógica do inconsciente
  clinical_hypothesis: {
    text: string;
    evidence: string[]
  } | string;

  emotional_freeze_age: TRGItem | { age: string; description: string; quote: string }; // Idade do Congelamento
  core_traumas: TRGItem[] | Array<{ trauma: string; age: string; impact: string; quote: string }>; // Traumas Raiz

  somatic_symptoms: TRGSomaticItem[]; // Método Somático
  extracted_themes?: TRGTheme[]; // Método Temático (legado)

  secondary_gains: string[]; // Ganhos secundários
  systemic_dynamics: string[]; // Dinâmica familiar/relacional

  timeline: TimelineEvent[]; // Método Cronológico

  unconscious_patterns: UnconsciousPattern[]; // Loopings e Crenças
  emotional_marks: EmotionalMark[]; // Marcas (Dores empilhadas)
  reptilian_reactions: ReptilianReaction[]; // Reações reptilianas

  suggested_protocol: string[]; // Passo a passo estrito TRG
  therapist_guidance: string; // Dica do Supervisor
  usage?: TokenUsage;
}

// Síntese Final do Dossiê (Correlação Anamnese + Corpo)
export interface DossierSynthesis {
  integrated_headline: string; // Síntese em uma frase
  body_trg_correlations: Array<{
    body_marker: string;      // Marca corporal identificada
    trg_connection: string;   // Conexão com trauma/padrão TRG
    therapeutic_insight: string; // Insight para o terapeuta
  }>;
  confirmed_patterns: string[];   // Padrões confirmados por ambas análises
  divergent_observations: string[]; // Observações divergentes
  integrated_treatment_plan: {
    phase_1: string; // Fase inicial
    phase_2: string; // Fase intermediária
    phase_3: string; // Fase avançada
  };
  powerful_questions: string[]; // Perguntas poderosas baseadas na síntese
  final_notes: string; // Considerações finais do sistema
  usage?: TokenUsage;
}

export interface SessionData {
  id?: string;
  patientName: string;
  date?: string;
  trgResult: TRGAnalysisResult | null;
  bodyResult: AnalysisResult | null;
  bodyImages: string[];
  anamnesis?: AnamnesisData;
  dossierSynthesis?: DossierSynthesis | null; // Síntese final gerada por IA
}


export interface AnamnesisData {
  personal: {
    name: string;
    rg?: string;
    cpf?: string;
    birthDate: string;
    civilState: string;
    address: string;
    phone: string;
    email: string;
    profession: string;
    complaint: string; // Queixa Principal
  };
  phase1: { // Vida Pessoal
    maritalDetails: string; // Motivo divórcio, etc
    children: string; // Qtd e relacionamento
    partnerRelationship: string;
    homeEnvironment: string;
    workEnvironment: string;
    belonging: {
      family: boolean;
      familyReason: string;
      social: boolean;
      socialReason: string;
      religious: boolean;
      religiousReason: string;
    };
    frustrations: Record<string, string>; // Pais, Filhos, etc.
    sexuality: {
      firstTime: string; // Traumática, Normal...
      currentSatisfaction: string;
      importance: string;
      problems: string;
    };
    healthAndHabits: {
      traumas: string;
      phobias: string;
      fears: string;
      drugs: string;
      headaches: string;
      insomnia: string;
      suicidalThoughts: string;
      alcohol: string;
      smoking: boolean;
      pregnancy: string;
      stressLevel: string;
      medication: string;
      previousTherapy: string;
    };
    social: {
      friendsCount: string;
      hobbies: string;
      externalBelief: string;
    };
    happiness: string; // Se considera feliz?
    desiredChanges: string;
    lifeDefinition: string;
  };
  phase2: { // Mental
    selfThoughts: string; // Positivos/Negativos
    appearanceThoughts: string;
    professionalThoughts: string;
    emotionalThoughts: string;
    sexualThoughts: string;
    pastThoughts: string;
    futureThoughts: string;
    selfVision: string;
  };
  phase3: { // Infância
    raisedByParents: boolean;
    fatherDistancing: string; // Relação Pai
    motherDistancing: string; // Relação Mãe
    parentsAggression: string;
    parentsSubstanceAbuse: boolean;
    parentsRelationshipQuality: string; // Excelente...Péssimo
    parentsPatternsRepetition: string;
    parentsPatternsAvoidance: string;
    relationshipBelief: string;
    forcedActivities: string;
    childhoodHurts: string;
    familyLosses: string;
    pastSadness: string;
    childhoodFears: string;
    adolescence: string;
    familyPhilosophy: {
      success: string;
      money: string;
      love: string;
      sex: string;
    };
    goodChildConcept: string;
    loveCondition: string; // Como deveria agir para ser amado
    siblings: string;
    introversion: string;
    schoolRelationships: string;
    strikingEvent: string;
  };
  phase4: { // Emocional
    currentFears: string;
    selfConcept: string;
    firstRelationship: string;
    lifeRole: string; // Vítima vs Responsável
    secondaryGain: string;
    guilt: string;
    anger: string;
    pressures: string;
    inferiority: string;
    audacity: string; // Audaciosa vs Auto protetora
    emotionalMap: Record<string, 'muita' | 'média' | 'pouca' | 'nenhuma'>; // Raiva, Medo, etc.
  };
  photos: string[]; // Base64
  submittedAt: number;
}

export interface PatientRecord {
  id: string;
  name: string;
  date: string;
  status: 'draft' | 'submitted' | 'analyzed';
  anamnesis?: AnamnesisData;
  data: SessionData;
}

export interface AnalysisError {
  message: string;
}

// Model Definitions
export interface Model {
  id: string;
  name: string;
  pricing: {
    INPUT_PER_1M: number;
    OUTPUT_PER_1M: number;
  };
}

export const MODELS: Model[] = [
  {
    id: 'gemini-2.5-flash',
    name: 'Gemini 2.5 Flash',
    pricing: { INPUT_PER_1M: 0.10, OUTPUT_PER_1M: 0.40 }
  },
  {
    id: 'gemini-2.5-flash-lite',
    name: 'Gemini 2.5 Flash Lite',
    pricing: { INPUT_PER_1M: 0.05, OUTPUT_PER_1M: 0.20 }
  },
  {
    id: 'gemini-2.0-flash',
    name: 'Gemini 2.0 Flash (Google)',
    pricing: { INPUT_PER_1M: 0.10, OUTPUT_PER_1M: 0.40 }
  },
  {
    id: 'openrouter/google/gemini-2.0-pro-exp-02-05:free',
    name: 'Gemini 2.0 Pro Exp (Inteligente)',
    pricing: { INPUT_PER_1M: 0, OUTPUT_PER_1M: 0 }
  },
  {
    id: 'openrouter/google/gemini-2.0-flash-lite-preview-02-05:free',
    name: 'Gemini 2.0 Flash Lite (Rápido)',
    pricing: { INPUT_PER_1M: 0, OUTPUT_PER_1M: 0 }
  },
  {
    id: 'openrouter/meta-llama/llama-3.3-70b-instruct:free',
    name: 'Llama 3.3 70B (Meta)',
    pricing: { INPUT_PER_1M: 0, OUTPUT_PER_1M: 0 }
  },
  {
    id: 'openrouter/microsoft/phi-3-medium-128k-instruct:free',
    name: 'Phi-3 Medium (Microsoft)',
    pricing: { INPUT_PER_1M: 0, OUTPUT_PER_1M: 0 }
  }
];

export const VISION_MODELS: Model[] = [
  {
    id: 'gemini-2.5-flash',
    name: 'Gemini 2.5 Flash (Visão)',
    pricing: { INPUT_PER_1M: 0.10, OUTPUT_PER_1M: 0.40 }
  },
  {
    id: 'gemini-2.5-flash-lite',
    name: 'Gemini 2.5 Flash Lite (Visão)',
    pricing: { INPUT_PER_1M: 0.05, OUTPUT_PER_1M: 0.20 }
  },
  {
    id: 'gemini-2.0-flash',
    name: 'Gemini 2.0 Flash (Padrão)',
    pricing: { INPUT_PER_1M: 0.10, OUTPUT_PER_1M: 0.40 }
  },
  {
    id: 'openrouter/google/gemini-2.0-flash-lite-preview-02-05:free',
    name: 'Gemini 2.5 Flash Lite (Rápido/Free)',
    pricing: { INPUT_PER_1M: 0, OUTPUT_PER_1M: 0 }
  },
  {
    id: 'openrouter/google/gemini-2.0-pro-exp-02-05:free',
    name: 'Gemini 2.0 Pro Exp (Alta Precisão)',
    pricing: { INPUT_PER_1M: 0, OUTPUT_PER_1M: 0 }
  },
  {
    id: 'groq/meta-llama/llama-4-scout-17b-16e-instruct',
    name: 'Llama 4 Scout 17B (Visão - Groq)',
    pricing: { INPUT_PER_1M: 0, OUTPUT_PER_1M: 0 }
  },
  {
    id: 'groq/meta-llama/llama-4-maverick-17b-128e-instruct',
    name: 'Llama 4 Maverick 17B (Visão - Groq)',
    pricing: { INPUT_PER_1M: 0, OUTPUT_PER_1M: 0 }
  }
];

export const USD_BRL_RATE = 6.00;

export const TRG_COLORS = {
  navy: "#1e3a8a",   // Brand Dark Blue
  maroon: "#9f1239", // Top left segment
  red: "#ef4444",    // Top right segment
  orange: "#f59e0b", // Left segment
  blue: "#3b82f6",   // Bottom segment
  green: "#10b981",  // Right segment
};

export const TRAIT_COLORS = {
  esquizoide: TRG_COLORS.blue,
  oral: TRG_COLORS.red,
  psicopata: TRG_COLORS.orange,
  masoquista: TRG_COLORS.maroon,
  rigido: TRG_COLORS.green,
};

export const TRAIT_NAMES = {
  esquizoide: "Esquizoide",
  oral: "Oral",
  psicopata: "Psicopata",
  masoquista: "Masoquista",
  rigido: "Rígido",
};

// Interface para mensagens do chat com o Mestre TRG
export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  quotes?: string[]; // Citações do paciente usadas na resposta
}

// Interface para histórico de chat por paciente
export interface PatientChatHistory {
  patientId: string;
  messages: ChatMessage[];
  lastUpdated: string;
}
