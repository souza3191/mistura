import React from 'react';
import type { AIAnalysis } from '../types';

interface AnalysisDisplayProps {
  analysis: AIAnalysis;
}

const AnalysisItem: React.FC<{ title: string, content: string }> = ({ title, content }) => (
    <div>
        <h4 className="text-sm font-semibold text-slate-400">{title}</h4>
        <p className="text-slate-200 whitespace-pre-wrap">{content}</p>
    </div>
);

const AnalysisDisplay: React.FC<AnalysisDisplayProps> = ({ analysis }) => {
  return (
    <div className="bg-white/5 backdrop-blur-xl p-6 rounded-2xl shadow-2xl border border-white/10 animate-fade-in">
      <h3 className="text-xl font-bold mb-4 text-teal-300">
        Análise Estratégica da IA
      </h3>
      <div className="space-y-4">
        <AnalysisItem title="Persona do Público-Alvo" content={analysis.persona} />
        <AnalysisItem title="Tom de Voz" content={analysis.toneOfVoice} />
        <AnalysisItem title="Estilo Visual Sugerido" content={analysis.visualStyle} />
        <AnalysisItem title="Estilo de Tipografia Sugerido" content={analysis.typographyStyle} />
      </div>
    </div>
  );
};

export default AnalysisDisplay;
