import React, { useState, useEffect } from 'react';
import {
    Settings, Key,
    ShieldCheck, Database,
    LayoutGrid, Globe, Server, Check, X, Zap,
    Lock, Eye, PenTool, Image as ImageIcon, MessageCircle,
    Command, FileText, Sparkles, Wand2
} from 'lucide-react';
import { groqManager } from '../services/GroqManager';

// Tipos ----------------------------------------------------------------------
interface AIConfig {
    // Configuração antiga (para migração/compatibilidade)
    textModel?: string;
    imageModel?: string;

    // Nova Configuração por Função (V2.1)
    activeModels: {
        trgAnalysis: string;   // Escrever relatório da anamnese
        trgChat: string;       // Chat com o Mestre TRG
        bodyReading: string;   // Leitura corporal (visão)
        marketing: string;     // Posts e copy (Impactar)
        imageGen: string;      // Geração de imagens
        portraitGen: string;   // Ensaios fotográficos (retratos)
    };

    googleApiKey?: string;
    openRouterApiKey?: string;
    replicateApiKey?: string;
    enableFallback?: boolean;
    isFreeMode?: boolean;
}

const AI_CONFIG_KEY = 'trgConteudo_aiConfig';

const DEFAULT_CONFIG: AIConfig = {
    activeModels: {
        trgAnalysis: 'groq/llama-3.3-70b-versatile',
        trgChat: 'groq/llama-3.3-70b-versatile',
        bodyReading: 'gemini-2.5-flash', // Gemini aceita imagens maiores
        marketing: 'groq/llama-3.3-70b-versatile',
        imageGen: 'imagen-4.0-fast-generate-001', // Otimizado: Fast por padrão
        portraitGen: 'gemini-2.5-flash-image' // Nano Banana como padrão (Google)
    },
    textModel: 'groq/llama-3.3-70b-versatile',
    imageModel: 'imagen-4.0-fast-generate-001',
    googleApiKey: '',
    openRouterApiKey: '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',
    replicateApiKey: '',
    enableFallback: true,
    isFreeMode: false
};

const getAIConfig = (): AIConfig => {
    try {
        const stored = localStorage.getItem(AI_CONFIG_KEY);
        if (stored) {
            const parsed = JSON.parse(stored);
            let config = { ...DEFAULT_CONFIG, ...parsed };

            // Migração V1 -> V2 (Auto-repair)
            if (!config.activeModels) {
                config.activeModels = {
                    trgAnalysis: parsed.textModel || DEFAULT_CONFIG.activeModels.trgAnalysis,
                    trgChat: parsed.textModel || DEFAULT_CONFIG.activeModels.trgChat,
                    bodyReading: DEFAULT_CONFIG.activeModels.bodyReading,
                    marketing: parsed.textModel || DEFAULT_CONFIG.activeModels.marketing,
                    imageGen: parsed.imageModel || DEFAULT_CONFIG.activeModels.imageGen
                };
            }

            // Migração V2 -> V2.1 (Rename therapy -> trg)
            if ((config.activeModels as any).therapy) {
                config.activeModels.trgAnalysis = (config.activeModels as any).therapy;
                config.activeModels.trgChat = (config.activeModels as any).therapy;
                delete (config.activeModels as any).therapy;
            }
            if ((config.activeModels as any).therapyAnalysis) {
                config.activeModels.trgAnalysis = (config.activeModels as any).therapyAnalysis;
                delete (config.activeModels as any).therapyAnalysis;
            }
            if ((config.activeModels as any).therapyChat) {
                config.activeModels.trgChat = (config.activeModels as any).therapyChat;
                delete (config.activeModels as any).therapyChat;
            }
            if ((config.activeModels as any).vision) {
                config.activeModels.bodyReading = (config.activeModels as any).vision;
                delete (config.activeModels as any).vision;
            }

            // Migração V2.2 (Remove GPT-OSS models e modelos descontinuados)
            Object.keys(config.activeModels).forEach(key => {
                const model = config.activeModels[key as keyof typeof config.activeModels];
                if (model && (
                    model.includes('gpt-oss') ||
                    model.includes('deepseek-r1') ||
                    model.includes('llama-3.2-11b') ||
                    model.includes('llama-3.2-90b') ||
                    model.includes('vision-preview') || // Remove modelos *-vision-preview descontinuados
                    model.includes('qwen') ||
                    model.includes('gemma')
                )) {
                    // Revert to safe default
                    config.activeModels[key as keyof typeof config.activeModels] = DEFAULT_CONFIG.activeModels[key as keyof typeof config.activeModels];
                }
            });

            // Ensure deep merge safety
            config.activeModels = { ...DEFAULT_CONFIG.activeModels, ...config.activeModels };

            return config;
        }
        return DEFAULT_CONFIG;
    } catch {
        return DEFAULT_CONFIG;
    }
};

