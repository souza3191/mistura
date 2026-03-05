

import React, { useState } from 'react';
import { IconSparkles, IconImage, IconDownload, IconArrowPath, IconPencil } from '../components/Icon';
import LoadingSpinner from '../components/LoadingSpinner';

interface BackgroundGeneratorViewProps {
    onGenerate: (prompt: string) => void;
    isGenerating: boolean;
    generatedBackground: { url: string; prompt: string } | null;
    error: string | null;
    onEditInStudio: (imageUrl: string) => void;
}

const BackgroundGeneratorView: React.FC<BackgroundGeneratorViewProps> = ({
    onGenerate,
    isGenerating,
    generatedBackground,
    error,
    onEditInStudio
}) => {
    const [prompt, setPrompt] = useState('');
    const [lastGenerated, setLastGenerated] = useState<{ url: string; prompt: string } | null>(generatedBackground);

    React.useEffect(() => {
        if (generatedBackground) {
            setLastGenerated(generatedBackground);
        }
    }, [generatedBackground]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onGenerate(prompt);
    };

    const handleRegenerate = () => {
        if (lastGenerated) {
            onGenerate(lastGenerated.prompt);
        }
    }

    const displayData = isGenerating ? null : lastGenerated;

    return (
        <div className="max-w-4xl mx-auto space-y-8">
            <header className="text-center">
                <h1 className="text-4xl font-bold text-slate-100 mb-2">Gerador de Fundos</h1>
                <p className="text-slate-400 text-lg">Crie imagens de fundo abstratas e com temas terapêuticos para usar em seus posts e stories.</p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
                <form onSubmit={handleSubmit} className="bg-[#1E1E1E] p-6 rounded-2xl shadow-2xl border border-slate-700 space-y-4">
                     <div>
                        <label htmlFor="bg-prompt" className="block text-sm font-medium text-slate-400 mb-2">
                           Descreva o tema ou sentimento
                        </label>
                        <input
                            id="bg-prompt"
                            type="text"
                            value={prompt}
                            onChange={(e) => setPrompt(e.target.value)}
                            placeholder="Ex: Calma e serenidade, superação, clareza mental..."
                            className="w-full bg-slate-900/70 border border-slate-700 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-200 p-3"
                            required
                        />
                    </div>
                     <button
                        type="submit"
                        disabled={isGenerating || !prompt.trim()}
                        style={{ backgroundColor: '#3A7CA5' }}
                        className="w-full flex items-center justify-center gap-2 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg transition-all duration-300 ease-in-out shadow-lg hover:shadow-blue-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <IconSparkles className="w-5 h-5" />
                        {isGenerating ? 'Gerando...' : 'Gerar Fundo'}
                    </button>
                </form>

                <div className="bg-[#1E1E1E] p-6 rounded-2xl shadow-2xl border border-slate-700">
                     <h2 className="text-xl font-bold text-slate-100 mb-4">Resultado</h2>
                     {isGenerating && <LoadingSpinner message="Criando sua imagem de fundo..." progress={100}/>}
                     
                     {error && !isGenerating && (
                         <div className="p-4 text-sm bg-red-900/20 text-red-300 border border-red-500/50 rounded-lg">
                            <strong>Erro:</strong> {error}
                        </div>
                     )}

                     {!isGenerating && !displayData && (
                         <div className="text-center text-slate-500 p-10 border-2 border-dashed border-slate-700 rounded-xl h-full flex flex-col justify-center items-center">
                            <IconImage className="w-16 h-16 text-slate-700 mb-4" />
                            <p className="font-semibold">Sua imagem aparecerá aqui.</p>
                        </div>
                     )}
                     
                     {displayData && (
                         <div className="space-y-4 animate-fade-in">
                            <img src={displayData.url} alt={`Fundo gerado para o tema: ${displayData.prompt}`} className="w-full rounded-lg border border-slate-700" />
                            <div className="flex gap-2">
                                <a 
                                    href={displayData.url} 
                                    download={`fundo_trg_${displayData.prompt.replace(/\s+/g, '_')}.png`}
                                    style={{ backgroundColor: '#F37A1D' }}
                                    className="flex-1 flex items-center justify-center gap-2 hover:bg-orange-700 text-white font-semibold py-2 px-3 rounded-lg transition-colors text-sm"
                                >
                                    <IconDownload className="w-4 h-4"/>
                                    Baixar
                                </a>
                                 <button
                                    onClick={() => onEditInStudio(displayData.url)}
                                    className="flex-1 flex items-center justify-center gap-2 bg-slate-700 hover:bg-slate-600 text-slate-200 font-semibold py-2 px-3 rounded-lg transition-colors text-sm border border-slate-600"
                                >
                                    <IconPencil className="w-4 h-4"/>
                                    Editar no Estúdio
                                </button>
                                 <button
                                    onClick={handleRegenerate}
                                    className="flex-1 flex items-center justify-center gap-2 bg-slate-700 hover:bg-slate-600 text-slate-200 font-semibold py-2 px-3 rounded-lg transition-colors text-sm border border-slate-600"
                                >
                                    <IconArrowPath className="w-4 h-4"/>
                                    Gerar Outro
                                </button>
                            </div>
                         </div>
                     )}
                </div>

            </div>
        </div>
    );
};

export default BackgroundGeneratorView;