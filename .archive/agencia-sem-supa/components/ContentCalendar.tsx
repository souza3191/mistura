
import React from 'react';
import { CalendarSuggestion, ContentType } from '../types';
import { IconSparkles, IconImage, IconCollection, IconNewspaper, IconFilm } from './Icon';

interface ContentCalendarProps {
  suggestions: CalendarSuggestion[];
  onGenerate: (contentType: ContentType, options: { topic: string }) => void;
  isLoading: boolean;
}

const getContentTypeLabelAndIcon = (contentType: ContentType) => {
    switch (contentType) {
        case ContentType.Instagram:
            return { label: 'Post Único', Icon: IconImage, color: 'text-pink-400' };
        case ContentType.Carousel:
            return { label: 'Carrossel', Icon: IconCollection, color: 'text-teal-400' };
        case ContentType.Blog:
            return { label: 'Artigo', Icon: IconNewspaper, color: 'text-blue-400' };
        case ContentType.Reel:
            return { label: 'Reels', Icon: IconFilm, color: 'text-red-400' };
        default:
            return { label: 'Conteúdo', Icon: IconSparkles, color: 'text-gray-400' };
    }
};

const ContentCalendar: React.FC<ContentCalendarProps> = ({ suggestions, onGenerate, isLoading }) => {
    
    const suggestionsByDay: Record<string, CalendarSuggestion[]> = suggestions.reduce((acc, suggestion) => {
        const day = suggestion.day || "Sem data";
        if (!acc[day]) {
            acc[day] = [];
        }
        acc[day].push(suggestion);
        return acc;
    }, {} as Record<string, CalendarSuggestion[]>);
    
    const weekDays = ["Segunda-feira", "Terça-feira", "Quarta-feira", "Quinta-feira", "Sexta-feira", "Sábado", "Domingo"];

  return (
    <div className="bg-white/5 backdrop-blur-xl p-6 rounded-2xl shadow-2xl border border-white/10 animate-fade-in">
      <h2 className="text-2xl font-bold mb-6 text-teal-300">Plano de Conteúdo da IA</h2>
      <div className="space-y-6">
        {weekDays.map(day => (
          <div key={day}>
            <h3 className="font-bold text-lg text-slate-200 mb-3 border-b-2 border-white/10 pb-2">{day}</h3>
            <div className="space-y-4">
                {suggestionsByDay[day] && suggestionsByDay[day].length > 0 ? (
                    suggestionsByDay[day].map((suggestion, index) => {
                       const { Icon, label, color } = getContentTypeLabelAndIcon(suggestion.contentType);
                       return (
                        <div key={index} className="bg-black/20 p-4 rounded-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-l-4 border-teal-500/50">
                            <div className="flex-1">
                                <div className="flex items-center gap-2 mb-2">
                                    <Icon className={`w-5 h-5 ${color}`} />
                                    <span className={`text-sm font-bold ${color}`}>{label}</span>
                                </div>
                                <p className="font-semibold text-white">{suggestion.topic}</p>
                                <p className="text-sm text-slate-400 mt-1 italic">"{suggestion.rationale}"</p>
                            </div>
                            <button 
                                onClick={() => onGenerate(suggestion.contentType, { topic: suggestion.topic })}
                                disabled={isLoading}
                                className="flex-shrink-0 w-full sm:w-auto flex items-center justify-center gap-2 text-sm bg-white/10 hover:bg-white/20 text-slate-200 font-semibold py-2 px-4 rounded-lg transition-colors duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <IconSparkles className="w-4 h-4" />
                                Gerar
                            </button>
                        </div>
                       )
                    })
                ) : (
                    <p className="text-sm text-slate-500 italic px-2">Nenhum conteúdo planejado.</p>
                )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ContentCalendar;