const saveAIConfig = (config: AIConfig) => {
    // Sync legacy fields for backward compatibility
    const legacyConfig = {
        ...config,
        textModel: config.activeModels.marketing,
        imageModel: config.activeModels.imageGen
    };
    localStorage.setItem(AI_CONFIG_KEY, JSON.stringify(legacyConfig));
};

// Dados de Modelos por Função --------------------------------------------------
interface ModelOption {
    id: string;
    name: string;
    desc: string;
    provider: 'google' | 'groq' | 'openrouter' | 'replicate';
    cost: 'FREE' | 'LOW' | 'HIGH';
    tags: string[];
    requiresKey?: 'google' | 'openrouter' | 'replicate' | 'groq'; // Se precisa de chave específica
}

const FUNCTION_MODELS = {
    TRG_ANALYSIS: {
        title: "📝 Análise TRG + Dossiê",
        icon: <FileText className="text-rose-400" />,
        desc: "Analisa a anamnese e GERA O DOSSIÊ/RELATÓRIO FINAL do paciente. Precisa de contexto longo e precisão.",
        configKey: 'trgAnalysis',
        models: [
            // Ordenado por velocidade: Groq primeiro, depois Google
            { id: 'groq/llama-3.3-70b-versatile', name: '⚡ Llama 3.3 70B (Groq)', provider: 'groq', cost: 'FREE', desc: 'ULTRA RÁPIDO (300t/s). Melhor opção!', tags: ['🥇 Fastest', 'Groq'], requiresKey: 'groq' },
            { id: 'gemini-2.5-flash', name: '💎 Gemini 2.5 Flash', provider: 'google', cost: 'BAIXO', desc: 'A nova geração. Mais rápido e inteligente.', tags: ['New', '2.5', 'Google'], requiresKey: 'google' },
            { id: 'gemini-1.5-flash', name: '⚡ Gemini 1.5 Flash', provider: 'google', cost: 'BAIXO', desc: 'Estável e econômico.', tags: ['Estável', 'Google'], requiresKey: 'google' },
        ] as ModelOption[]
    },
    TRG_CHAT: {
        title: "💬 Chat Mestre TRG",
        icon: <MessageCircle className="text-cyan-400" />,
        desc: "O chatbot mentor. Precisa ser rápido e conversacional.",
        configKey: 'trgChat',
        models: [
            { id: 'groq/llama-3.3-70b-versatile', name: '⚡ Llama 3.3 70B (Groq)', provider: 'groq', cost: 'FREE', desc: 'ULTRA RÁPIDO! Melhor para chat.', tags: ['🥇 Fastest', 'Groq'], requiresKey: 'groq' },
            { id: 'gemini-2.5-flash', name: '💎 Gemini 2.5 Flash', provider: 'google', cost: 'LOW', desc: 'Chat rápido e inteligente (Nova Geração).', tags: ['New', '2.5', 'Google'], requiresKey: 'google' },
        ] as ModelOption[]
    },
    BODY_READING: {
        title: "👁️ Leitura Corporal",
        icon: <Eye className="text-teal-400" />,
        desc: "Analisa fotos do paciente. Requer modelo de visão.",
        configKey: 'bodyReading',
        models: [
            { id: 'gemini-2.5-flash', name: '⚡ Gemini 2.5 Flash', provider: 'google', cost: 'FREE', desc: 'Melhor visão e precisão corporal (2.5). Aceita imagens grandes.', tags: ['Recomendado', '2.5'], requiresKey: 'google' },
            { id: 'groq/meta-llama/llama-4-scout-17b-16e-instruct', name: '🔵 Llama 4 Scout 17B', provider: 'groq', cost: 'FREE', desc: 'Llama 4 com visão via Groq (imagens comprimidas auto).', tags: ['Free', 'Visão', 'Llama 4'], requiresKey: 'groq' },
            { id: 'groq/meta-llama/llama-4-maverick-17b-128e-instruct', name: '🔵 Llama 4 Maverick 17B', provider: 'groq', cost: 'FREE', desc: 'Maverick com visão (128 especialistas, comprime auto).', tags: ['Free', 'Visão', 'Llama 4'], requiresKey: 'groq' },
        ] as ModelOption[]
    },
    MARKETING: {
        title: "⚡ Marketing & Copy",
        icon: <Sparkles className="text-amber-400" />,
        desc: "Gera posts, legendas e roteiros no Impactar.",
        configKey: 'marketing',
        models: [
            { id: 'groq/llama-3.3-70b-versatile', name: '⚡ Llama 3.3 70B (Groq)', provider: 'groq', cost: 'FREE', desc: 'Texto altamente persuasivo e rápido.', tags: ['Groq', 'Marketing'], requiresKey: 'groq' },
            { id: 'gemini-2.5-flash', name: '💎 Gemini 2.5 Flash', provider: 'google', cost: 'LOW', desc: 'Excelente para copy criativo (2.5).', tags: ['New', '2.5', 'Google'], requiresKey: 'google' },
            { id: 'gemini-1.5-flash', name: '⚡ Gemini 1.5 Flash', provider: 'google', cost: 'LOW', desc: 'Excelente para copy criativo e longo.', tags: ['Google', 'Premium-Lite'], requiresKey: 'google' },
        ] as ModelOption[]
    },
    IMAGE_GEN: {
        title: "🎨 Geração de Imagens",
        icon: <ImageIcon className="text-teal-400" />,
        desc: "Cria imagens, retratos e assets visuais.",
        configKey: 'imageGen',
        models: [
            { id: 'replicate/juggernaut-xl-v9', name: '👑 Juggernaut XL v9', provider: 'replicate', cost: 'LOW', desc: 'O "Coringa" da alta qualidade. Versátil e fotorrealista. | 💰 R$ 0,04/img', tags: ['⭐ Recomendado', 'Replicate'], requiresKey: 'replicate' },
            { id: 'replicate/realvisxl-v4', name: '📸 RealVis XL v4', provider: 'replicate', cost: 'LOW', desc: 'Fotorrealismo extremo. Pele, texturas e luz perfeitas. | 💰 R$ 0,05/img', tags: ['Realismo', 'Replicate'], requiresKey: 'replicate' },
            { id: 'imagen-4.0-fast-generate-001', name: '⚡ Google Imagen 4 (Fast)', provider: 'google', cost: 'LOW', desc: 'Versão rápida do Imagen 4 Google.', tags: ['Google', 'Fast'], requiresKey: 'google' },
            { id: 'replicate/sdxl-turbo', name: '🚀 SDXL Turbo', provider: 'replicate', cost: 'LOW', desc: 'Velocidade em tempo real (1-2s). Custo mínimo. | 💰 R$ 0,01/img', tags: ['Turbo', 'Econômico'], requiresKey: 'replicate' },
            { id: 'replicate/flux-schnell', name: '🥈 Flux Schnell', provider: 'replicate', cost: 'LOW', desc: 'Velocidade e aderência a texto insana. | 💰 R$ 0,02/img', tags: ['Turbo', 'Replicate'], requiresKey: 'replicate' },
            { id: 'replicate/playground-v2.5', name: '🎨 Playground v2.5', provider: 'replicate', cost: 'LOW', desc: 'Estética agradável e cores vibrantes. | 💰 R$ 0,05/img', tags: ['Aesthetic', 'Replicate'], requiresKey: 'replicate' },
            { id: 'replicate/dreamshaper-xl', name: '🌌 DreamShaper XL', provider: 'replicate', cost: 'LOW', desc: 'Estilo "dreamy", artístico e cinematográfico. | 💰 R$ 0,03/img', tags: ['Artístico', 'Replicate'], requiresKey: 'replicate' },
            { id: 'gemini-2.5-flash-image', name: '🥉 Nano Banana Flash Lite', provider: 'google', cost: 'FREE', desc: 'Geração básica via Gemini Multimodal. | 💰 Gratuito', tags: ['Free', 'Google'], requiresKey: 'google' },
        ] as ModelOption[]
    },
    PORTRAIT_GEN: {
        title: "📸 Ensaios Fotográficos (Retratos)",
        icon: <Wand2 className="text-teal-400" />,
        desc: "Geração de fotos profissionais de terapeutas mantendo a identidade.",
        configKey: 'portraitGen',
        models: [
            { id: 'replicate/realvisxl-v4-ip-adapter', name: '👑 RealVisXL v4 IP-Adapter', provider: 'replicate', cost: 'LOW', desc: 'Melhor fidelidade ao rosto. Mantém identidade em novos estilos. | 💰 R$ 0,12/img', tags: ['⭐ Melhor', 'Replicate'], requiresKey: 'replicate' },
            { id: 'replicate/juggernaut-xl-v9-controlnet-face-id', name: '🎭 Juggernaut ControlNet', provider: 'replicate', cost: 'LOW', desc: 'Mantém pose e expressão facial exatas da referência. | 💰 R$ 0,12/img', tags: ['Controle', 'Replicate'], requiresKey: 'replicate' },
            { id: 'replicate/juggernaut-xl-v9', name: '🎨 Juggernaut img2img', provider: 'replicate', cost: 'LOW', desc: 'Reinterpretação artística criativa da foto original. | 💰 R$ 0,06/img', tags: ['Criativo', 'Replicate'], requiresKey: 'replicate' },
            { id: 'gemini-2.5-flash-image', name: '🥇 Nano Banana Flash Lite', provider: 'google', cost: 'FREE', desc: '⚡ ULTRA RÁPIDO: Geração nativa via Multimodalidade | 💰 Gratuito/Baixo', tags: ['🥇 Fastest', 'Google', 'FREE'], requiresKey: 'google' },
        ] as ModelOption[]
    }
};

