import React, { useState } from 'react';
import { ContentType, TrendingTopic, Persona, Company } from '../types';
import { IconSparkles, IconArrowPath } from './Icon';
import { generateTitleFromKnowledgeBase } from '../services/apiService';

interface StrategyStepProps {
  activeCompany: Company | null;
  topic: string;
  onTopicChange: (topic: string) => void;
  trendingTopics: TrendingTopic[];
  isFetchingTopics: boolean;
  topicsError: string | null;
  onFetchTrendingTopics: () => void;
  personas: Persona[];
  selectedPersonaId: string;
  onSelectedPersonaIdChange: (id: string) => void;
  contentType: ContentType; // Needed for title generation context
}

const StrategyStep: React.FC<StrategyStepProps> = ({
  activeCompany,
  topic,
  onTopicChange,
  trendingTopics,
  isFetchingTopics,
  topicsError,
  onFetchTrendingTopics,
  personas,
  selectedPersonaId,
  onSelectedPersonaIdChange,
  contentType,
}) => {
  const [isGeneratingTitle, setIsGeneratingTitle] = useState(false);
  const [titleSuggestion, setTitleSuggestion] = useState<string | null>(null);
  
  const handleGenerateTitle = async () => {
      if (!activeCompany?.knowledge_base) {
          alert("Por favor, preencha a Base de Conhecimento no perfil da empresa para gerar títulos.");
          return;
      }
      setIsGeneratingTitle(true);
      setTitleSuggestion(null);
      try {
          const newTitle = await generateTitleFromKnowledgeBase(
              activeCompany.description,
              activeCompany.knowledge_base,
              contentType
          );
          setTitleSuggestion(newTitle);
      } catch (err) {
          console.error("Error generating title:", err);
          setTitleSuggestion("Erro ao gerar título. Tente novamente.");
      } finally {
          setIsGeneratingTitle(false);
      }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="bg-black/20 p-4 rounded-lg border border-white/10">
          <h3 className="text-base font-semibold text-slate-300 mb-2">Inspiração de Tópicos</h3>
          <p className="text-xs text-slate-400 mb-3">
              Sem ideias? Peça para a IA pesquisar tópicos em alta no seu nicho.
          </p>
          <button
              type="button"
              onClick={onFetchTrendingTopics}
              disabled={isFetchingTopics}
              className="w-full flex items-center justify-center gap-2 text-sm bg-cyan-600/50 hover:bg-cyan-600/70 text-slate-200 font-semibold py-2 px-4 rounded-lg transition-colors duration-300 disabled:opacity-50"
          >
              {isFetchingTopics ? <IconArrowPath className="w-4 h-4 animate-spin"/> : <IconSparkles className="w-4 h-4"/>}
              {isFetchingTopics ? 'Pesquisando...' : 'Buscar Tópicos em Alta com IA'}
          </button>
          {topicsError && <p className="text-red-400 text-xs mt-2">{topicsError}</p>}
          {trendingTopics.length > 0 && !isFetchingTopics && (
              <div className="mt-4 space-y-2 max-h-48 overflow-y-auto pr-2">
                  {trendingTopics.map((item, index) => (
                      <div key={index} className="bg-black/20 p-3 rounded-md flex items-start justify-between gap-2">
                          <div className="flex-1">
                              <p className="font-semibold text-sm text-slate-200">{item.topic}</p>
                              <p className="text-xs text-slate-400 italic mt-1">"{item.rationale}"</p>
                          </div>
                          <button
                              type="button"
                              onClick={() => onTopicChange(item.topic)}
                              className="text-xs flex-shrink-0 bg-teal-600 hover:bg-teal-700 text-white font-bold py-1 px-3 rounded-md transition"
                          >
                              Selecionar
                          </button>
                      </div>
                  ))}
              </div>
          )}
      </div>

      <div className="bg-black/20 p-4 rounded-lg border border-white/10">
        <h3 className="text-base font-semibold text-slate-300 mb-2">Gerador de Tópicos (da Base de Conhecimento)</h3>
        <p className="text-xs text-slate-400 mb-3">
            Clique para que a IA crie um tópico usando as informações da sua Base de Conhecimento.
        </p>
        <button
            type="button"
            onClick={handleGenerateTitle}
            disabled={isGeneratingTitle || !activeCompany?.knowledge_base?.trim()}
            className="w-full flex items-center justify-center gap-2 text-sm bg-cyan-600/50 hover:bg-cyan-600/70 text-slate-200 font-semibold py-2 px-4 rounded-lg transition-colors duration-300 disabled:opacity-50"
        >
            {isGeneratingTitle ? <IconArrowPath className="w-4 h-4 animate-spin"/> : <IconSparkles className="w-4 h-4"/>}
            {isGeneratingTitle ? 'Gerando...' : 'Gerar Tópico com IA'}
        </button>
        {!activeCompany?.knowledge_base?.trim() && (
          <p className="text-center text-xs text-yellow-400 mt-2">
              Adicione conteúdo à sua Base de Conhecimento no perfil para habilitar esta função.
          </p>
        )}
        {titleSuggestion && !isGeneratingTitle && (
            <div className="mt-4 bg-black/20 p-3 rounded-md cursor-pointer hover:bg-black/40" onClick={() => onTopicChange(titleSuggestion)}>
                <p className="font-semibold text-sm text-slate-200">{titleSuggestion}</p>
                <p className="text-xs text-slate-400 text-right mt-1">Clique para usar este tópico</p>
            </div>
        )}
      </div>

      <div>
          <label htmlFor="topic-input" className="block text-sm font-medium text-slate-300 mb-2">
              Tópico Específico (Opcional)
          </label>
          <input
              id="topic-input"
              type="text"
              value={topic}
              onChange={(e) => onTopicChange(e.target.value)}
              placeholder="Ou digite seu próprio tópico aqui..."
              className="w-full bg-black/20 border border-white/10 rounded-lg shadow-sm focus:ring-1 focus:ring-teal-500 focus:border-teal-500 text-white p-3 text-sm transition-colors"
          />
      </div>

      <div>
          <label htmlFor="persona-select" className="block text-sm font-medium text-slate-300 mb-2">
              Direcionar para Persona (Opcional)
          </label>
          <select
              id="persona-select"
              value={selectedPersonaId}
              onChange={(e) => onSelectedPersonaIdChange(e.target.value)}
              className="w-full bg-black/20 border border-white/10 rounded-lg shadow-sm focus:ring-1 focus:ring-teal-500 focus:border-teal-500 text-white p-3 text-sm transition-colors"
          >
              <option value="default">Padrão (IA decide a persona)</option>
              {personas.map(persona => (
                  <option key={persona.id} value={persona.id}>{persona.name}</option>
              ))}
          </select>
          <p className="text-xs text-slate-500 mt-2 px-1">Você pode criar novas personas na aba "Briefing".</p>
      </div>
    </div>
  );
};
export default StrategyStep;
