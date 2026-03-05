
import React from 'react';
import { IconSparkles, IconPencilSquare, IconWand, IconCalendarDays } from './Icon';

interface LandingPageProps {
  onStart: () => void;
}

const Feature: React.FC<{ icon: React.ReactNode; title: string; description: string }> = ({ icon, title, description }) => (
  <div className="bg-white/5 p-6 rounded-xl border border-white/10 text-center flex flex-col items-center">
    <div className="bg-teal-900/50 text-teal-300 rounded-full p-3 mb-4">
      {icon}
    </div>
    <h3 className="font-bold text-lg text-slate-100">{title}</h3>
    <p className="text-slate-400 text-sm mt-1">{description}</p>
  </div>
);

const LandingPage: React.FC<LandingPageProps> = ({ onStart }) => {
  return (
    <div className="min-h-screen font-sora p-4 sm:p-8 flex items-center justify-center animate-fade-in">
      <div className="max-w-4xl mx-auto text-center">
        <header className="mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <IconSparkles className="w-12 h-12 text-teal-400" />
            <h1 className="text-5xl sm:text-6xl font-bold bg-gradient-to-r from-teal-400 to-cyan-500 text-transparent bg-clip-text">
              AgencIA
            </h1>
          </div>
          <p className="text-slate-300 mt-2 text-xl">Sua agência criativa de IA autônoma.</p>
          <p className="text-slate-400 mt-4 max-w-2xl mx-auto">
            Transforme a descrição da sua empresa em uma estratégia de conteúdo completa, com posts, artigos, roteiros e até um logo, tudo gerado por IA.
          </p>
        </header>

        <main className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <Feature
            icon={<IconPencilSquare className="w-7 h-7" />}
            title="Geração de Conteúdo"
            description="Crie posts, carrosséis, artigos e roteiros de vídeo de alta qualidade em segundos."
          />
          <Feature
            icon={<IconWand className="w-7 h-7" />}
            title="Criação de Logo"
            description="Não tem um logo? Nossa IA desenha um para você com base na identidade da sua marca."
          />
          <Feature
            icon={<IconCalendarDays className="w-7 h-7" />}
            title="Estratégia Semanal"
            description="Receba um calendário de conteúdo completo com os melhores tópicos para o seu nicho."
          />
        </main>

        <button
          onClick={onStart}
          className="bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700 text-white font-bold py-4 px-10 rounded-lg transition-all duration-300 ease-in-out shadow-lg hover:shadow-teal-500/30 text-lg transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-800 focus:ring-teal-500"
        >
          Começar a Criar
        </button>

      </div>
    </div>
  );
};

export default LandingPage;