// Componente Principal -------------------------------------------------------
const GlobalSettingsModal: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
    const [activeTab, setActiveTab] = useState<'switchboard' | 'vault'>('switchboard');
    const [config, setConfig] = useState<AIConfig>(getAIConfig());
    const [groqKeys, setGroqKeys] = useState(groqManager.getKeys());
    const [newGroqKey, setNewGroqKey] = useState('');
    const [saveSuccess, setSaveSuccess] = useState(false);

    useEffect(() => {
        if (isOpen) {
            setConfig(getAIConfig());
            setGroqKeys([...groqManager.getKeys()]);
        }
    }, [isOpen]);

    const handleSave = () => {
        saveAIConfig(config);
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 2000);
    };

    const updateActiveModel = (configKey: string, modelId: string) => {
        setConfig(prev => ({
            ...prev,
            activeModels: {
                ...prev.activeModels,
                [configKey]: modelId
            }
        }));
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-md z-[999] flex items-center justify-center p-4 animate-fade-in">
            <div className="bg-slate-900 border border-slate-700 w-full max-w-6xl h-[90vh] rounded-3xl shadow-2xl flex overflow-hidden flex-col md:flex-row">

                {/* 1. Sidebar NAVEGAÇÃO */}
                <div className="w-full md:w-64 bg-slate-950 border-r border-slate-800 flex flex-col shrink-0">
                    <div className="p-6 pb-4 flex items-start justify-between">
                        <div>
                            <h2 className="text-xl font-bold bg-gradient-to-r from-cyan-400 to-cyan-400 bg-clip-text text-transparent italic flex items-center gap-2">
                                <Command className="text-cyan-500" size={20} />
                                MISSION CONTROL v2.4
                            </h2>
                            <p className="text-xs text-slate-500 mt-1">Central de Inteligência Artificial</p>
                        </div>
                        <button
                            onClick={onClose}
                            className="p-3 text-slate-500 hover:text-white hover:bg-slate-800 rounded-lg transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center"
                            title="Fechar"
                        >
                            <X size={20} />
                        </button>
                    </div>

                    <div className="flex-1 px-3 py-2 space-y-2">
                        <button
                            onClick={() => setActiveTab('switchboard')}
                            className={`w-full text-left p-3 rounded-xl transition-all flex items-center gap-3 ${activeTab === 'switchboard'
                                ? 'bg-cyan-600 text-white shadow-lg shadow-cyan-900/50'
                                : 'text-slate-400 hover:bg-slate-900 hover:text-white'
                                }`}
                        >
                            <LayoutGrid size={18} />
                            <div>
                                <div className="font-bold text-sm">Funções da IA</div>
                                <div className="text-[10px] opacity-70">5 funções configuráveis</div>
                            </div>
                        </button>

                        <button
                            onClick={() => setActiveTab('vault')}
                            className={`w-full text-left p-3 rounded-xl transition-all flex items-center gap-3 ${activeTab === 'vault'
                                ? 'bg-amber-600 text-white shadow-lg shadow-amber-900/50'
                                : 'text-slate-400 hover:bg-slate-900 hover:text-white'
                                }`}
                        >
                            <ShieldCheck size={18} />
                            <div>
                                <div className="font-bold text-sm">Cofre de Chaves</div>
                                <div className="text-[10px] opacity-70">API Keys seguras</div>
                            </div>
                        </button>

                        <div className="mt-auto pt-4 px-1">
                            <div className={`rounded-xl p-3 border transition-all ${config.isFreeMode ? 'bg-cyan-900/30 border-cyan-500/50' : 'bg-slate-900/50 border-slate-800'}`}>
                                <div className="flex items-center justify-between mb-2">
                                    <div className="flex items-center gap-2">
                                        <Sparkles size={14} className={config.isFreeMode ? 'text-amber-400' : 'text-slate-500'} />
                                        <span className={`text-xs font-bold ${config.isFreeMode ? 'text-white' : 'text-slate-400'}`}>Modo Gratuito</span>
                                    </div>
                                    <button
                                        onClick={() => setConfig(prev => ({ ...prev, isFreeMode: !prev.isFreeMode }))}
                                        className={`relative w-10 h-5 rounded-full transition-colors duration-300 ${config.isFreeMode ? 'bg-cyan-500' : 'bg-slate-700'}`}
                                    >
                                        <div className={`absolute top-1 left-1 bg-white w-3 h-3 rounded-full shadow-md transform transition-transform duration-300 ${config.isFreeMode ? 'translate-x-5' : 'translate-x-0'}`} />
                                    </button>
                                </div>
                                <p className="text-[10px] text-slate-500 leading-tight">
                                    Gera apenas prompts. Ideal para usar com LM Arena ou Midjourney.
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="p-4 border-t border-slate-800">
                        <div className="flex items-center gap-2 text-xs text-slate-600 px-2">
                            <Lock size={12} />
                            <span>Dados salvos localmente</span>
                        </div>
                    </div>
                </div>

                {/* 2. Conteúdo Principal */}
                <div className="flex-1 flex flex-col bg-slate-900/50 min-h-0">

                    {/* TAB: FUNÇÕES DA IA */}
                    {activeTab === 'switchboard' && (
                        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
                            <header className="mb-8">
                                <h2 className="text-3xl font-bold text-white mb-2">Funções da IA</h2>
                                <p className="text-slate-400">Escolha o melhor modelo para cada função da aplicação.</p>
                            </header>

                            <div className="space-y-10">
                                {Object.entries(FUNCTION_MODELS).map(([key, section]) => {
                                    const currentSelected = config.activeModels[section.configKey as keyof typeof config.activeModels];

                                    return (
                                        <section key={key} className="space-y-4">
                                            <div className="flex items-center gap-3 mb-4">
                                                <div className="p-2 bg-slate-800 rounded-lg border border-slate-700">
                                                    {section.icon}
                                                </div>
                                                <div>
                                                    <h3 className="text-lg font-bold text-white">
                                                        {section.title}
                                                    </h3>
                                                    <p className="text-sm text-slate-500">{section.desc}</p>
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                                                {section.models.map(model => {
                                                    const isSelected = currentSelected === model.id;
                                                    return (
                                                        <button
                                                            key={model.id}
                                                            onClick={() => updateActiveModel(section.configKey, model.id)}
                                                            className={`relative group text-left p-5 rounded-xl border transition-all h-full flex flex-col justify-between ${isSelected
                                                                ? 'bg-cyan-500/10 border-cyan-500 shadow-lg shadow-cyan-500/10'
                                                                : 'bg-slate-800/40 border-slate-700 hover:border-slate-500 hover:bg-slate-800'
                                                                }`}
                                                        >
                                                            {isSelected && (
                                                                <div className="absolute -top-2 -right-2 bg-cyan-500 text-white p-1 rounded-full shadow-lg z-10">
                                                                    <Check size={12} strokeWidth={4} />
                                                                </div>
                                                            )}

                                                            <div className="w-full">
                                                                <div className="flex justify-between items-start mb-3 gap-2">
                                                                    <div className="flex gap-1.5 flex-wrap">
                                                                        {model.tags.map(tag => (
                                                                            <span key={tag} className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-700 text-slate-300 border border-slate-600 uppercase whitespace-nowrap">
                                                                                {tag}
                                                                            </span>
                                                                        ))}
                                                                    </div>
                                                                    <span className={`text-[10px] font-bold shrink-0 px-2 py-0.5 rounded-full border ${model.cost === 'FREE' ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' :
                                                                        model.cost === 'LOW' ? 'bg-blue-500/20 text-blue-400 border-blue-500/30' :
                                                                            'bg-amber-500/20 text-amber-400 border-amber-500/30'
                                                                        }`}>
                                                                        {model.cost === 'FREE' ? '⚡ GRATUITO' : model.cost === 'LOW' ? '⚡ ECONÔMICO' : '💎 PREMIUM'}
                                                                    </span>
                                                                </div>

                                                                <h4 className={`font-bold text-base mb-1.5 ${isSelected ? 'text-cyan-300' : 'text-slate-200'}`}>
                                                                    {model.name}
                                                                </h4>

                                                                <div className="flex items-center gap-1.5 mb-3 text-[10px] text-slate-500 uppercase tracking-wider font-bold">
                                                                    {model.provider === 'google' && <Globe size={12} />}
                                                                    {model.provider === 'groq' && <Zap size={12} />}
                                                                    {model.provider === 'replicate' && <Database size={12} />}
                                                                    {model.provider === 'openrouter' && <Server size={12} />}
                                                                    {model.provider}
                                                                </div>
                                                            </div>

                                                            <p className="text-sm text-slate-400 leading-relaxed border-t border-slate-700/50 pt-3 mt-1">
                                                                {model.desc}
                                                            </p>
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        </section>
                                    );
                                })}
                            </div>

                            {/* FREE MODE TOGGLE MOVED TO SIDEBAR */}
                        </div>
                    )}

                    {/* TAB: COFRE DE CHAVES */}
                    {activeTab === 'vault' && (
                        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
                            <header className="mb-8">
                                <h2 className="text-3xl font-bold text-amber-500 mb-2 flex items-center gap-3">
                                    <ShieldCheck className="text-amber-500" /> Cofre de Chaves
                                </h2>
                                <p className="text-slate-400">Gerencie suas credenciais de API com segurança.</p>
                            </header>

                            <div className="space-y-8 max-w-3xl">
                                {/* GROQ POOL */}
                                <div className="bg-slate-800/40 border border-slate-700 rounded-2xl p-6 relative overflow-hidden">
                                    <div className="absolute top-0 left-0 w-1 h-full bg-orange-500"></div>
                                    <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                                        <Zap className="text-orange-500" size={18} /> Groq Cloud (Pool de Chaves)
                                    </h3>
                                    <p className="text-sm text-slate-400 mb-6">
                                        Adicione múltiplas chaves para rotação automática e maximizar o uso gratuito.
                                    </p>

                                    <div className="flex gap-3 mb-6">
                                        <input
                                            type="password"
                                            placeholder="gsk_..."
                                            value={newGroqKey}
                                            onChange={(e) => setNewGroqKey(e.target.value)}
                                            className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-sm text-amber-200 placeholder:text-slate-600 focus:border-orange-500 outline-none transition-colors"
                                        />
                                        <button
                                            onClick={() => {
                                                if (!newGroqKey) return;
                                                groqManager.addKey(newGroqKey, `Chave ${groqKeys.length + 1}`);
                                                setNewGroqKey('');
                                                setGroqKeys([...groqManager.getKeys()]);
                                            }}
                                            className="bg-orange-600 hover:bg-orange-500 text-white px-6 rounded-xl font-bold text-sm transition-colors"
                                        >
                                            Adicionar
                                        </button>
                                    </div>

                                    <div className="space-y-2 max-h-48 overflow-y-auto custom-scrollbar pr-2">
                                        {groqKeys.map(k => (
                                            <div key={k.id} className="flex justify-between items-center p-3 bg-slate-900 rounded-lg border border-slate-800 hover:border-slate-600 transition-colors">
                                                <div className="flex items-center gap-3">
                                                    <div className={`w-2 h-2 rounded-full ${k.isActive ? 'bg-green-500' : 'bg-red-500'}`}></div>
                                                    <span className="font-mono text-xs text-slate-300">{k.label}</span>
                                                    <span className="font-mono text-[10px] text-slate-600">{k.key.substring(0, 12)}...</span>
                                                </div>
                                                <div className="flex items-center gap-4">
                                                    <span className="text-xs text-slate-500 font-bold">{k.usageCount} usos</span>
                                                    <button
                                                        onClick={() => {
                                                            groqManager.removeKey(k.id);
                                                            setGroqKeys([...groqManager.getKeys()]);
                                                        }}
                                                        className="text-slate-600 hover:text-red-400 transition-colors p-3 min-w-[44px] min-h-[44px] flex items-center justify-center"
                                                    >
                                                        <X size={14} />
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                        {groqKeys.length === 0 && (
                                            <div className="text-center py-4 border-2 border-dashed border-slate-800 rounded-xl text-slate-600 text-sm">
                                                Nenhuma chave no Cofre. Adicione para usar Llama 3.
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {/* GOOGLE KEY */}
                                    <div className="bg-slate-800/40 border border-slate-700 rounded-2xl p-6 relative overflow-hidden">
                                        <div className="absolute top-0 left-0 w-1 h-full bg-blue-500"></div>
                                        <div className="flex justify-between items-start mb-4">
                                            <h3 className="text-lg font-bold text-white flex items-center gap-2">
                                                <Globe className="text-blue-500" size={18} /> Google AI
                                            </h3>
                                            <span className="text-[10px] border border-blue-600 text-blue-400 px-2 py-0.5 rounded-full">Recomendado</span>
                                        </div>
                                        <p className="text-xs text-slate-400 mb-4 h-8">
                                            Gemini 2.0/2.5 Flash (texto + visão) e Imagen 4.
                                        </p>
                                        <input
                                            type="password"
                                            placeholder="AIza..."
                                            value={config.googleApiKey || ''}
                                            onChange={(e) => setConfig(prev => ({ ...prev, googleApiKey: e.target.value }))}
                                            className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-sm text-blue-200 placeholder:text-slate-600 focus:border-blue-500 outline-none transition-colors"
                                        />
                                        <p className="text-[10px] text-slate-500 mt-3">
                                            💡 Obtenha em: <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:text-blue-300 underline">Google AI Studio</a>
                                        </p>
                                    </div>

                                    {/* REPLICATE KEY */}
                                    <div className="bg-slate-800/40 border border-slate-700 rounded-2xl p-6 relative overflow-hidden">
                                        <div className="absolute top-0 left-0 w-1 h-full bg-teal-500"></div>
                                        <div className="flex justify-between items-start mb-4">
                                            <h3 className="text-lg font-bold text-white flex items-center gap-2">
                                                <Database className="text-teal-500" size={18} /> Replicate
                                            </h3>
                                            <span className="text-[10px] border border-slate-600 text-slate-400 px-2 py-0.5 rounded-full">Opcional</span>
                                        </div>
                                        <p className="text-xs text-slate-400 mb-4 h-8">
                                            Flux Schnell/Dev e modelos de retratos (PuLID).
                                        </p>
                                        <input
                                            type="password"
                                            placeholder="r8_..."
                                            value={config.replicateApiKey}
                                            onChange={(e) => setConfig({ ...config, replicateApiKey: e.target.value })}
                                            className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-sm text-teal-200 placeholder:text-slate-600 focus:border-teal-500 outline-none transition-colors"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Footer Actions */}
                    <div className="p-6 bg-slate-900 border-t border-slate-800 flex items-center justify-between z-20">
                        <div className="text-xs text-slate-500 hidden md:block">
                            <span className="opacity-50">Dados salvos em:</span> <code className="bg-slate-950 px-1 py-0.5 rounded text-cyan-400">localStorage</code>
                        </div>
                        <div className="flex gap-4 w-full md:w-auto">
                            <button
                                onClick={onClose}
                                className="px-6 py-3 rounded-xl text-slate-400 font-bold hover:text-white hover:bg-slate-800 transition-colors flex-1 md:flex-none"
                            >
                                Cancelar
                            </button>
                            <button
                                onClick={handleSave}
                                className={`px-8 py-3 rounded-xl font-black shadow-lg shadow-cyan-500/20 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2 flex-1 md:flex-none ${saveSuccess ? 'bg-emerald-500 text-white' : 'bg-cyan-600 hover:bg-cyan-500 text-white'
                                    }`}
                            >
                                {saveSuccess ? <Check size={20} /> : <Settings size={20} />}
                                {saveSuccess ? 'SALVO!' : 'SALVAR'}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default GlobalSettingsModal;
