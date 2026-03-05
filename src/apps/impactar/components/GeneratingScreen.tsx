
import React, { useState, useEffect, useCallback } from 'react';
import { IconSparkles, IconCheck } from './Icon';
import { ContentType } from '../types';

// =====================================================
// 🎯 SISTEMA DE PROGRESSO REAL
// =====================================================

export interface GenerationStep {
    id: string;
    label: string;
    status: 'pending' | 'running' | 'completed' | 'error';
    startTime?: number;
    endTime?: number;
    details?: string;
}

// Evento global para comunicar progresso
export type ProgressCallback = (step: string, status: 'start' | 'complete' | 'error', details?: string) => void;

// Singleton para gerenciar callbacks de progresso
class ProgressManager {
    private callback: ProgressCallback | null = null;

    setCallback(cb: ProgressCallback) {
        this.callback = cb;
    }

    clearCallback() {
        this.callback = null;
    }

    emit(step: string, status: 'start' | 'complete' | 'error', details?: string) {
        if (this.callback) {
            this.callback(step, status, details);
        }
    }
}

export const progressManager = new ProgressManager();

// Função helper para emitir progresso (usar nos serviços)
export const emitProgress = (step: string, status: 'start' | 'complete' | 'error', details?: string) => {
    progressManager.emit(step, status, details);
    console.log(`[Progress] ${step}: ${status}${details ? ` - ${details}` : ''}`);
};

// =====================================================
// DEFINIÇÃO DAS ETAPAS POR TIPO DE CONTEÚDO
// =====================================================

const getStepsForContentType = (contentType?: ContentType | string): GenerationStep[] => {
    const baseSteps: GenerationStep[] = [
        { id: 'context', label: 'Analisando contexto da marca...', status: 'pending' },
        { id: 'content', label: 'Escrevendo conteúdo persuasivo...', status: 'pending' },
        { id: 'validation', label: 'Validando texto em português...', status: 'pending' },
    ];

    const imageSteps: GenerationStep[] = [
        { id: 'visual_extract', label: 'Extraindo tema visual da mensagem...', status: 'pending' },
        { id: 'prompt_optimize', label: 'Otimizando prompt de imagem...', status: 'pending' },
        { id: 'image_generate', label: 'Gerando imagem com IA...', status: 'pending' },
        { id: 'watermark', label: 'Aplicando marca d\'água...', status: 'pending' },
    ];

    switch (contentType) {
        case ContentType.Instagram:
        case 'INSTAGRAM_POST':
            return [...baseSteps, ...imageSteps, { id: 'finalize', label: 'Finalizando post...', status: 'pending' }];

        case ContentType.Carousel:
        case 'CAROUSEL_POST':
            return [
                ...baseSteps,
                { id: 'slides', label: 'Criando estrutura do carrossel...', status: 'pending' },
                { id: 'visual_extract', label: 'Definindo estilo visual dos slides...', status: 'pending' },
                { id: 'prompt_optimize', label: 'Otimizando prompts de imagem...', status: 'pending' },
                { id: 'image_generate', label: 'Gerando imagens do carrossel...', status: 'pending' },
                { id: 'watermark', label: 'Aplicando marca d\'água...', status: 'pending' },
                { id: 'finalize', label: 'Montando carrossel final...', status: 'pending' },
            ];

        case ContentType.Blog:
        case 'BLOG_POST':
            return [
                ...baseSteps,
                { id: 'structure', label: 'Estruturando artigo...', status: 'pending' },
                { id: 'seo', label: 'Otimizando para SEO...', status: 'pending' },
                { id: 'image_generate', label: 'Gerando imagens do blog...', status: 'pending' },
                { id: 'finalize', label: 'Formatando artigo final...', status: 'pending' },
            ];

        case ContentType.Reel:
        case 'REEL':
            return [
                ...baseSteps,
                { id: 'script', label: 'Criando roteiro do vídeo...', status: 'pending' },
                { id: 'scenes', label: 'Definindo cenas e transições...', status: 'pending' },
                { id: 'hook', label: 'Criando gancho de abertura...', status: 'pending' },
                { id: 'finalize', label: 'Finalizando roteiro...', status: 'pending' },
            ];

        default:
            return [...baseSteps, ...imageSteps];
    }
};

// =====================================================
// COMPONENTE PRINCIPAL
// =====================================================

interface GeneratingScreenProps {
    contentType?: ContentType | string;
}

