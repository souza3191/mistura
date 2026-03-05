import React from 'react';
import { View } from '../types';
import { IconPencilSquare, IconUser, IconCollection, IconCalculator, IconChartBar } from '../components/Icon';

interface DashboardViewProps {
    setActiveView: (view: View) => void;
    onStartNewCreation: () => void;
}

const ActionCard: React.FC<{
    icon: React.ReactNode;
    title: string;
    description: string;
    onClick: () => void;
}> = ({ icon, title, description, onClick }) => {
    return (
        <button
            onClick={onClick}
            className="bg-slate-800/50 border border-slate-700 rounded-2xl p-6 text-left w-full hover:bg-slate-800 hover:border-orange-500 transition-all duration-300 group focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 focus:ring-offset-slate-900"
        >
            <div className="flex items-center gap-4">
                <div className="bg-slate-700 p-3 rounded-lg text-orange-400 group-hover:bg-orange-500/20 transition-colors">
                    {icon}
                </div>
                <div>
                    <h3 className="text-lg font-bold text-slate-100">{title}</h3>
                    <p className="text-sm text-slate-400 mt-1">{description}</p>
                </div>
            </div>
        </button>
    );
};

const DashboardView: React.FC<DashboardViewProps> = ({ setActiveView, onStartNewCreation }) => {
    return (
        <div className="max-w-3xl mx-auto text-center animate-fade-in">
            <header className="mb-12">
                <h1 className="text-[clamp(2rem,10vw,3rem)] font-bold text-slate-100 leading-[1.1]">
                    Bem-vindo(a) ao <span className="bg-gradient-to-r from-teal-400 to-orange-400 bg-clip-text text-transparent">PRISMA AI</span>
                </h1>
                <p className="text-slate-300 mt-4 text-[clamp(1rem,3vw,1.125rem)] max-w-prose mx-auto leading-relaxed">
                    Estúdio de criação de conteúdo com IA. O que você gostaria de fazer primeiro?
                </p>
            </header>

            <main className="space-y-6">
                <ActionCard
                    icon={<IconPencilSquare className="w-8 h-8" />}
                    title="Criar Conteúdo"
                    description="Gere posts, carrosséis, artigos e roteiros para redes sociais."
                    onClick={onStartNewCreation}
                />
                <ActionCard
                    icon={<IconUser className="w-8 h-8" />}
                    title="Criar Retrato Profissional"
                    description="Transforme uma foto sua em retratos de alta qualidade para sua marca."
                    onClick={() => setActiveView('ensaio_fotografico')}
                />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <ActionCard
                        icon={<IconCollection className="w-8 h-8" />}
                        title="Minhas Criações"
                        description="Galeria de conteúdo gerado."
                        onClick={() => setActiveView('media_gallery')}
                    />
                    <ActionCard
                        icon={<IconCalculator className="w-8 h-8" />}
                        title="Precificar Sessão"
                        description="Calculadora financeira para terapeutas."
                        onClick={() => setActiveView('calculator')}
                    />
                </div>
                <ActionCard
                    icon={<IconChartBar className="w-8 h-8" />}
                    title="Custos do App (API)"
                    description="Monitore o consumo de tokens e custos de geração de imagem da ferramenta."
                    onClick={() => setActiveView('usage_dashboard')}
                />
            </main>
        </div>
    );
};

export default DashboardView;