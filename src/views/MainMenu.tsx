import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Activity, Zap, ArrowRight, Brain, Sparkles } from 'lucide-react';

const MainMenu: React.FC = () => {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-[#020617] text-slate-100 font-sans selection:bg-blue-500/30 selection:text-white flex items-center justify-center relative overflow-hidden">

            {/* Background Ambience */}
            <div className="absolute inset-0 pointer-events-none">
                <div className="absolute top-[-10%] left-[-10%] w-[600px] h-[600px] bg-blue-900/20 rounded-full blur-[120px] animate-pulse-slow"></div>
                <div className="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] bg-teal-900/20 rounded-full blur-[120px] animate-pulse-slow" style={{ animationDelay: '2s' }}></div>
            </div>

            <div className="max-w-4xl w-full px-6 relative z-10">
                <div className="text-center mb-16">
                    <div className="inline-flex items-center justify-center p-3 rounded-2xl bg-slate-900/50 border border-slate-800 backdrop-blur-xl mb-6 shadow-2xl shadow-blue-900/20">
                        <Brain className="w-10 h-10 text-blue-500 mr-3" />
                        <h1 className="text-4xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
                            Prisma<span className="text-blue-500">AI</span> Suite
                        </h1>
                    </div>
                    <p className="text-slate-400 text-lg max-w-xl mx-auto leading-relaxed">
                        Selecione a ferramenta que deseja acessar. Inteligência artificial aplicada para análise corporal e geração de conteúdo.
                    </p>
                </div>

                <div className="grid md:grid-cols-2 gap-8">
                    {/* Card Morfus */}
                    <div
                        onClick={() => navigate('/morfus')}
                        className="group relative bg-slate-900/40 border border-slate-800 hover:border-blue-500/50 rounded-3xl p-8 cursor-pointer transition-all duration-300 hover:transform hover:-translate-y-2 hover:shadow-2xl hover:shadow-blue-900/20 overflow-hidden"
                    >
                        <div className="absolute inset-0 bg-gradient-to-br from-blue-600/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

                        <div className="relative z-10 flex flex-col h-full">
                            <div className="w-14 h-14 rounded-2xl bg-blue-900/30 flex items-center justify-center mb-6 text-blue-400 border border-blue-500/20 group-hover:scale-110 transition-transform duration-300">
                                <Activity className="w-7 h-7" />
                            </div>

                            <h2 className="text-2xl font-bold text-white mb-3 group-hover:text-blue-400 transition-colors">Morfus AI</h2>
                            <p className="text-slate-400 text-sm mb-8 leading-relaxed">
                                Análise de BioTraits e Leitura Corporal com IA. Ferramenta completa para terapeutas TRG com geração de dossiês.
                            </p>

                            <div className="mt-auto flex items-center text-blue-400 text-sm font-bold tracking-wide uppercase">
                                Acessar Sistema <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                            </div>
                        </div>
                    </div>

                    {/* Card Impactar */}
                    <div
                        onClick={() => navigate('/impactar')}
                        className="group relative bg-slate-900/40 border border-slate-800 hover:border-teal-500/50 rounded-3xl p-8 cursor-pointer transition-all duration-300 hover:transform hover:-translate-y-2 hover:shadow-2xl hover:shadow-teal-900/20 overflow-hidden"
                    >
                        <div className="absolute inset-0 bg-gradient-to-br from-teal-600/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

                        <div className="relative z-10 flex flex-col h-full">
                            <div className="w-14 h-14 rounded-2xl bg-teal-900/30 flex items-center justify-center mb-6 text-teal-400 border border-teal-500/20 group-hover:scale-110 transition-transform duration-300">
                                <Sparkles className="w-7 h-7" />
                            </div>

                            <h2 className="text-2xl font-bold text-white mb-3 group-hover:text-teal-400 transition-colors">Impactar Pro</h2>
                            <p className="text-slate-400 text-sm mb-8 leading-relaxed">
                                Estúdio de Criação de Conteúdo Generativo. Crie posts, legendas e imagens para redes sociais com inteligência emocional TRG.
                            </p>

                            <div className="mt-auto flex items-center text-teal-400 text-sm font-bold tracking-wide uppercase">
                                Acessar Studio <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                            </div>
                        </div>
                    </div>
                </div>

                <div className="mt-16 text-center text-slate-600 text-xs">
                    &copy; 2025 Prisma AI Suite. Todos os direitos reservados.
                </div>
            </div>
        </div>
    );
};

export default MainMenu;