const GeneratingScreen: React.FC<GeneratingScreenProps> = ({ contentType }) => {
    const [steps, setSteps] = useState<GenerationStep[]>(() => getStepsForContentType(contentType));
    const [elapsedTime, setElapsedTime] = useState(0);
    const [currentPhase, setCurrentPhase] = useState<string>('Iniciando...');
    const [estimatedRemaining, setEstimatedRemaining] = useState<number | null>(null);

    // Callback para atualizar progresso
    const handleProgressUpdate = useCallback((stepId: string, status: 'start' | 'complete' | 'error', details?: string) => {
        setSteps(prev => prev.map(step => {
            if (step.id === stepId) {
                if (status === 'start') {
                    setCurrentPhase(step.label);
                    return { ...step, status: 'running', startTime: Date.now(), details };
                } else if (status === 'complete') {
                    return { ...step, status: 'completed', endTime: Date.now(), details };
                } else if (status === 'error') {
                    return { ...step, status: 'error', details };
                }
            }
            return step;
        }));
    }, []);

    // Registrar callback no mount
    useEffect(() => {
        progressManager.setCallback(handleProgressUpdate);
        return () => progressManager.clearCallback();
    }, [handleProgressUpdate]);

    // Timer para tempo decorrido
    useEffect(() => {
        const timer = setInterval(() => {
            setElapsedTime(prev => prev + 1);
        }, 1000);
        return () => clearInterval(timer);
    }, []);

    // Fallback: auto-avançar se não receber eventos (compatibilidade)
    useEffect(() => {
        const completedSteps = steps.filter(s => s.status === 'completed').length;
        const runningSteps = steps.filter(s => s.status === 'running').length;

        // Se não há etapas rodando ou completas após 2 segundos, iniciar auto-avanço
        if (completedSteps === 0 && runningSteps === 0 && elapsedTime >= 2) {
            // Simular progresso baseado no tempo decorrido
            const estimatedTotalSeconds = contentType === ContentType.Carousel || contentType === 'CAROUSEL_POST' ? 60 : 30;
            const stepDuration = estimatedTotalSeconds / steps.length;
            const expectedCompletedSteps = Math.min(Math.floor(elapsedTime / stepDuration), steps.length - 1);

            setSteps(prev => prev.map((step, index) => {
                if (index < expectedCompletedSteps) {
                    return { ...step, status: 'completed' };
                } else if (index === expectedCompletedSteps) {
                    return { ...step, status: 'running' };
                }
                return step;
            }));
        }
    }, [elapsedTime, steps, contentType]);

    // Calcular progresso real
    const completedCount = steps.filter(s => s.status === 'completed').length;
    const progress = Math.round((completedCount / steps.length) * 100);

    // Estimar tempo restante baseado na velocidade média
    useEffect(() => {
        if (completedCount > 0 && elapsedTime > 0) {
            const avgTimePerStep = elapsedTime / completedCount;
            const remainingSteps = steps.length - completedCount;
            setEstimatedRemaining(Math.round(avgTimePerStep * remainingSteps));
        }
    }, [completedCount, elapsedTime, steps.length]);

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;
    };

    const getContentTypeLabel = () => {
        switch (contentType) {
            case ContentType.Instagram:
            case 'INSTAGRAM_POST':
                return 'Post Instagram';
            case ContentType.Carousel:
            case 'CAROUSEL_POST':
                return 'Carrossel';
            case ContentType.Blog:
            case 'BLOG_POST':
                return 'Artigo de Blog';
            case ContentType.Reel:
            case 'REEL':
                return 'Roteiro de Reel';
            default:
                return 'Conteúdo';
        }
    };

    return (
        <div className="bg-[#162233] p-8 rounded-2xl shadow-2xl border border-slate-700 max-w-2xl mx-auto">
            {/* Header com animação */}
            <div className="text-center mb-8">
                <div className="relative inline-block">
                    <div className="absolute inset-0 animate-ping bg-gradient-to-r from-blue-500 to-teal-500 rounded-full opacity-20"></div>
                    <div className="relative bg-gradient-to-r from-blue-500 to-teal-600 p-4 rounded-full">
                        <IconSparkles className="w-10 h-10 text-white animate-pulse" />
                    </div>
                </div>
                <h2 className="text-2xl font-bold text-white mt-4">Sua Agência de IA está Trabalhando</h2>
                <p className="text-slate-400 mt-1">
                    Criando {getContentTypeLabel()}
                </p>
            </div>

            {/* Barra de progresso principal */}
            <div className="mb-8">
                <div className="flex justify-between text-sm text-slate-400 mb-2">
                    <span>Progresso</span>
                    <span className="font-semibold text-white">{progress}%</span>
                </div>
                <div className="w-full bg-slate-700 rounded-full h-3 overflow-hidden">
                    <div
                        className="h-full rounded-full bg-gradient-to-r from-blue-500 via-teal-500 to-pink-500 transition-all duration-500 ease-out relative"
                        style={{ width: `${Math.max(progress, 5)}%` }}
                    >
                        {/* Efeito de brilho na barra */}
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer"></div>
                    </div>
                </div>

                {/* Fase Atual */}
                <div className="mt-2 text-xs text-slate-500 text-center">
                    {currentPhase}
                </div>
            </div>

            {/* Lista de etapas */}
            <div className="space-y-2 max-h-[280px] overflow-y-auto scrollbar-thin scrollbar-thumb-slate-700 pr-2">
                {steps.map((step, index) => {
                    const isCompleted = step.status === 'completed';
                    const isCurrent = step.status === 'running';
                    const isError = step.status === 'error';
                    const isPending = step.status === 'pending';

                    return (
                        <div
                            key={step.id}
                            className={`flex items-center gap-3 p-3 rounded-lg transition-all duration-300 ${isCurrent ? 'bg-blue-500/20 border border-blue-500/40 shadow-lg shadow-blue-500/10' :
                                    isCompleted ? 'bg-green-500/10 border border-green-500/20' :
                                        isError ? 'bg-red-500/10 border border-red-500/40' :
                                            'bg-slate-800/30 border border-transparent'
                                }`}
                        >
                            {/* Ícone de status */}
                            <div className={`flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center transition-all duration-300 ${isCompleted ? 'bg-green-500 text-white' :
                                    isCurrent ? 'bg-blue-500 text-white' :
                                        isError ? 'bg-red-500 text-white' :
                                            'bg-slate-700 text-slate-500'
                                }`}>
                                {isCompleted ? (
                                    <IconCheck className="w-4 h-4" />
                                ) : isCurrent ? (
                                    <div className="w-3 h-3 bg-white rounded-full animate-pulse"></div>
                                ) : isError ? (
                                    <span className="text-xs font-bold">!</span>
                                ) : (
                                    <span className="text-xs font-semibold">{index + 1}</span>
                                )}
                            </div>

                            {/* Label da etapa */}
                            <div className="flex-1 min-w-0">
                                <span className={`text-sm font-medium transition-colors duration-300 ${isCompleted ? 'text-green-400' :
                                        isCurrent ? 'text-blue-300' :
                                            isError ? 'text-red-400' :
                                                'text-slate-500'
                                    }`}>
                                    {step.label}
                                </span>
                                {step.details && (
                                    <p className="text-xs text-slate-500 truncate mt-0.5">{step.details}</p>
                                )}
                            </div>

                            {/* Spinner/Tempo para etapa atual */}
                            {isCurrent && (
                                <div className="flex items-center gap-2">
                                    <svg className="w-5 h-5 animate-spin text-blue-400" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                </div>
                            )}

                            {/* Tempo de execução para steps completos */}
                            {isCompleted && step.startTime && step.endTime && (
                                <span className="text-xs text-green-500/70">
                                    {formatTime(Math.round((step.endTime - step.startTime) / 1000))}
                                </span>
                            )}
                        </div>
                    );
                })}
            </div>

            {/* Footer com tempo */}
            <div className="mt-6 pt-4 border-t border-slate-700">
                <div className="flex justify-between items-center text-sm">
                    <span className="text-slate-400">
                        ⏱️ Tempo: <span className="text-white font-semibold">{formatTime(elapsedTime)}</span>
                    </span>
                    {estimatedRemaining !== null && estimatedRemaining > 0 && progress < 100 && (
                        <span className="text-slate-500 text-xs">
                            ~{formatTime(estimatedRemaining)} restantes
                        </span>
                    )}
                </div>

                {/* Barra de mini-stats */}
                <div className="mt-3 flex items-center justify-center gap-4 text-xs">
                    <div className="flex items-center gap-1.5">
                        <div className="w-2 h-2 rounded-full bg-green-500"></div>
                        <span className="text-slate-400">{completedCount} completas</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></div>
                        <span className="text-slate-400">{steps.filter(s => s.status === 'running').length} em progresso</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <div className="w-2 h-2 rounded-full bg-slate-600"></div>
                        <span className="text-slate-400">{steps.filter(s => s.status === 'pending').length} pendentes</span>
                    </div>
                </div>
            </div>

            {/* Dica dinâmica */}
            <div className="mt-4 p-3 bg-gradient-to-r from-slate-800/50 to-slate-900/50 rounded-lg border border-slate-700">
                <p className="text-xs text-slate-400 text-center">
                    {progress < 30 ? (
                        <>💡 <span className="text-slate-300">Analisando:</span> A IA está entendendo o contexto da sua marca</>
                    ) : progress < 60 ? (
                        <>✍️ <span className="text-slate-300">Criando:</span> Escrevendo conteúdo persuasivo e otimizado</>
                    ) : progress < 90 ? (
                        <>🎨 <span className="text-slate-300">Gerando:</span> Criando visuais de alta qualidade com IA</>
                    ) : (
                        <>🚀 <span className="text-slate-300">Finalizando:</span> Aplicando toques finais ao seu conteúdo</>
                    )}
                </p>
            </div>
        </div>
    );
};

export default GeneratingScreen;
