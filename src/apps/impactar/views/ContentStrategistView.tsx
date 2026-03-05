
import React from 'react';
import ContentCalendar from '../components/ContentCalendar';
import LoadingSpinner from '../components/LoadingSpinner';
import { PostingFrequency, CalendarSuggestion, ContentType } from '../types';
import { IconCalendar } from '../components/Icon';

interface ContentStrategistViewProps {
    companyDescription: string;
    frequency: PostingFrequency;
    onFrequencyChange: (newFrequency: PostingFrequency) => void;
    onGeneratePlan: () => void;
    isGeneratingPlan: boolean;
    suggestions: CalendarSuggestion[];
    onGenerate: (contentType: ContentType, options: { topic: string }) => void;
    isLoading: boolean;
    error: string | null;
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
            className="w-20 bg-slate-900 border border-slate-700 rounded-md shadow-sm text-center font-semibold focus:ring-1 focus:ring-[#3A7CA5] focus:border-[#3A7CA5] text-slate-100 p-1 transition-colors duration-300 justify-self-end"
        />
    </div>
);


const ContentStrategistView: React.FC<ContentStrategistViewProps> = ({
    companyDescription,
    frequency,
    onFrequencyChange,
    onGeneratePlan,
    isGeneratingPlan,
    suggestions,
    onGenerate,
    isLoading,
    error,
}) => {
    
    const handleFrequencyChange = (type: keyof PostingFrequency, value: number) => {
        const numValue = isNaN(value) ? 0 : Math.max(0, Math.min(7, value));
        onFrequencyChange({
            ...frequency,
            [type]: numValue,
        });
    };
    
    const isProfileSet = !!companyDescription.trim();

    return (
        <div className="max-w-4xl mx-auto space-y-8">
            <header className="text-center">
                <h1 className="text-4xl font-bold text-slate-100 mb-2">Planejador Semanal de Conteúdo</h1>
                <p className="text-slate-400 text-lg">Defina sua frequência de postagem e deixe a IA planejar uma semana de conteúdo relevante para seu nicho.</p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
                 <div className="bg-[#162233] p-6 rounded-2xl shadow-2xl border border-slate-700 space-y-6">
                    <h2 className="text-2xl font-bold text-slate-100">Frequência Semanal</h2>
                     {!isProfileSet && (
                        <div className="p-3 text-sm bg-yellow-900/30 text-yellow-300 border border-yellow-700 rounded-lg">
                            Por favor, configure seu kit de marca na aba "Gerador de Posts" para habilitar.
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
                        onClick={onGeneratePlan}
                        disabled={isLoading || isGeneratingPlan || !isProfileSet}
                        className="w-full flex items-center justify-center gap-2 bg-[#3A7CA5] hover:bg-[#2f6184] text-white font-bold py-3 px-4 rounded-lg transition-all duration-300 ease-in-out shadow-lg hover:shadow-blue-500/20 disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-[#3A7CA5]"
                        >
                        <IconCalendar className="w-5 h-5" />
                        {isGeneratingPlan ? 'Planejando sua semana...' : 'Gerar Plano de Conteúdo'}
                    </button>
                </div>
                <div className="md:col-span-1">
                    {isGeneratingPlan && <LoadingSpinner message="IA está planejando sua semana de conteúdo..." progress={100} />}
                    {error && !isLoading && !isGeneratingPlan && (
                        <div className="p-4 text-sm bg-red-900/20 text-red-300 border border-red-500/50 rounded-lg">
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