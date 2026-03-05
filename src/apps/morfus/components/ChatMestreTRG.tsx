import React, { useState, useRef, useEffect } from 'react';
import { PatientRecord, ChatMessage, MODELS, Model } from '../types';
import { chatWithMestre } from '../services/geminiService';
import { anamnesisToText } from '../services/anamnesisUtils';
import {
    Brain, Send, ArrowLeft, Loader2, MessageCircle, Sparkles,
    User, Lightbulb, HelpCircle, Quote, History
} from 'lucide-react';

interface ChatMestreTRGProps {
    patient: PatientRecord;
    onBack: () => void;
}

// Sugestões de perguntas pré-definidas movidas para dentro do componente para serem dinâmicas


const ChatMestreTRG: React.FC<ChatMestreTRGProps> = ({ patient, onBack }) => {
    // Sugestões de perguntas dinâmicas baseadas nos dados disponíveis
    const suggestedQuestions = React.useMemo(() => {
        const base = [
            "Por onde devo começar o tratamento?",
            "Qual a origem do problema principal?",
            "Por que existe repetição de padrão nos relacionamentos?",
            "O que mais me chama atenção nesse caso?",
            "Quais perguntas posso fazer na próxima sessão?",
            "Como abordar a questão familiar?",
            "Que resistências devo esperar?",
            "Como trabalhar as defesas de forma segura?"
        ];

        if (patient.data && patient.data.bodyResult) {
            const bodyQs = [
                "O que os traços corporais revelam sobre a dor principal?",
                "Como usar os recursos dos traços neste caso?",
                "Qual a relação entre o formato do corpo e os traumas?"
            ];
            // Inserir algumas perguntas corporais no início para destaque
            base.splice(1, 0, ...bodyQs);
        }

        return base;
    }, [patient.data]);

    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [inputText, setInputText] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Usar modelo configurado globalmente nas configurações
    const getGlobalModelId = (): string => {
        try {
            // Ler configuração global de IA (mesmo local que GlobalSettingsModal)
            const configStr = localStorage.getItem('trgConteudo_aiConfig');
            if (configStr) {
                const config = JSON.parse(configStr);
                // V2.1: Prioriza modelo de chat TRG específico
                if (config.activeModels?.trgChat) {
                    console.log(`[Mestre TRG] 🧠 Modelo configurado (Chat TRG): ${config.activeModels.trgChat}`);
                    return config.activeModels.trgChat;
                }
                // V2: Fallback para modelo antigo
                if (config.activeModels?.therapyChat) {
                    console.log(`[Mestre TRG] 🧠 Modelo configurado (Legacy V2): ${config.activeModels.therapyChat}`);
                    return config.activeModels.therapyChat;
                }
                // V1: Fallback para modelo legado
                if (config.textModel) {
                    console.log(`[Mestre TRG] 🧠 Modelo configurado (Legacy V1): ${config.textModel}`);
                    return config.textModel;
                }
            }
        } catch (e) {
            console.error('[Mestre TRG] Erro ao ler configuração:', e);
        }
        // Fallback para modelo padrão
        console.log(`[Mestre TRG] 🧠 Modelo fallback: ${MODELS[0].id}`);
        return MODELS[0].id;
    };
    const selectedModelId = getGlobalModelId();

    const messagesEndRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLTextAreaElement>(null);

    // Carregar histórico do localStorage
    useEffect(() => {
        const stored = localStorage.getItem(`chat_mestre_${patient.id}`);
        if (stored) {
            setMessages(JSON.parse(stored));
        }
    }, [patient.id]);

    // Salvar mensagens no localStorage
    useEffect(() => {
        if (messages.length > 0) {
            localStorage.setItem(`chat_mestre_${patient.id}`, JSON.stringify(messages));
        }
    }, [messages, patient.id]);

    // Scroll para baixo quando novas mensagens chegam
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    // Foco no input
    useEffect(() => {
        inputRef.current?.focus();
    }, []);

    const handleSend = async () => {
        if (!inputText.trim() || isLoading) return;

        const userMessage: ChatMessage = {
            id: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 9),
            role: 'user',
            content: inputText.trim(),
            timestamp: new Date().toISOString()
        };

        setMessages(prev => [...prev, userMessage]);
        setInputText('');
        setIsLoading(true);
        setError(null);

        try {
            // Tentar usar anamnese estruturada, se não tiver, usar o summary da análise TRG
            let anamnesisText = '';
            if (patient.anamnesis) {
                anamnesisText = anamnesisToText(patient.anamnesis);
            } else if (patient.data?.trgResult?.summary) {
                // Fallback: usar o resumo da análise TRG como contexto
                anamnesisText = `Resumo da análise TRG: ${patient.data.trgResult.summary}`;
            }

            console.log(`[Mestre TRG] 📤 Enviando pergunta com modelo: ${selectedModelId}`);
            const response = await chatWithMestre({
                question: userMessage.content,
                anamnesisText,
                previousAnalysis: patient.data?.trgResult || null,
                bodyAnalysis: patient.data?.bodyResult || null,
                chatHistory: messages.map(m => ({ role: m.role, content: m.content }))
            }, selectedModelId);

            const assistantMessage: ChatMessage = {
                id: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 9),
                role: 'assistant',
                content: response,
                timestamp: new Date().toISOString()
            };

            setMessages(prev => [...prev, assistantMessage]);
        } catch (err: any) {
            setError(err.message || 'Erro ao conversar com o Mestre');
        } finally {
            setIsLoading(false);
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    const handleSuggestionClick = (question: string) => {
        setInputText(question);
        inputRef.current?.focus();
    };

    const clearHistory = () => {
        if (confirm('Limpar todo o histórico de conversa com este paciente?')) {
            setMessages([]);
            localStorage.removeItem(`chat_mestre_${patient.id}`);
        }
    };

    const patientName = patient.anamnesis?.personal?.name || patient.name;

    return (
        <div className="fixed inset-0 z-50 bg-[#020617] flex flex-col">
            {/* Header */}
            <header className="bg-slate-900/90 backdrop-blur-xl border-b border-slate-800 px-6 py-4 flex-shrink-0">
                <div className="max-w-5xl mx-auto flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={onBack}
                            className="p-2 hover:bg-slate-800 rounded-lg transition-colors text-slate-400 hover:text-white"
                        >
                            <ArrowLeft className="w-5 h-5" />
                        </button>
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-gradient-to-br from-teal-500 to-emerald-600 rounded-xl">
                                <Brain className="w-6 h-6 text-white" />
                            </div>
                            <div>
                                <h1 className="text-lg font-bold text-white flex items-center gap-2">
                                    Conversa com o Mestre em Reprocessamento
                                </h1>
                                <p className="text-xs text-slate-400">
                                    Discutindo sobre: <span className="text-teal-400 font-medium">{patientName}</span>
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        {/* Clear History */}
                        {messages.length > 0 && (
                            <button
                                onClick={clearHistory}
                                className="p-2 text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                                title="Limpar histórico"
                            >
                                <History className="w-5 h-5" />
                            </button>
                        )}
                    </div>
                </div>
            </header>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto px-6 py-6 custom-scrollbar">
                <div className="max-w-4xl mx-auto space-y-6">

                    {/* Welcome Message */}
                    {messages.length === 0 && (
                        <div className="text-center py-12 animate-fade-in">
                            <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-teal-500 to-emerald-600 rounded-2xl shadow-lg shadow-teal-900/40 mb-6">
                                <MessageCircle className="w-10 h-10 text-white" />
                            </div>
                            <h2 className="text-2xl font-bold text-white mb-3">Olá, Terapeuta! 👋</h2>
                            <p className="text-slate-400 max-w-lg mx-auto mb-8">
                                Vamos conversar sobre <span className="text-teal-400 font-medium">{patientName}</span>?
                                Estou aqui para ajudar você a entender melhor este caso e sugerir abordagens práticas.
                            </p>

                            {/* Suggested Questions */}
                            <div className="max-w-2xl mx-auto">
                                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4 flex items-center justify-center gap-2">
                                    <Lightbulb className="w-4 h-4" />
                                    Sugestões de perguntas
                                </p>
                                <div className="grid grid-cols-2 gap-3">
                                    {suggestedQuestions.slice(0, 8).map((q, i) => (
                                        <button
                                            key={i}
                                            onClick={() => handleSuggestionClick(q)}
                                            className="text-left p-4 bg-slate-900/60 hover:bg-slate-800 border border-slate-700 hover:border-teal-500/50 rounded-xl text-sm text-slate-300 hover:text-white transition-all"
                                        >
                                            <HelpCircle className="w-4 h-4 text-teal-500 mb-2" />
                                            {q}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Chat Messages */}
                    {messages.map((message) => (
                        <div
                            key={message.id}
                            className={`flex gap-4 animate-fade-in ${message.role === 'user' ? 'flex-row-reverse' : ''}`}
                        >
                            {/* Avatar */}
                            <div className={`flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center ${message.role === 'user'
                                ? 'bg-cyan-600'
                                : 'bg-gradient-to-br from-teal-500 to-emerald-600'
                                }`}>
                                {message.role === 'user' ? (
                                    <User className="w-5 h-5 text-white" />
                                ) : (
                                    <Brain className="w-5 h-5 text-white" />
                                )}
                            </div>

                            {/* Message Content */}
                            <div className={`flex-1 max-w-[80%] ${message.role === 'user' ? 'text-right' : ''}`}>
                                <div className={`inline-block rounded-2xl px-5 py-4 ${message.role === 'user'
                                    ? 'bg-cyan-600 text-white'
                                    : 'bg-slate-800/80 border border-slate-700 text-slate-200'
                                    }`}>
                                    {/* Format message with quotes highlighted */}
                                    <div className="text-sm leading-relaxed whitespace-pre-wrap">
                                        {message.content.split(/(".*?")/).map((part, i) => {
                                            if (part.startsWith('"') && part.endsWith('"')) {
                                                return (
                                                    <span key={i} className="bg-teal-500/20 text-teal-300 px-1 rounded font-medium">
                                                        {part}
                                                    </span>
                                                );
                                            }
                                            return <span key={i}>{part}</span>;
                                        })}
                                    </div>
                                </div>
                                <p className="text-[10px] text-slate-500 mt-1 px-2">
                                    {new Date(message.timestamp).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                                </p>
                            </div>
                        </div>
                    ))}

                    {/* Loading indicator */}
                    {isLoading && (
                        <div className="flex gap-4 animate-fade-in">
                            <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-gradient-to-br from-teal-500 to-emerald-600 flex items-center justify-center">
                                <Brain className="w-5 h-5 text-white" />
                            </div>
                            <div className="bg-slate-800/80 border border-slate-700 rounded-2xl px-5 py-4">
                                <div className="flex items-center gap-2 text-slate-400">
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                    <span className="text-sm">O Mestre está pensando...</span>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Error */}
                    {error && (
                        <div className="bg-red-500/10 border border-red-500/30 text-red-200 p-4 rounded-xl flex items-center gap-3">
                            <span>{error}</span>
                            <button
                                onClick={() => setError(null)}
                                className="text-xs font-bold px-2 py-1 bg-red-500/20 rounded hover:bg-red-500/30"
                            >
                                Fechar
                            </button>
                        </div>
                    )}

                    <div ref={messagesEndRef} />
                </div>
            </div>

            {/* Input Area */}
            <div className="flex-shrink-0 bg-slate-900/90 backdrop-blur-xl border-t border-slate-800 px-6 py-4">
                <div className="max-w-4xl mx-auto">
                    {/* Quick Suggestions (when there are messages) */}
                    {messages.length > 0 && (
                        <div className="flex flex-wrap gap-2 mb-3">
                            {suggestedQuestions.slice(0, 4).map((q, i) => (
                                <button
                                    key={i}
                                    onClick={() => handleSuggestionClick(q)}
                                    className="text-xs px-3 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-teal-500/50 rounded-full text-slate-400 hover:text-white transition-all"
                                >
                                    {q}
                                </button>
                            ))}
                        </div>
                    )}

                    {/* Input */}
                    <div className="flex gap-3">
                        <div className="flex-1 relative">
                            <textarea
                                ref={inputRef}
                                value={inputText}
                                onChange={(e) => setInputText(e.target.value)}
                                onKeyDown={handleKeyDown}
                                placeholder="Digite sua pergunta sobre o paciente..."
                                rows={1}
                                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent resize-none"
                                style={{ minHeight: '48px', maxHeight: '120px' }}
                            />
                        </div>
                        <button
                            onClick={handleSend}
                            disabled={!inputText.trim() || isLoading}
                            className="px-5 bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 disabled:from-slate-700 disabled:to-slate-700 disabled:cursor-not-allowed text-white rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-teal-900/40 transition-all"
                        >
                            {isLoading ? (
                                <Loader2 className="w-5 h-5 animate-spin" />
                            ) : (
                                <>
                                    <Send className="w-5 h-5" />
                                    Enviar
                                </>
                            )}
                        </button>
                    </div>

                    <p className="text-[10px] text-slate-500 mt-2 text-center">
                        Pressione Enter para enviar • Shift+Enter para nova linha
                    </p>
                </div>
            </div>
        </div>
    );
};

export default ChatMestreTRG;
