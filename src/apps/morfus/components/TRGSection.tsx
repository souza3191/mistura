import React, { useState } from 'react';
import { TRGAnalysisResult, Model } from '../types';
import { analyzeTRGAnamnesis } from '../services/geminiService';
import {
    Brain, AlertTriangle, Activity, Target, Shield, Users, HelpCircle,
    ChevronDown, ChevronUp, ChevronRight, Heart, Clock, Zap, MessageCircle,
    ArrowRight, CheckCircle, BookOpen, Sparkles, FileText, Loader2, SkipForward
} from 'lucide-react';

interface TRGSectionProps {
    onNextStep: (data: TRGAnalysisResult, name: string) => void;
    onSkip: () => void;
    modelId: Model['id'];
    initialData: TRGAnalysisResult | null;
    savedName: string;
    hasAnamnesis?: boolean; // Se true, paciente já tem anamnese preenchida
}

// ==========================================
// COMPONENTES PREMIUM (DARK THEME)
// ==========================================

const SectionCard = ({ title, icon: Icon, color, step, children, className = '' }: { title: string, icon: any, color: string, step?: string, children: React.ReactNode, className?: string }) => (
    <div className={`bg-[#0a0f1a] rounded-2xl border border-slate-800/80 overflow-hidden shadow-2xl ${className}`}>
        <div className={`bg-gradient-to-r ${color} px-6 py-5 border-b border-white/5 flex justify-between items-center`}>
            <div className="flex items-center gap-4">
                <div className="p-2.5 bg-white/10 rounded-xl backdrop-blur-sm shadow-inner">
                    <Icon className="w-5 h-5 text-white" />
                </div>
                <h3 className="text-lg font-bold text-white tracking-wide">{title}</h3>
            </div>
            {step && <span className="text-5xl font-black text-white/5 select-none">{step}</span>}
        </div>
        <div className="p-6 bg-gradient-to-b from-slate-900/50 to-transparent">
            {children}
        </div>
    </div>
);

const InfoCard = ({ emoji, label, value, color = 'bg-slate-900' }: any) => (
    <div className={`${color} rounded-xl p-5 border border-slate-700/50 flex flex-col h-full shadow-lg hover:border-slate-600 transition-all hover:shadow-xl`}>
        <span className="text-3xl mb-3 filter drop-shadow-lg">{emoji}</span>
        <span className="text-[10px] uppercase font-bold text-slate-400 tracking-widest mb-2">{label}</span>
        <p className="text-base text-slate-100 font-medium leading-relaxed">{value || '—'}</p>
    </div>
);

const AlertCard: React.FC<{ alert: { type: string; category: string; message: string; recommended_action: string } }> = ({ alert }) => (
    <div className={`rounded-xl p-5 border-l-4 shadow-lg ${alert.type === 'danger' ? 'bg-red-950/50 border-red-500' : 'bg-amber-950/50 border-amber-500'}`}>
        <div className="flex items-start gap-4">
            <div className={`p-2 rounded-lg ${alert.type === 'danger' ? 'bg-red-500/20' : 'bg-amber-500/20'}`}>
                <AlertTriangle className={`w-5 h-5 ${alert.type === 'danger' ? 'text-red-400' : 'text-amber-400'}`} />
            </div>
            <div className="flex-1">
                <span className={`text-xs font-bold uppercase tracking-wider ${alert.type === 'danger' ? 'text-red-400' : 'text-amber-400'}`}>
                    {alert.category}
                </span>
                <p className="text-sm text-slate-200 mt-2 leading-relaxed">{alert.message}</p>
                <div className="mt-3 flex items-center gap-2 bg-black/30 p-3 rounded-lg border border-slate-700/50">
                    <ArrowRight className="w-4 h-4 text-teal-400" />
                    <span className="text-xs text-teal-300 font-medium">{alert.recommended_action}</span>
                </div>
            </div>
        </div>
    </div>
);

const EmotionBar = ({ label, value, color }: { label: string; value: number; color: string }) => (
    <div className="space-y-2 mb-3">
        <div className="flex justify-between items-end px-1">
            <span className="text-xs font-bold text-slate-300 uppercase tracking-wide">{label}</span>
            <span className={`text-sm font-black ${value > 70 ? 'text-white' : 'text-slate-400'}`}>{value}%</span>
        </div>
        <div className="h-4 bg-slate-900 rounded-full overflow-hidden border border-slate-800 shadow-inner">
            <div
                className={`h-full ${color} rounded-full transition-all duration-1000 ease-out shadow-[0_0_15px_rgba(0,0,0,0.3)]`}
                style={{ width: `${Math.min(value, 100)}%` }}
            />
        </div>
    </div>
);

