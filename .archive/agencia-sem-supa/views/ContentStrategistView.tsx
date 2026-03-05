import React, { useState, useEffect, useCallback } from 'react';
import ContentCalendar from '../components/ContentCalendar';
import LoadingSpinner from '../components/LoadingSpinner';
import { PostingFrequency, CalendarSuggestion, ContentType, Company } from '../types';
import { IconCalendar } from '../components/Icon';
import { generateContentPlan, fetchTrendingTopics } from '../services/apiService';
import { getCalendar, saveCalendar, getTrendingTopics, saveTrendingTopics } from '../services/databaseService';

interface ContentStrategistViewProps {
    activeCompany: Company | null;
    frequency: PostingFrequency;
    onFrequencyChange: (newFrequency: PostingFrequency) => void;
    onGenerate: (contentType: ContentType, options: { topic: string }) => void;
    isLoading: boolean;
}

const FrequencyInput: React.FC<{
    label: string;
    value: number;
    onChange: (value: number) => void;
}> = ({ label, value, onChange }) => (
    <div className="grid grid-cols-2 items-center gap-4">
        <label className="text-sm text-slate-300 justify-self-start">{label}</label>
        <input 
            type="number" 
            min="0" 
            max="7"
            value={value}
            onChange={(e) => onChange(parseInt(e.target.value, 10))}
            className="w-20 bg-black/20 border border-white/10 rounded-md shadow-sm text-center font-semibold focus:ring-1 focus:ring-teal-500 focus:border-teal-500 text-white p-1 transition-colors duration-300 justify-self-end"
        />
    </div>
);


const ContentStrategistView: React.FC<ContentStrategistViewProps> = ({
    activeCompany,
    frequency,
    onFrequencyChange,
    onGenerate,
    isLoading,
}) => {
    const [isGeneratingPlan, setIsGeneratingPlan] = useState(false);
    const [suggestions, setSuggestions] = useState<CalendarSuggestion[]>([]);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (activeCompany) {
            getCalendar(activeCompany.id).then(setSuggestions);
        }
    }, [activeCompany]);
    
    const handleGeneratePlan = useCallback(async () => {
        if (!activeCompany) return;
        setIsGeneratingPlan(true);
        setError(null);
        setSuggestions([]);
        try {
            const plan = await generateContentPlan(activeCompany.description, frequency);
            setSuggestions(plan);
            await saveCalendar(activeCompany.id, plan);
        } catch(err) {
            setError(err instanceof Error ? err.message : 'An unknown error occurred');
        } finally {
            setIsGeneratingPlan(false);
        }
    }, [activeCompany, frequency]);

    const handleFrequencyChange = (type: keyof PostingFrequency, value: number) => {
        const numValue = isNaN(value) ? 0 : Math.max(0, Math.min(7, value));
        onFrequencyChange({
            ...frequency,
            [type]: numValue,
        });
    };
    
    const isProfileSet = !!activeCompany?.description.trim();

    return (
        <div className="max-w-4xl mx-auto space-y-8">
            <header>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-teal-400 to-cyan-500 text-transparent bg-clip-text mb-2">Estrategista de Conteúdo</h1>
                <p className="text-slate-400 text-lg">Defina sua frequência de postagem e deixe a IA planejar uma semana de conteúdo relevante para seu nicho.</p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
                 <div className="bg-white/5 backdrop-blur-xl p-6 rounded-2xl shadow-2xl border border-white/10 space-y-6">
                    <h2 className="text-2xl font-bold text-teal-300">Frequência Semanal</h2>
                     {!isProfileSet && (
                        <div className="p-3 text-sm bg-yellow-900/30 text-yellow-300 border border-yellow-700 rounded-lg">
                            Por favor, preencha a descrição da sua empresa na aba "Geração de Conteúdo" para habilitar.
                        </div>
                    )}
                    <div className="space-y-3">
                        <FrequencyInput 
                            label="Posts Únicos" 
                            value={frequency.instagramPostsPerWeek} 
                            onChange={(v) => handleFrequencyChange('instagramPostsPerWeek', v)}
                        />
                        <FrequencyInput 
                            label="Carrosséis" 
                            value={frequency.carouselPostsPerWeek} 
                            onChange={(v) => handleFrequencyChange('carouselPostsPerWeek', v)}
                        />
                        <FrequencyInput 
                            label="Artigos de Blog" 
                            value={frequency.blogPostsPerWeek} 
                            onChange={(v) => handleFrequencyChange('blogPostsPerWeek', v)}
                        />
                        <FrequencyInput 
                            label="Reels (Vídeo)" 
                            value={frequency.reelsPerWeek} 
                            onChange={(v) => handleFrequencyChange('reelsPerWeek', v)}
                        />
                    </div>
                     <button
                        type="button"
                        onClick={handleGeneratePlan}
                        disabled={isLoading || isGeneratingPlan || !isProfileSet}
                        className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white font-bold py-3 px-4 rounded-lg transition-all duration-300 ease-in-out shadow-lg hover:shadow-cyan-500/30 disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-800 focus:ring-cyan-500"
                        >
                        <IconCalendar className="w-5 h-5" />
                        {isGeneratingPlan ? 'Planejando sua semana...' : 'Gerar Plano de Conteúdo'}
                    </button>
                </div>
                <div className="md:col-span-1">
                    {isGeneratingPlan && <LoadingSpinner message="IA está planejando sua semana de conteúdo..." progress={100} />}
                    {error && !isLoading && !isGeneratingPlan && (
                        <div className="p-4 text-sm bg-red-900/30 text-red-300 border border-red-700 rounded-lg">
                            <strong>Erro:</strong> {error}
                        </div>
                    )}
                </div>
            </div>

            {suggestions.length > 0 && !isGeneratingPlan && (
                <ContentCalendar
                    suggestions={suggestions}
                    onGenerate={onGenerate}
                    isLoading={isLoading}
                />
            )}
        </div>
    );
};

export default ContentStrategistView;