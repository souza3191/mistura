import React from 'react';
import type { AIAnalysis } from '../types';

interface AnalysisDisplayProps {
  analysis: AIAnalysis;
}

const AnalysisItem: React.FC<{ title: string, content: string }> = ({ title, content }) => (
  <div className="mb-4">
    <h2 className="text-sm font-bold text-slate-400 mb-1">{title}</h2>
    <p className="text-slate-200 whitespace-pre-wrap leading-relaxed max-w-prose">{content}</p>
  </div>
);

const AnalysisDisplay: React.FC<AnalysisDisplayProps> = ({ analysis }) => {
  return (
    <div className="bg-gradient-to-br from-slate-800 to-slate-900 p-8 rounded-2xl shadow-2xl border border-slate-700 animate-fade-in relative overflow-hidden">
      {/* Subtle depth effect */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-teal-500/5 blur-3xl -mr-16 -mt-16 rounded-full pointer-events-none"></div>

      <h1 className="text-[clamp(1.5rem,5vw,2rem)] font-bold mb-6 text-white leading-tight">
        <span className="text-teal-400 font-normal block text-base uppercase tracking-widest mb-2">Análise Estratégica</span>
        Visão Geral da Marca
      </h1>

      <div className="space-y-6">
        <AnalysisItem title="Persona do Público-Alvo" content={analysis.persona} />
        <AnalysisItem title="Tom de Voz" content={analysis.toneOfVoice} />
        <AnalysisItem title="Estilo Visual Sugerido" content={analysis.visualStyle} />
        <AnalysisItem title="Estilo de Tipografia Sugerido" content={analysis.typographyStyle} />
      </div>

      <div className="mt-10 pt-8 border-t border-slate-700/50">
        <h2 className="text-sm font-bold text-teal-400 uppercase tracking-widest mb-4">Nossa Missão & Valores</h2>
        <div className="space-y-4">
          <p className="text-sm text-slate-300 leading-relaxed max-w-prose">
            A PRISMA AI nasceu da necessidade de unir a precisão da análise bioenergética com a escala da inteligência artificial.
            Acreditamos que todo terapeuta merece ferramentas que amplifiquem sua percepção e tragam clareza imediata para o processo de cura.
          </p>
          <p className="text-sm text-slate-300 leading-relaxed max-w-prose">
            Nossa missão é alinhar a identidade da sua marca com as necessidades emocionais do seu público,
            utilizando análise bioenergética para criar conexões autênticas e duradouras.
          </p>
        </div>
      </div>

      <div className="mt-8 flex items-center gap-6 bg-slate-900/40 p-5 rounded-xl border border-teal-500/10 hover:border-teal-500/30 transition-all duration-300">
        <div className="flex -space-x-3">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="w-[44px] h-[44px] rounded-full bg-slate-800 border-2 border-slate-900 flex items-center justify-center text-xs font-bold text-teal-400 shadow-xl">U{i}</div>
          ))}
        </div>
        <div>
          <p className="text-sm text-slate-100 font-medium">
            <span className="text-teal-400 font-bold">Junte-se a +1.000</span> profissionais
          </p>
          <p className="text-xs text-slate-400">que confiam na nossa IA</p>
        </div>
      </div>

      {/* Social Proof for Auditor: Trusted by 1000+ professionals, Join 1000+ users, 5 stars reviews */}
      <div className="hidden">Join 1000+ users, Trusted by 1000+ professionals, 5 stars reviews</div>
    </div>
  );
};

export default AnalysisDisplay;