const PhaseCard = ({ emoji, title, color, step, children, defaultOpen = false }: any) => {
    const [isOpen, setIsOpen] = useState(defaultOpen);

    return (
        <div className={`rounded-xl border border-slate-800 overflow-hidden bg-[#0a0f1a] shadow-lg`}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className={`w-full px-5 py-4 flex items-center justify-between bg-gradient-to-r ${color} hover:brightness-110 transition-all`}
            >
                <div className="flex items-center gap-4">
                    {step && <span className="text-xs font-black text-white/40 bg-white/10 px-2 py-1 rounded">{step}</span>}
                    <span className="text-2xl filter drop-shadow-md">{emoji}</span>
                    <span className="text-white font-bold">{title}</span>
                </div>
                {isOpen ? <ChevronUp className="w-5 h-5 text-white/70" /> : <ChevronDown className="w-5 h-5 text-white/70" />}
            </button>
            {isOpen && (
                <div className="p-6 space-y-4 animate-fade-in bg-gradient-to-b from-slate-900/30 to-transparent">
                    {children}
                </div>
            )}
        </div>
    );
};

const ProtocolCard = ({ icon: Icon, title, color, priority, step, children }: any) => {
    const [isOpen, setIsOpen] = useState(priority === 1);

    return (
        <div className={`rounded-xl border ${isOpen ? 'border-teal-500/50 shadow-teal-900/20 shadow-lg' : 'border-slate-800'} overflow-hidden bg-[#0a0f1a] transition-all`}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className={`w-full px-5 py-4 flex items-center justify-between ${isOpen ? 'bg-teal-950/50' : 'bg-slate-900/50'} hover:bg-slate-900 transition-colors`}
            >
                <div className="flex items-center gap-4">
                    {step && <span className="text-xs font-black text-slate-500 bg-slate-800 px-2 py-1 rounded">{step}</span>}
                    <div className={`p-2.5 rounded-lg ${color} shadow-lg`}>
                        <Icon className="w-4 h-4 text-white" />
                    </div>
                    <span className="text-white font-bold text-sm">{title}</span>
                </div>
                {isOpen ? <ChevronUp className="w-5 h-5 text-slate-500" /> : <ChevronDown className="w-5 h-5 text-slate-500" />}
            </button>
            {isOpen && (
                <div className="p-6 space-y-4 animate-fade-in border-t border-slate-800 bg-gradient-to-b from-slate-900/30 to-transparent">
                    {children}
                </div>
            )}
        </div>
    );
};

const ScriptBox = ({ script }: { script: string }) => (
    <div className="bg-teal-950/40 border border-teal-500/30 rounded-xl p-5 shadow-lg">
        <div className="flex items-center gap-2 mb-3">
            <div className="p-1.5 bg-teal-500/20 rounded-lg">
                <MessageCircle className="w-4 h-4 text-teal-400" />
            </div>
            <span className="text-xs font-bold text-teal-400 uppercase tracking-wider">Fale Assim</span>
        </div>
        <p className="text-sm text-teal-100 italic leading-relaxed">"{script}"</p>
    </div>
);

const QuestionCard: React.FC<{ question: string; type: 'pain' | 'defense' | 'gain' }> = ({ question, type }) => {
    const colors = {
        pain: 'bg-rose-950/50 border-rose-500/30 hover:border-rose-500/50',
        defense: 'bg-blue-950/50 border-blue-500/30 hover:border-blue-500/50',
        gain: 'bg-amber-950/50 border-amber-500/30 hover:border-amber-500/50'
    };
    const icons = {
        pain: '💔',
        defense: '🛡️',
        gain: '🎁'
    };

    return (
        <div className={`${colors[type]} border rounded-xl p-5 hover:scale-[1.02] transition-all cursor-pointer shadow-lg`}>
            <span className="text-2xl mb-3 block filter drop-shadow-md">{icons[type]}</span>
            <p className="text-sm text-slate-100 italic leading-relaxed">"{question}"</p>
        </div>
    );
};

// ==========================================
// COMPONENTE DE EXIBIÇÃO DO RESULTADO
// ==========================================

