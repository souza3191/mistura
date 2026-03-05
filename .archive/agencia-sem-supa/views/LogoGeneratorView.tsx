import React, { useState, useEffect, useCallback } from 'react';
import { IconSparkles, IconDownload, IconCheck, IconImage } from '../components/Icon';
import PromptDisplay from '../components/PromptDisplay';
import { GeneratedLogo, Company } from '../types';
import LoadingSpinner from '../components/LoadingSpinner';
import { generateLogo as apiGenerateLogo } from '../services/apiService';
import { getLogos, addLogo } from '../services/databaseService';

interface LogoGeneratorViewProps {
    activeCompany: Company | null;
    onSelectLogo: (logo: GeneratedLogo) => void;
}

const LogoGeneratorView: React.FC<LogoGeneratorViewProps> = ({
    activeCompany,
    onSelectLogo
}) => {
    const [isGeneratingLogo, setIsGeneratingLogo] = useState(false);
    const [generatedLogos, setGeneratedLogos] = useState<GeneratedLogo[]>([]);
    const [logoError, setLogoError] = useState<string | null>(null);

    useEffect(() => {
        if (activeCompany) {
            getLogos(activeCompany.id).then(setGeneratedLogos);
        }
    }, [activeCompany]);

    const handleGenerateLogo = useCallback(async () => {
        if (!activeCompany) return;
        setIsGeneratingLogo(true);
        setGeneratedLogos([]);
        setLogoError(null);
        try {
            const logoResult = await apiGenerateLogo(activeCompany.description);
            const logosWithCompanyId = logoResult.map(logo => ({ ...logo, company_id: activeCompany.id }));
            
            // Save to DB and then update state
            const savedLogos = await Promise.all(logosWithCompanyId.map(logo => addLogo(logo)));
            setGeneratedLogos(savedLogos);

        } catch(err) {
            setLogoError(err instanceof Error ? err.message : 'An unknown error occurred');
        } finally {
            setIsGeneratingLogo(false);
        }
    }, [activeCompany]);

    const isProfileSet = !!activeCompany?.description.trim();

    const sanitize = (str: string) => str.trim().toLowerCase().replace(/[^a-z0-9\s-]/g, '').replace(/[\s-]+/g, '-').substring(0, 30).replace(/-$/, '');
    const companyName = sanitize((activeCompany?.description || 'empresa').split(' ')[0]);

    return (
        <div className="max-w-4xl mx-auto">
            <header className="text-center mb-8">
                <h1 className="text-4xl font-bold bg-gradient-to-r from-teal-400 to-cyan-500 text-transparent bg-clip-text mb-2">Gerador de Logo com IA</h1>
                <p className="text-slate-400 text-lg">Não tem um logo? Deixe nossa IA criar 4 conceitos diferentes para você com base na identidade da sua marca.</p>
            </header>
            
            <div className="bg-white/5 backdrop-blur-xl p-6 rounded-2xl shadow-2xl border border-white/10 text-center max-w-2xl mx-auto">
                 {!isProfileSet && (
                    <div className="mb-4 p-3 text-sm bg-yellow-900/30 text-yellow-300 border border-yellow-700 rounded-lg">
                        Por favor, preencha a descrição da sua empresa na aba "Geração de Conteúdo" para habilitar o gerador.
                    </div>
                )}
                
                <p className="text-slate-300 mb-4">
                    Os logos serão gerados com base na descrição da sua empresa salva atualmente.
                </p>

                <button
                    type="button"
                    onClick={handleGenerateLogo}
                    disabled={isGeneratingLogo || !isProfileSet}
                    className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-cyan-500 to-cyan-600 hover:from-cyan-600 hover:to-cyan-700 text-white font-bold py-3 px-4 rounded-lg transition-all duration-300 ease-in-out shadow-lg hover:shadow-cyan-500/30 disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-800 focus:ring-cyan-500"
                >
                    <IconSparkles className="w-5 h-5"/>
                    {isGeneratingLogo ? 'Criando seus logos...' : 'Gerar Logos com IA'}
                </button>
            </div>

            <div className="mt-8">
                {isGeneratingLogo && <LoadingSpinner message="Criando 4 conceitos de logo para você..." progress={100} />}
                
                {logoError && !isGeneratingLogo && (
                    <div className="mt-4 p-3 text-sm text-red-400 bg-red-900/30 rounded-md border border-red-500/50 max-w-2xl mx-auto">
                        <strong>Erro ao gerar logo:</strong> {logoError}
                    </div>
                )}

                {generatedLogos.length > 0 && !isGeneratingLogo && (
                    <div className="mt-8 animate-fade-in">
                         <div className="max-w-2xl mx-auto text-center mb-6 bg-blue-900/20 border border-blue-500/30 text-blue-200 p-3 rounded-lg text-sm">
                            <p><span className="font-bold">Importante:</span> Após selecionar um logo, não se esqueça de baixá-lo! Ele não ficará salvo permanentemente no sistema.</p>
                        </div>
                         <h3 className="text-2xl font-bold text-center text-slate-200 mb-6">Suas Opções de Logo</h3>
                         <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                            {generatedLogos.map((logo, index) => (
                                <div key={logo.id || index} className="p-4 bg-black/20 rounded-lg flex flex-col border border-white/10">
                                    <div className="relative inline-block mb-4">
                                         {logo.url ? (
                                            <img src={logo.url} alt={`Logo gerado por IA - Opção ${index + 1}`} className="w-full aspect-square rounded-lg object-cover mx-auto bg-white shadow-2xl"/>
                                         ) : (
                                            <div className="w-full aspect-square rounded-lg bg-slate-700 flex flex-col items-center justify-center text-center p-4">
                                                <IconImage className="w-12 h-12 text-slate-500 mb-2" />
                                                <p className="text-slate-400 text-sm font-semibold">Imagem do logo não está disponível.</p>
                                                <p className="text-xs text-slate-500 mt-2">Gere os logos novamente para visualizá-los.</p>
                                            </div>
                                         )}
                                    </div>
                                    <div className="flex-grow">
                                        <PromptDisplay prompt={logo.prompt} />
                                    </div>
                                    <div className="mt-4 flex flex-col sm:flex-row gap-2">
                                        <a 
                                            href={logo.url} 
                                            download={`${companyName}-logo-opcao-${index + 1}.jpg`} 
                                            className={`flex-1 flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 text-white font-semibold py-2 px-3 rounded-lg transition-colors duration-300 text-sm ${!logo.url ? 'opacity-50 cursor-not-allowed' : ''}`}
                                            onClick={(e) => !logo.url && e.preventDefault()}
                                        >
                                            <IconDownload className="w-4 h-4"/>
                                            Baixar
                                        </a>
                                        <button 
                                            onClick={() => onSelectLogo(logo)}
                                            disabled={!logo.url}
                                            className="flex-1 flex items-center justify-center gap-2 bg-teal-600 hover:bg-teal-700 text-white font-semibold py-2 px-3 rounded-lg transition-colors duration-300 text-sm disabled:opacity-50">
                                            <IconCheck className="w-4 h-4"/>
                                            Usar este Logo
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default LogoGeneratorView;