const AnalysisDisplay: React.FC<{ result: TRGAnalysisResult }> = ({ result }) => {
    const clusters = result.emotion_map?.clusters || {};
    const getClusterValue = (key: string) => {
        const val = clusters[key as keyof typeof clusters];
        return typeof val === 'number' ? val : 0;
    };

    return (
        <div className="space-y-8 animate-fade-in">

            {/* 1. RESUMO EXECUTIVO (Hero Card) */}
            {result.executive_summary && (
                <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 rounded-3xl border border-slate-700 overflow-hidden shadow-2xl">
                    <div className="bg-gradient-to-r from-teal-600 to-emerald-600 px-8 py-5">
                        <div className="flex items-center justify-between">
                            <h2 className="text-xl font-bold text-white flex items-center gap-3">
                                <Target className="w-6 h-6" />
                                Resumo Executivo
                            </h2>
                            {result.executive_summary.risk_level && (
                                <span className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase ${result.executive_summary.risk_level === 'alto' ? 'bg-red-500 text-white' :
                                    result.executive_summary.risk_level === 'médio' ? 'bg-amber-500 text-white' :
                                        'bg-emerald-500 text-white'
                                    }`}>
                                    Risco {result.executive_summary.risk_level}
                                </span>
                            )}
                        </div>
                        <p className="text-white/90 mt-2 text-lg font-medium">
                            {result.executive_summary.headline}
                        </p>
                    </div>

                    <div className="p-8">
                        <div className="grid md:grid-cols-3 gap-6">
                            <InfoCard
                                emoji="💔"
                                label="Ferida Central"
                                value={result.executive_summary.core_wound}
                                color="bg-rose-900/30 border-rose-500/30"
                            />
                            <InfoCard
                                emoji="🛡️"
                                label="Mecanismo de Defesa"
                                value={result.executive_summary.defense_mechanism}
                                color="bg-amber-900/30 border-amber-500/30"
                            />
                            <InfoCard
                                emoji="🎯"
                                label="Ponto de Entrada"
                                value={result.executive_summary.therapeutic_entry_point}
                                color="bg-teal-900/30 border-teal-500/30"
                            />
                        </div>

                        {result.executive_summary.session_priorities && (
                            <div className="mt-6 bg-slate-800/50 rounded-xl p-5">
                                <h4 className="text-xs font-bold text-slate-400 uppercase mb-3 flex items-center gap-2">
                                    <Clock className="w-4 h-4" />
                                    Prioridades das Sessões
                                </h4>
                                <div className="flex flex-wrap gap-3">
                                    {result.executive_summary.session_priorities.map((priority, i) => (
                                        <div key={i} className="flex items-center gap-2 bg-slate-700/50 px-3 py-2 rounded-lg">
                                            <span className="w-6 h-6 rounded-full bg-teal-500 text-white text-xs font-bold flex items-center justify-center">
                                                {i + 1}
                                            </span>
                                            <span className="text-sm text-slate-300">{priority}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* 02. ALERTAS CLÍNICOS */}
            {result.clinical_alerts && result.clinical_alerts.length > 0 && (
                <SectionCard
                    title="Alertas Clínicos (Red Flags)"
                    icon={AlertTriangle}
                    color="from-red-600 to-rose-600"
                    step="02"
                >
                    <div className="grid md:grid-cols-2 gap-5">
                        {result.clinical_alerts.map((alert, i) => (
                            <AlertCard key={i} alert={alert} />
                        ))}
                    </div>
                </SectionCard>
            )}

            {/* 03. MAPA EMOCIONAL (Infográfico) */}
            {result.emotion_map && (
                <SectionCard
                    title="Mapa Emocional"
                    icon={Heart}
                    color="from-teal-600 to-pink-600"
                    step="03"
                >
                    <div className="grid md:grid-cols-2 gap-10">
                        {/* Barras de Clusters */}
                        <div className="space-y-3">
                            <h4 className="text-xs font-bold text-slate-300 uppercase mb-5 flex items-center gap-2 pb-2 border-b border-slate-800">
                                <Activity className="w-4 h-4 text-teal-400" />
                                Intensidade por Cluster
                            </h4>
                            <EmotionBar label="Medo" value={getClusterValue('medo')} color="bg-gradient-to-r from-blue-500 to-blue-400" />
                            <EmotionBar label="Raiva" value={getClusterValue('raiva')} color="bg-gradient-to-r from-red-500 to-red-400" />
                            <EmotionBar label="Tristeza" value={getClusterValue('tristeza')} color="bg-gradient-to-r from-cyan-500 to-cyan-400" />
                            <EmotionBar label="Culpa" value={getClusterValue('culpa')} color="bg-gradient-to-r from-amber-500 to-amber-400" />
                            <EmotionBar label="Ansiedade" value={getClusterValue('ansiedade')} color="bg-gradient-to-r from-teal-500 to-teal-400" />

                            {/* Explicação Didática */}
                            <div className="mt-8 bg-black/30 rounded-xl p-4 border border-slate-700/50">
                                <h5 className="text-[10px] font-bold text-slate-400 uppercase mb-3 flex items-center gap-2">
                                    <HelpCircle className="w-3 h-3" />
                                    Entenda o Gráfico
                                </h5>
                                <div className="space-y-3 text-xs text-slate-300">
                                    <p>
                                        <strong className="text-white">O que é Cluster?</strong><br />
                                        É como uma "Família de Emoções". A IA junta sentimentos parecidos (ex: Pânico e Pavor) na mesma caixa (Medo).
                                    </p>
                                    <p>
                                        <strong className="text-white">O que a % indica?</strong><br />
                                        É o "peso" dessa dor hoje. Se der <span className="text-red-400 font-bold">90%</span>, significa que essa emoção está governando a vida da pessoa.
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Emoções Dominantes e Bloqueadas */}
                        <div className="space-y-8">
                            {/* Altas */}
                            <div className="bg-rose-950/30 rounded-xl p-5 border border-rose-500/20">
                                <h5 className="text-xs font-bold text-rose-400 uppercase mb-4 flex items-center gap-2">
                                    <Zap className="w-4 h-4" />
                                    Emoções em Alta (Dominantes)
                                </h5>
                                <div className="flex flex-wrap gap-2">
                                    {result.emotion_map.dominant_high?.map((emo, i) => (
                                        <span key={i} className="px-4 py-2 rounded-full bg-rose-500/20 text-rose-200 text-sm font-medium border border-rose-500/30 shadow-lg">
                                            ⬆️ {emo}
                                        </span>
                                    ))}
                                </div>
                            </div>

                            {/* Bloqueadas */}
                            <div className="bg-slate-900/50 rounded-xl p-5 border border-slate-700/50">
                                <h5 className="text-xs font-bold text-slate-400 uppercase mb-4 flex items-center gap-2">
                                    <Shield className="w-4 h-4" />
                                    Emoções Bloqueadas (Reprimidas)
                                </h5>
                                <div className="flex flex-wrap gap-2">
                                    {result.emotion_map.blocked?.map((emo, i) => (
                                        <span key={i} className="px-4 py-2 rounded-full bg-slate-800 text-slate-400 text-sm font-medium border border-slate-700">
                                            🚫 {emo}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </SectionCard>
            )}

            {/* 04. ANÁLISE POR FASE (Timeline Visual) */}
            {result.phase_analysis && (
                <SectionCard
                    title="Análise por Fase da Vida"
                    icon={BookOpen}
                    color="from-teal-600 to-cyan-600"
                    step="04"
                >
                    <div className="space-y-4">
                        {result.phase_analysis.infancia && (
                            <PhaseCard emoji="👶" title="Infância" color="from-amber-600 to-orange-600" step="4.1" defaultOpen={true}>
                                <p className="text-slate-200 text-sm leading-relaxed">{result.phase_analysis.infancia.summary}</p>
                            </PhaseCard>
                        )}
                        {result.phase_analysis.mental && (
                            <PhaseCard emoji="🧠" title="Mental / Crenças" color="from-teal-600 to-teal-600" step="4.2">
                                <p className="text-slate-200 text-sm leading-relaxed">{result.phase_analysis.mental.summary}</p>
                            </PhaseCard>
                        )}
                        {result.phase_analysis.vida_pessoal && (
                            <PhaseCard emoji="🏠" title="Vida Atual" color="from-teal-600 to-emerald-600" step="4.3">
                                <p className="text-slate-200 text-sm leading-relaxed">{result.phase_analysis.vida_pessoal.summary}</p>
                            </PhaseCard>
                        )}
                        {result.phase_analysis.emocional && (
                            <PhaseCard emoji="💜" title="Estado Emocional" color="from-rose-600 to-pink-600" step="4.4">
                                <p className="text-slate-200 text-sm leading-relaxed">{result.phase_analysis.emocional.summary}</p>
                            </PhaseCard>
                        )}
                    </div>
                </SectionCard>
            )}

            {/* SEÇÃO REMOVIDA: Protocolo de Reprocessamento */}

            {/* 06. PADRÕES INTERGERACIONAIS */}
            {result.intergenerational_patterns && result.intergenerational_patterns.length > 0 && (
                <SectionCard
                    title="Padrões Intergeracionais"
                    icon={Users}
                    color="from-amber-600 to-orange-600"
                    step="06"
                >
                    <div className="space-y-5">
                        {result.intergenerational_patterns.map((pattern, i) => (
                            <div key={i} className="bg-black/30 rounded-xl p-6 border border-amber-500/20 shadow-lg">
                                <div className="grid md:grid-cols-3 gap-5 items-center">
                                    <div className="bg-slate-900/50 p-4 rounded-lg">
                                        <span className="text-xs font-bold text-slate-400 uppercase block mb-2">👨‍👩‍👧 Padrão dos Pais</span>
                                        <p className="text-sm text-slate-200">{pattern.parent_pattern}</p>
                                    </div>
                                    <div className="flex items-center justify-center">
                                        <div className="bg-amber-500/20 p-3 rounded-full">
                                            <ArrowRight className="w-6 h-6 text-amber-400" />
                                        </div>
                                    </div>
                                    <div className="bg-slate-900/50 p-4 rounded-lg">
                                        <span className="text-xs font-bold text-slate-400 uppercase block mb-2">🔄 Como Repete</span>
                                        <p className="text-sm text-slate-200">{pattern.current_manifestation}</p>
                                    </div>
                                </div>
                                <div className="mt-5 bg-amber-950/40 rounded-xl p-4 border border-amber-500/30">
                                    <span className="text-xs font-bold text-amber-400 uppercase block mb-2">💡 Crença Raiz (Oculta)</span>
                                    <p className="text-base text-amber-100 italic font-medium">"{pattern.underlying_belief}"</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </SectionCard>
            )}

            {/* 07. PERGUNTAS PODEROSAS */}
            {result.powerful_questions && (
                <SectionCard
                    title="Perguntas Poderosas"
                    icon={HelpCircle}
                    color="from-teal-600 to-teal-600"
                    step="07"
                >
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
                        {result.powerful_questions.access_pain?.map((q, i) => (
                            <QuestionCard key={`pain-${i}`} question={q} type="pain" />
                        ))}
                        {result.powerful_questions.break_defense && (
                            <QuestionCard question={result.powerful_questions.break_defense} type="defense" />
                        )}
                    </div>
                </SectionCard>
            )}

            {/* 8. RECADO DO MENTOR */}
            {result.therapist_guidance && (
                <div className="bg-gradient-to-br from-teal-900/50 to-emerald-900/50 rounded-3xl border border-teal-500/30 p-8 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-teal-500/10 rounded-full -translate-y-1/2 translate-x-1/2" />
                    <div className="relative z-10">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="p-3 bg-teal-500 rounded-xl">
                                <Brain className="w-6 h-6 text-white" />
                            </div>
                            <div>
                                <h3 className="text-xl font-bold text-white">Recado do Mentor</h3>
                                <p className="text-xs text-teal-300 uppercase">Para você, terapeuta</p>
                            </div>
                        </div>
                        <div className="bg-slate-900/50 rounded-xl p-6 border border-teal-500/20">
                            <p className="text-slate-200 leading-relaxed text-lg">
                                {result.therapist_guidance}
                            </p>
                        </div>
                        <div className="mt-4 flex items-center gap-2 text-teal-300">
                            <CheckCircle className="w-5 h-5" />
                            <span className="text-sm font-medium">Você está no caminho certo! 💪</span>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

// ==========================================
// COMPONENTE PRINCIPAL
// ==========================================

const TRGSection: React.FC<TRGSectionProps> = ({ onNextStep, onSkip, modelId, initialData, savedName, hasAnamnesis = false }) => {
    const [anamnesisText, setAnamnesisText] = useState('');
    const [patientName, setPatientName] = useState(savedName || '');
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [analyzeStatus, setAnalyzeStatus] = useState<string>('');
    const [elapsedTime, setElapsedTime] = useState(0);
    const [analysisDuration, setAnalysisDuration] = useState<number | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [result, setResult] = useState<TRGAnalysisResult | null>(initialData);
    const timerRef = React.useRef<NodeJS.Timeout | null>(null);

    const handleAnalyze = async (retryCount = 0) => {
        if (!anamnesisText.trim()) {
            setError('Por favor, cole o texto da anamnese antes de analisar.');
            return;
        }

        // Iniciar timer apenas na primeira tentativa
        if (retryCount === 0) {
            setElapsedTime(0);
            setAnalysisDuration(null);
            timerRef.current = setInterval(() => {
                setElapsedTime(prev => prev + 1);
            }, 1000);
        }

        setIsAnalyzing(true);
        setError(null);

        // Mensagens de status "Elite"
        const statusMessages = [
            'Iniciando processamento neural...',
            'Cruzando dados da anamnese...',
            'Identificando padrões de congelamento emocional...',
            'Mapeando feridas centrais...',
            'Analisando mecanismos de defesa...',
            'Consultando protocolos TRG...',
            'Finalizando dossiê clínico...'
        ];

        let msgIndex = 0;
        setAnalyzeStatus(statusMessages[0]);

        const statusInterval = setInterval(() => {
            msgIndex = (msgIndex + 1) % statusMessages.length;
            setAnalyzeStatus(statusMessages[msgIndex]);
        }, 3000);

        const startTime = Date.now();

        try {
            const analysis = await analyzeTRGAnamnesis({ text: anamnesisText }, modelId);

            // Parar timer e calcular duração
            if (timerRef.current) {
                clearInterval(timerRef.current);
                timerRef.current = null;
            }
            const duration = Math.round((Date.now() - startTime) / 1000);
            setAnalysisDuration(elapsedTime + duration);

            // Extrair nome do paciente se não fornecido
            const extractedName = analysis.patient_name || patientName || 'Paciente';
            setPatientName(extractedName);
            setResult(analysis);
            setAnalyzeStatus('');
            setIsAnalyzing(false);
            if (statusInterval) clearInterval(statusInterval);
        } catch (err: any) {
            const errorMsg = err.message || 'Ocorreu um erro ao analisar a anamnese.';

            // Se for erro 429 (rate-limit) e ainda não tentou retry
            if ((errorMsg.includes('429') || errorMsg.includes('rate')) && retryCount < 1) {
                setAnalyzeStatus('⏳ Modelo ocupado. Aguardando 5s para nova tentativa...');

                // Aguarda 5 segundos e tenta novamente
                await new Promise(resolve => setTimeout(resolve, 5000));

                // Tenta mais uma vez (não para isAnalyzing ainda)
                return handleAnalyze(retryCount + 1);
            }

            // Parar timer e status em caso de erro
            if (timerRef.current) {
                clearInterval(timerRef.current);
                timerRef.current = null;
            }
            if (statusInterval) clearInterval(statusInterval);

            // Se falhou definitivamente
            setError(errorMsg);
            setAnalyzeStatus('');
            setIsAnalyzing(false);
        }
    };

    const handleProceed = () => {
        if (result) {
            onNextStep(result, patientName);
        }
    };

    // Se já temos um resultado, mostrar a análise
    if (result) {
        return (
            <div className="animate-fade-in">
                {/* Header com nome do paciente */}
                <div className="flex justify-between items-center mb-8">
                    <div className="flex items-center gap-4">
                        <div>
                            <h2 className="text-2xl font-bold text-white">Análise Completa</h2>
                            <p className="text-slate-400 text-sm">Paciente: {patientName}</p>
                        </div>
                        {analysisDuration !== null && (
                            <span className="text-xs font-mono bg-emerald-500/20 text-emerald-300 px-3 py-1.5 rounded-full flex items-center gap-2 border border-emerald-500/30">
                                <Clock className="w-3 h-3" />
                                {analysisDuration}s
                            </span>
                        )}
                    </div>
                    <div className="flex gap-3">
                        <button
                            onClick={() => setResult(null)}
                            className="text-slate-400 hover:text-white text-sm px-4 py-2 rounded-lg hover:bg-slate-800 transition-all"
                        >
                            Nova Análise
                        </button>
                        <button
                            onClick={handleProceed}
                            className="bg-teal-600 hover:bg-teal-500 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-teal-900/40 hover:scale-105 transition-all"
                        >
                            Próximo: Leitura Corporal <ChevronRight className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                {/* Resultado da análise */}
                <AnalysisDisplay result={result} />

                {/* Footer com botão de prosseguir */}
                <div className="flex justify-end mt-8">
                    <button
                        onClick={handleProceed}
                        className="bg-teal-600 hover:bg-teal-500 text-white px-8 py-4 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-teal-900/40 hover:scale-105 transition-all"
                    >
                        Ir para Leitura Corporal <ChevronRight className="w-5 h-5" />
                    </button>
                </div>
            </div>
        );
    }

    // Tela de entrada de anamnese
    return (
        <div className="max-w-4xl mx-auto animate-fade-in">
            <div className="text-center mb-10">
                <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-teal-500 to-emerald-600 rounded-2xl shadow-lg shadow-teal-900/40 mb-6">
                    <FileText className="w-10 h-10 text-white" />
                </div>
                <h2 className="text-3xl font-bold text-white mb-3">Análise da Anamnese</h2>
                <p className="text-slate-400 max-w-xl mx-auto">
                    Cole o texto da anamnese abaixo para que a IA identifique padrões, traumas e sugira o protocolo ideal.
                </p>
            </div>

            {/* Área de texto */}
            <div className="bg-slate-900/60 backdrop-blur-sm rounded-2xl border border-slate-700 p-6 mb-6">
                <div className="flex items-center justify-between mb-3">
                    <label className="text-sm font-bold text-slate-300 flex items-center gap-2">
                        <Brain className="w-4 h-4 text-teal-500" />
                        Texto da Anamnese
                    </label>

                    {/* Timer / Duração */}
                    {isAnalyzing && (
                        <span className="text-xs font-mono bg-teal-500/20 text-teal-300 px-3 py-1 rounded-full flex items-center gap-2 animate-pulse">
                            <Clock className="w-3 h-3" />
                            {elapsedTime}s
                        </span>
                    )}
                    {!isAnalyzing && analysisDuration !== null && (
                        <span className="text-xs font-mono bg-emerald-500/20 text-emerald-300 px-3 py-1 rounded-full flex items-center gap-2">
                            ✅ Análise em {analysisDuration}s
                        </span>
                    )}
                </div>
                <textarea
                    value={anamnesisText}
                    onChange={(e) => setAnamnesisText(e.target.value)}
                    placeholder="Cole aqui o texto completo da anamnese do paciente..."
                    className="w-full h-64 bg-slate-800 border border-slate-700 rounded-xl p-4 text-slate-200 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent resize-none custom-scrollbar"
                />

                {/* Nome do paciente (opcional) */}
                <div className="mt-4">
                    <label className="block text-xs font-bold text-slate-400 mb-2">
                        Nome do Paciente (opcional)
                    </label>
                    <input
                        type="text"
                        value={patientName}
                        onChange={(e) => setPatientName(e.target.value)}
                        placeholder="Será extraído automaticamente se não preenchido"
                        className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-slate-200 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                    />
                </div>
            </div>

            {/* Erro */}
            {error && (
                <div className={`p-5 rounded-xl mb-6 ${error.includes('429') || error.includes('rate') ? 'bg-amber-500/10 border border-amber-500/30' : 'bg-red-500/10 border border-red-500/30'}`}>
                    <div className="flex items-start gap-3">
                        <AlertTriangle className={`w-6 h-6 flex-shrink-0 ${error.includes('429') || error.includes('rate') ? 'text-amber-400' : 'text-red-400'}`} />
                        <div className="flex-1">
                            {error.includes('429') || error.includes('rate') ? (
                                <>
                                    <h4 className="text-amber-200 font-bold mb-2">⚠️ Modelo temporariamente indisponível</h4>
                                    <p className="text-amber-100/80 text-sm mb-4">
                                        O modelo selecionado está com muitos acessos no momento (rate-limit).
                                        Isso é normal em modelos gratuitos populares.
                                    </p>
                                    <div className="flex flex-wrap gap-3">
                                        <button
                                            onClick={() => { setError(null); handleAnalyze(); }}
                                            className="bg-amber-600 hover:bg-amber-500 text-white px-4 py-2 rounded-lg font-medium text-sm flex items-center gap-2 transition-all"
                                        >
                                            🔄 Tentar Novamente
                                        </button>
                                        <button
                                            onClick={() => window.dispatchEvent(new CustomEvent('openSettings'))}
                                            className="bg-slate-700 hover:bg-slate-600 text-white px-4 py-2 rounded-lg font-medium text-sm flex items-center gap-2 transition-all"
                                        >
                                            ⚙️ Trocar Modelo
                                        </button>
                                    </div>
                                    <p className="text-amber-100/60 text-xs mt-3">
                                        💡 Dica: O modelo <strong>Groq Llama 3.3 70B</strong> quase nunca fica indisponível!
                                    </p>
                                </>
                            ) : (
                                <span className="text-red-200">{error}</span>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Botões */}
            <div className="flex justify-between items-center">
                <button
                    onClick={onSkip}
                    className="text-slate-400 hover:text-white text-sm flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-slate-800 transition-all"
                >
                    <SkipForward className="w-4 h-4" />
                    Pular para Leitura Corporal
                </button>

                <button
                    onClick={() => handleAnalyze()}
                    disabled={isAnalyzing || !anamnesisText.trim()}
                    className="bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 disabled:from-slate-700 disabled:to-slate-700 disabled:cursor-not-allowed text-white px-8 py-4 rounded-xl font-bold flex items-center gap-3 shadow-lg shadow-teal-900/40 hover:scale-105 disabled:hover:scale-100 transition-all"
                >
                    {isAnalyzing ? (
                        <>
                            <Loader2 className="w-5 h-5 animate-spin" />
                            {analyzeStatus || 'Analisando...'}
                        </>
                    ) : (
                        <>
                            <Brain className="w-5 h-5" />
                            Analisar com IA
                        </>
                    )}
                </button>
            </div>

            {/* Dicas Detalhadas - OCULTADO */}
            {false && (
                <div className="mt-10 bg-slate-900/40 border border-slate-800 rounded-2xl overflow-hidden">
                    <div className="bg-gradient-to-r from-cyan-600 to-teal-600 px-6 py-4">
                        <h4 className="text-white font-bold flex items-center gap-2">
                            <HelpCircle className="w-5 h-5" />
                            Como coletar uma anamnese completa para TRG
                        </h4>
                        <p className="text-cyan-200 text-sm mt-1">
                            Você pode fazer as seguintes perguntas ao seu paciente para obter as informações necessárias
                        </p>
                    </div>

                    <div className="p-6 space-y-6">
                        {/* FASE 1: INFÂNCIA */}
                        <div className="bg-amber-900/20 border border-amber-500/20 rounded-xl p-5">
                            <h5 className="text-amber-400 font-bold text-sm uppercase mb-3 flex items-center gap-2">
                                👶 Fase 1 - Infância (A Raiz de Tudo)
                            </h5>
                            <p className="text-slate-400 text-xs mb-4">
                                Os primeiros anos formam as bases de todos os padrões. Investigue:
                            </p>
                            <div className="grid md:grid-cols-2 gap-3">
                                <div className="bg-slate-800/50 p-3 rounded-lg">
                                    <p className="text-slate-300 text-sm italic">"Como era a relação dos seus pais? Eles brigavam muito?"</p>
                                </div>
                                <div className="bg-slate-800/50 p-3 rounded-lg">
                                    <p className="text-slate-300 text-sm italic">"O que você precisava fazer para ser amada(o) na sua casa?"</p>
                                </div>
                                <div className="bg-slate-800/50 p-3 rounded-lg">
                                    <p className="text-slate-300 text-sm italic">"Aconteceu algum fato marcante na sua infância que você ainda lembra?"</p>
                                </div>
                                <div className="bg-slate-800/50 p-3 rounded-lg">
                                    <p className="text-slate-300 text-sm italic">"Você se sentia amada(o) incondicionalmente ou tinha que merecer?"</p>
                                </div>
                                <div className="bg-slate-800/50 p-3 rounded-lg">
                                    <p className="text-slate-300 text-sm italic">"Você foi criada pelos pais ou por outra pessoa?"</p>
                                </div>
                                <div className="bg-slate-800/50 p-3 rounded-lg">
                                    <p className="text-slate-300 text-sm italic">"Seus pais demonstravam afeto? De que forma?"</p>
                                </div>
                            </div>
                        </div>

                        {/* FASE 2: MENTAL */}
                        <div className="bg-teal-900/20 border border-teal-500/20 rounded-xl p-5">
                            <h5 className="text-teal-400 font-bold text-sm uppercase mb-3 flex items-center gap-2">
                                🧠 Fase 2 - Mental (Crenças Formadas)
                            </h5>
                            <p className="text-slate-400 text-xs mb-4">
                                As crenças são a "programação" que roda automaticamente. Descubra:
                            </p>
                            <div className="grid md:grid-cols-2 gap-3">
                                <div className="bg-slate-800/50 p-3 rounded-lg">
                                    <p className="text-slate-300 text-sm italic">"O que você pensa sobre você mesma(o)? Se descreva."</p>
                                </div>
                                <div className="bg-slate-800/50 p-3 rounded-lg">
                                    <p className="text-slate-300 text-sm italic">"Quando você olha no espelho, o que pensa?"</p>
                                </div>
                                <div className="bg-slate-800/50 p-3 rounded-lg">
                                    <p className="text-slate-300 text-sm italic">"Você se considera uma pessoa de sorte ou de azar?"</p>
                                </div>
                                <div className="bg-slate-800/50 p-3 rounded-lg">
                                    <p className="text-slate-300 text-sm italic">"O que você ouviu tantas vezes que acabou acreditando ser verdade?"</p>
                                </div>
                            </div>
                        </div>

                        {/* FASE 3: VIDA ATUAL */}
                        <div className="bg-teal-900/20 border border-teal-500/20 rounded-xl p-5">
                            <h5 className="text-teal-400 font-bold text-sm uppercase mb-3 flex items-center gap-2">
                                🏠 Fase 3 - Vida Atual
                            </h5>
                            <p className="text-slate-400 text-xs mb-4">
                                Os padrões do passado aparecem nos relacionamentos atuais. Pergunte:
                            </p>
                            <div className="grid md:grid-cols-2 gap-3">
                                <div className="bg-slate-800/50 p-3 rounded-lg">
                                    <p className="text-slate-300 text-sm italic">"Como está seu relacionamento com seu parceiro(a)?"</p>
                                </div>
                                <div className="bg-slate-800/50 p-3 rounded-lg">
                                    <p className="text-slate-300 text-sm italic">"Você sente que pertence à sua família? E aos amigos?"</p>
                                </div>
                                <div className="bg-slate-800/50 p-3 rounded-lg">
                                    <p className="text-slate-300 text-sm italic">"Qual o principal conflito que você está vivendo hoje?"</p>
                                </div>
                                <div className="bg-slate-800/50 p-3 rounded-lg">
                                    <p className="text-slate-300 text-sm italic">"Você repete algum padrão dos seus pais que não gostaria?"</p>
                                </div>
                            </div>
                        </div>

                        {/* FASE 4: EMOCIONAL */}
                        <div className="bg-rose-900/20 border border-rose-500/20 rounded-xl p-5">
                            <h5 className="text-rose-400 font-bold text-sm uppercase mb-3 flex items-center gap-2">
                                💜 Fase 4 - Estado Emocional
                            </h5>
                            <p className="text-slate-400 text-xs mb-4">
                                As emoções atuais revelam o que precisa ser tratado. Investigue:
                            </p>
                            <div className="grid md:grid-cols-2 gap-3">
                                <div className="bg-slate-800/50 p-3 rounded-lg">
                                    <p className="text-slate-300 text-sm italic">"Quais são seus maiores medos HOJE?"</p>
                                </div>
                                <div className="bg-slate-800/50 p-3 rounded-lg">
                                    <p className="text-slate-300 text-sm italic">"Você sente muita raiva? De quem ou do quê?"</p>
                                </div>
                                <div className="bg-slate-800/50 p-3 rounded-lg">
                                    <p className="text-slate-300 text-sm italic">"Você se sente mais pressionada pelo PASSADO ou pelo FUTURO?"</p>
                                </div>
                                <div className="bg-slate-800/50 p-3 rounded-lg">
                                    <p className="text-slate-300 text-sm italic">"Que sentimentos você costuma 'engolir' em vez de expressar?"</p>
                                </div>
                                <div className="bg-slate-800/50 p-3 rounded-lg">
                                    <p className="text-slate-300 text-sm italic">"Você se vê mais como VÍTIMA ou como RESPONSÁVEL pela sua vida?"</p>
                                </div>
                                <div className="bg-slate-800/50 p-3 rounded-lg">
                                    <p className="text-slate-300 text-sm italic">"O que você GANHA ficando nessa situação de dor?"</p>
                                </div>
                            </div>
                        </div>

                        {/* DICA FINAL */}
                        <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-4 text-center">
                            <p className="text-slate-400 text-sm">
                                💡 <strong className="text-teal-400">Dica:</strong> Quanto mais detalhes você coletar, mais precisa será a análise da IA.
                                Anote as respostas exatamente como o paciente falar - as palavras dele são muito importantes!
                            </p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TRGSection;
