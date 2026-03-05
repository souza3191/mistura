
import React, { useState, FormEvent, useRef, useEffect } from 'react';
import { Company, Persona, GeneratedLogo } from '../types';
import { IconImage, IconXMark, IconCheck, IconPlus, IconPencil, IconTrash, IconSparkles, IconArrowPath, IconDownload, IconCopy } from '../components/Icon';
import { generatePersona, extractBrandInfo } from '../services/apiService'; // Atualizado

import LoadingSpinner from '../components/LoadingSpinner';
import PromptDisplay from '../components/PromptDisplay';
import { extractTextFromPdf } from '../utils/pdfUtils'; // Importar utilitário de leitura de PDF

// --- PROPS ---
interface BrandKitViewProps {
    profile: Company;
    onUpdateProfile: (updatedProfile: Partial<Company>) => void;
    onImageChange: (file: File | null) => void;
    brandImagePreview: string | null;
    shouldApplyLogo: boolean;
    onShouldApplyLogoChange: (shouldApply: boolean) => void;
    shouldApplyHandle: boolean;
    onShouldApplyHandleChange: (shouldApply: boolean) => void;
    personas: Persona[];
    onAddPersona: (persona: Omit<Persona, 'id'>) => void;
    onUpdatePersona: (persona: Persona) => void;
    onDeletePersona: (id: string) => void;
    // Logo Generator Props
    onGenerateLogo: (brandMessage: string, logoName: string) => void;
    isGeneratingLogo: boolean;
    generatedLogo: GeneratedLogo[];
    logoError: string | null;
    onSelectLogo: (logo: GeneratedLogo) => void;
    onEditInStudio: (imageUrl: string) => void;
}

// --- MODAL COMPONENT ---
const PersonaModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    onSave: (persona: Omit<Persona, 'id'> | Persona) => void;
    persona: Omit<Persona, 'id'> | Persona | null;
    companyDescription: string;
    knowledgeBase: string;
}> = ({ isOpen, onClose, onSave, persona, companyDescription, knowledgeBase }) => {
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [gender, setGender] = useState<'Masculino' | 'Feminino' | 'Não-binário' | 'Outro' | undefined>(undefined);
    const [isGenerating, setIsGenerating] = useState(false);
    const [generationError, setGenerationError] = useState<string | null>(null);

    useEffect(() => {
        if (persona) {
            setName(persona.name);
            setDescription(persona.description);
            setGender(persona.gender);
        } else {
            setName('');
            setDescription('');
            setGender(undefined);
        }
        setIsGenerating(false);
        setGenerationError(null);
    }, [persona, isOpen]);

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        onSave({ ...persona, name, description, gender });
        onClose();
    };

    const handleAIGenerate = async () => {
        setIsGenerating(true);
        setGenerationError(null);
        try {
            const result = await generatePersona(companyDescription, knowledgeBase, gender);
            console.log("🎯 Resultado completo da persona:", JSON.stringify(result, null, 2));
            setName(result.name);
            setDescription(result.description);
            if (result.gender) {
                setGender(result.gender);
            }
        } catch (error) {
            console.error("❌ Erro ao gerar persona:", error);
            setGenerationError(error instanceof Error ? error.message : "Falha ao gerar persona.");
        } finally {
            setIsGenerating(false);
        }
    };

    if (!isOpen) return null;

    const isEditing = persona && 'id' in persona;

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
            <div className="bg-slate-800 rounded-2xl shadow-2xl border border-slate-700 w-full max-w-lg p-6" onClick={e => e.stopPropagation()}>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="flex justify-between items-start">
                        <h3 className="text-xl font-bold text-slate-100">{isEditing ? 'Editar Persona' : 'Adicionar Nova Persona'}</h3>
                        {!isEditing && (
                            <button
                                type="button"
                                onClick={handleAIGenerate}
                                disabled={isGenerating}
                                className="flex items-center gap-2 text-sm bg-slate-700 hover:bg-slate-600 text-slate-200 font-semibold py-2 px-3 rounded-lg transition-colors disabled:opacity-50"
                            >
                                {isGenerating ? (
                                    <IconArrowPath className="w-4 h-4 animate-spin" />
                                ) : (
                                    <IconSparkles className="w-4 h-4" />
                                )}
                                {isGenerating ? 'Gerando...' : 'Gerar com IA'}
                            </button>
                        )}
                    </div>

                    {generationError && (
                        <p className="text-xs text-red-400 p-2 bg-red-900/20 rounded-md">{generationError}</p>
                    )}

                    <div>
                        <label htmlFor="persona-name" className="block text-sm font-medium text-slate-400 mb-2">Nome da Persona</label>
                        <input
                            id="persona-name"
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="w-full bg-slate-900/70 border border-slate-700 rounded-lg p-3 text-slate-200 focus:ring-2 focus:ring-orange-500"
                            placeholder='Ex: Mariana, a Batalhadora'
                            required
                        />
                    </div>

                    <div>
                        <label htmlFor="persona-gender" className="block text-sm font-medium text-slate-400 mb-2">Gênero</label>
                        <select
                            id="persona-gender"
                            value={gender || ''}
                            onChange={(e) => setGender(e.target.value as any)}
                            className="w-full bg-slate-900/70 border border-slate-700 rounded-lg p-3 text-slate-200 focus:ring-2 focus:ring-orange-500"
                        >
                            <option value="">Não especificado</option>
                            <option value="Masculino">Masculino</option>
                            <option value="Feminino">Feminino</option>
                            <option value="Não-binário">Não-binário</option>
                            <option value="Outro">Outro</option>
                        </select>
                    </div>

                    <div>
                        <label htmlFor="persona-description" className="block text-sm font-medium text-slate-400 mb-2">Descrição da Persona</label>
                        <textarea
                            id="persona-description"
                            rows={8}
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            className="w-full bg-slate-900/70 border border-slate-700 rounded-lg p-3 text-slate-200 text-sm focus:ring-2 focus:ring-orange-500"
                            placeholder='Descreva as dores, desejos, demografia e comportamento desta persona...'
                            required
                        />
                    </div>
                    <div className="flex justify-end gap-3 pt-4">
                        <button type="button" onClick={onClose} className="bg-slate-700 hover:bg-slate-600 text-slate-200 font-semibold py-2 px-4 rounded-lg transition-colors">
                            Cancelar
                        </button>
                        <button type="submit" className="bg-orange-600 hover:bg-orange-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors">
                            Salvar Persona
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

// --- LOGO GENERATOR COMPONENT ---
interface LogoGeneratorProps {
    profile: Company;
    onGenerateLogo: (brandMessage: string, logoName: string) => void;
    isGeneratingLogo: boolean;
    generatedLogo: GeneratedLogo[];
    logoError: string | null;
    onSelectLogo: (logo: GeneratedLogo) => void;
    onEditInStudio: (imageUrl: string) => void;
}

const LogoGenerator: React.FC<LogoGeneratorProps> = ({
    profile,
    onGenerateLogo,
    isGeneratingLogo,
    generatedLogo,
    logoError,
    onSelectLogo,
    onEditInStudio,
}) => {
    const isProfileSet = !!profile.description.trim();
    const [brandMessage, setBrandMessage] = useState('');
    const [logoName, setLogoName] = useState('');
    const [activePreset, setActivePreset] = useState<string | null>(null);
    const [copyFeedback, setCopyFeedback] = useState<{ index: number, type: string } | null>(null);

    const handleCopyFeedback = (text: string, index: number, type: string) => {
        const performCopy = () => {
            if (navigator.clipboard && window.isSecureContext) {
                return navigator.clipboard.writeText(text);
            } else {
                // Fallback
                const textArea = document.createElement("textarea");
                textArea.value = text;
                textArea.style.position = "fixed";
                textArea.style.left = "-9999px";
                document.body.appendChild(textArea);
                textArea.focus();
                textArea.select();
                try {
                    document.execCommand('copy');
                    return Promise.resolve();
                } catch (err) {
                    return Promise.reject(err);
                } finally {
                    document.body.removeChild(textArea);
                }
            }
        };

        performCopy().then(() => {
            setCopyFeedback({ index, type });
            setTimeout(() => setCopyFeedback(null), 2000); // Reset after 2 seconds
        }).catch(err => console.error('Copy failed', err));
    };

    const logoStylePresets = [
        { name: "Minimalista e Moderno", prompt: "Um design limpo, simples e sofisticado, usando formas geométricas e uma paleta de cores limitada para transmitir clareza e profissionalismo." },
        { name: "Orgânico e Acolhedor", prompt: "Um design com formas suaves e fluidas, inspirado na natureza, usando cores terrosas e tons pastel para evocar calma, bem-estar e uma sensação de acolhimento." },
        { name: "Elegante e Clássico", prompt: "Um design atemporal que usa tipografia serifada, monogramas e um layout simétrico para transmitir autoridade, qualidade e uma sensação de luxo discreto." },
        { name: "Amigável e Acessível", prompt: "Um design com tipografia arredondada (sans-serif), cores vibrantes e talvez um ícone ou mascote simples para criar uma abordagem humana, otimista e próxima." },
    ];

    const sanitize = (str: string) => str.trim().toLowerCase().replace(/[^a-z0-9\s-]/g, '').replace(/[\s-]+/g, '-').substring(0, 30).replace(/-$/, '');
    const companyName = sanitize((profile.name || 'empresa').split(' ')[0]);

    const handlePresetClick = (preset: { name: string, prompt: string }) => {
        setBrandMessage(preset.prompt);
        setActivePreset(preset.name);
    };

    return (
        <div className="space-y-6">
            <div className="bg-slate-900/50 p-6 rounded-2xl shadow-xl border border-slate-700 max-w-2xl mx-auto space-y-4">
                {!isProfileSet && (
                    <div className="mb-4 p-3 text-sm bg-yellow-900/30 text-yellow-300 border border-yellow-700 rounded-lg">
                        Por favor, preencha a descrição da sua marca na aba "Informações da Marca" para habilitar.
                    </div>
                )}
                <div className="mb-4 text-left">
                    <label className="block text-sm font-medium text-slate-300 mb-2">1. Escolha um Estilo para o Logo</label>
                    <div className="grid grid-cols-2 gap-3">
                        {logoStylePresets.map((preset) => (
                            <button key={preset.name} type="button" onClick={() => handlePresetClick(preset)} className={`p-3 border-2 rounded-lg text-sm text-left transition-colors ${activePreset === preset.name ? 'border-orange-500 bg-orange-500/20' : 'border-slate-700 hover:bg-slate-800'}`}>
                                <span className="font-semibold text-slate-200">{preset.name}</span>
                            </button>
                        ))}
                    </div>
                </div>
                <div>
                    <label htmlFor="brand-message" className="block text-sm text-left font-medium text-slate-300 mb-2">2. O que você quer transmitir? (Ajuste ou escreva)</label>
                    <textarea id="brand-message" rows={4} value={brandMessage} onChange={(e) => { setBrandMessage(e.target.value); setActivePreset(null); }} placeholder="Ex: Calma, confiança e profissionalismo" className="w-full bg-slate-900/70 border border-slate-700 rounded-lg shadow-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-slate-200 p-3" required />
                </div>
                <div>
                    <label htmlFor="logo-name" className="block text-sm text-left font-medium text-slate-300 mb-2">3. Nome para incluir no logo (Opcional)</label>
                    <input id="logo-name" type="text" value={logoName} onChange={(e) => setLogoName(e.target.value)} placeholder="Ex: Dra. Ana, Clínica Equilíbrio" className="w-full bg-slate-900/70 border border-slate-700 rounded-lg shadow-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-slate-200 p-3" />
                </div>
                <button type="button" onClick={() => onGenerateLogo(brandMessage, logoName)} disabled={isGeneratingLogo || !isProfileSet || !brandMessage.trim()} className="w-full flex items-center justify-center gap-2 bg-orange-600 hover:bg-orange-700 text-white font-bold py-3 px-4 rounded-lg transition-all duration-300 ease-in-out shadow-lg hover:shadow-orange-500/20 disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-800 focus:ring-orange-500">
                    <IconSparkles className="w-5 h-5" />
                    {isGeneratingLogo ? 'Criando seus logos...' : 'Gerar Logos com IA'}
                </button>
            </div>
            <div className="mt-8">
                {isGeneratingLogo && <LoadingSpinner message="Criando 4 conceitos de logo para você..." progress={100} />}
                {logoError && !isGeneratingLogo && (
                    <div className="mt-4 p-3 text-sm text-red-400 bg-red-900/30 rounded-md border border-red-500/50 max-w-2xl mx-auto"><strong>Erro:</strong> {logoError}</div>
                )}
                {generatedLogo.length > 0 && !isGeneratingLogo && (
                    <div className="mt-8 animate-fade-in">
                        <h3 className="text-2xl font-bold text-center text-slate-200 mb-6">Suas Opções de Logo</h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                            {generatedLogo.map((logo, index) => (
                                <div key={index} className="p-4 bg-slate-900/50 rounded-lg flex flex-col border border-slate-700">
                                    <div className="relative inline-block mb-4">
                                        {logo.url ? (
                                            <img src={logo.url} alt={`Logo Opção ${index + 1}`} className="w-full aspect-square rounded-lg object-cover mx-auto bg-white shadow-2xl" />
                                        ) : (
                                            <div className="w-full aspect-square rounded-lg bg-slate-800 border-2 border-dashed border-slate-600 flex flex-col items-center justify-center text-center p-4">
                                                <IconSparkles className="w-12 h-12 text-amber-500 mb-2" />
                                                <p className="text-slate-300 text-sm font-bold">Modo Gratuito Ativo</p>
                                                <p className="text-slate-500 text-xs mt-1">Gere a imagem externamente</p>
                                            </div>
                                        )}
                                    </div>
                                    <div className="flex-grow"><PromptDisplay prompt={logo.prompt} /></div>

                                    <div className="mt-4 flex flex-col gap-2">
                                        {logo.url ? (
                                            <>
                                                <div className="flex gap-2">
                                                    <a href={logo.url || '#'} download={`${companyName}-logo-opcao-${index + 1}.jpg`} className="flex-1 flex items-center justify-center gap-2 bg-[#F37A1D] hover:bg-[#d96815] text-white font-semibold py-2 px-3 rounded-lg transition-colors duration-300 text-sm">
                                                        <IconDownload className="w-4 h-4" /> Baixar
                                                    </a>
                                                    <button onClick={() => onSelectLogo(logo)} className="flex-1 flex items-center justify-center gap-2 bg-orange-600 hover:bg-orange-700 text-white font-semibold py-2 px-3 rounded-lg transition-colors duration-300 text-sm">
                                                        <IconCheck className="w-4 h-4" /> Usar este
                                                    </button>
                                                </div>
                                                <button onClick={() => onEditInStudio(logo.url!)} className="w-full flex items-center justify-center gap-2 bg-slate-700 hover:bg-slate-600 text-white font-semibold py-2 px-3 rounded-lg transition-colors duration-300 text-sm">
                                                    <IconPencil className="w-4 h-4" /> Editar
                                                </button>
                                                {/* Botões de Cópia extras para facilitar o uso externo mesmo com geração interna */}
                                                <div className="space-y-2 mt-2 pt-2 border-t border-slate-700">
                                                    <a
                                                        href="https://lmarena.ai/pt?mode=direct&chat-modality=image"
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        onClick={() => handleCopyFeedback(logo.prompt, index, 'arena')}
                                                        className={`w-full flex items-center justify-center gap-2 font-bold py-2 px-3 rounded-lg transition-colors duration-300 text-sm ${copyFeedback?.index === index && copyFeedback?.type === 'arena'
                                                            ? 'bg-green-600 hover:bg-green-500 text-white'
                                                            : 'bg-cyan-900/50 hover:bg-cyan-900/80 text-cyan-200 border border-cyan-500/30'
                                                            }`}
                                                    >
                                                        {copyFeedback?.index === index && copyFeedback?.type === 'arena' ? (
                                                            <IconCheck className="w-4 h-4" />
                                                        ) : (
                                                            <IconSparkles className="w-4 h-4" />
                                                        )}
                                                        {copyFeedback?.index === index && copyFeedback?.type === 'arena'
                                                            ? 'Copiado! Abrindo...'
                                                            : 'Copiar & Abrir LM Arena (Grátis)'}
                                                    </a>
                                                    <button
                                                        onClick={() => handleCopyFeedback(logo.prompt, index, 'prompt')}
                                                        className={`w-full flex items-center justify-center gap-2 font-semibold py-2 px-3 rounded-lg transition-colors duration-300 text-xs border ${copyFeedback?.index === index && copyFeedback?.type === 'prompt'
                                                            ? 'bg-green-600 hover:bg-green-500 text-white border-green-500'
                                                            : 'bg-slate-800 hover:bg-slate-700 text-slate-400 border-slate-700'
                                                            }`}
                                                    >
                                                        {copyFeedback?.index === index && copyFeedback?.type === 'prompt' ? (
                                                            <IconCheck className="w-3 h-3" />
                                                        ) : (
                                                            <IconCopy className="w-3 h-3" />
                                                        )}
                                                        {copyFeedback?.index === index && copyFeedback?.type === 'prompt'
                                                            ? 'Prompt Copiado!'
                                                            : 'Copiar Apenas Prompt'}
                                                    </button>
                                                </div>
                                            </>
                                        ) : (
                                            /* Free Mode Actions */
                                            <div className="space-y-2">
                                                <a
                                                    href="https://lmarena.ai/pt?mode=direct&chat-modality=image"
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    onClick={() => handleCopyFeedback(logo.prompt, index, 'arena')}
                                                    className={`w-full flex items-center justify-center gap-2 font-bold py-2 px-3 rounded-lg transition-colors duration-300 text-sm ${copyFeedback?.index === index && copyFeedback?.type === 'arena'
                                                        ? 'bg-green-600 hover:bg-green-500 text-white'
                                                        : 'bg-cyan-600 hover:bg-cyan-500 text-white'
                                                        }`}
                                                >
                                                    {copyFeedback?.index === index && copyFeedback?.type === 'arena' ? (
                                                        <IconCheck className="w-4 h-4" />
                                                    ) : (
                                                        <IconSparkles className="w-4 h-4" />
                                                    )}
                                                    {copyFeedback?.index === index && copyFeedback?.type === 'arena'
                                                        ? 'Copiado! Abrindo...'
                                                        : 'Copiar & Abrir LM Arena (Grátis)'}
                                                </a>
                                                <button
                                                    onClick={() => handleCopyFeedback(logo.prompt, index, 'prompt')}
                                                    className={`w-full flex items-center justify-center gap-2 font-semibold py-2 px-3 rounded-lg transition-colors duration-300 text-sm border ${copyFeedback?.index === index && copyFeedback?.type === 'prompt'
                                                        ? 'bg-green-600 hover:bg-green-500 text-white border-green-500'
                                                        : 'bg-slate-700 hover:bg-slate-600 text-slate-200 border-slate-600'
                                                        }`}
                                                >
                                                    {copyFeedback?.index === index && copyFeedback?.type === 'prompt' ? (
                                                        <IconCheck className="w-4 h-4" />
                                                    ) : (
                                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                                        </svg>
                                                    )}
                                                    {copyFeedback?.index === index && copyFeedback?.type === 'prompt'
                                                        ? 'Prompt Copiado!'
                                                        : 'Copiar Prompt'}
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}


            </div>
        </div>
    );
}

// --- MAIN VIEW COMPONENT ---
const BrandKitView: React.FC<BrandKitViewProps> = (props) => {
    const { profile, onUpdateProfile, onImageChange, brandImagePreview, shouldApplyLogo, onShouldApplyLogoChange, shouldApplyHandle, onShouldApplyHandleChange, personas, onAddPersona, onUpdatePersona, onDeletePersona, onGenerateLogo, isGeneratingLogo, generatedLogo, logoError, onSelectLogo, onEditInStudio } = props;
    const [saveSuccess, setSaveSuccess] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingPersona, setEditingPersona] = useState<Persona | null>(null);
    const [activeTab, setActiveTab] = useState<'info' | 'knowledge' | 'logo'>('info');

    // New state for PDF processing
    const pdfInputRef = useRef<HTMLInputElement>(null);
    const [isReadingPdf, setIsReadingPdf] = useState(false);
    const [pdfError, setPdfError] = useState<string | null>(null);

    const handleSocialHandleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newHandle = e.target.value;
        onUpdateProfile({ socialHandle: newHandle });
        if (!newHandle.trim()) {
            onShouldApplyHandleChange(false);
        }
    };

    const handleSave = (e: FormEvent) => {
        e.preventDefault();
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 2000);
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            onImageChange(e.target.files[0]);
        }
    };

    const handlePdfChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            if (file.type !== 'application/pdf') {
                setPdfError("Por favor, selecione apenas arquivos PDF.");
                return;
            }

            setIsReadingPdf(true);
            setPdfError(null);

            try {
                const text = await extractTextFromPdf(file);
                if (text.trim().length === 0) {
                    setPdfError("Não foi possível extrair texto deste PDF. Ele pode ser uma imagem escaneada.");
                } else {
                    // Concatenate to existing knowledge base
                    const currentKb = profile.knowledgeBase || '';
                    const separator = currentKb.trim() ? '\n\n=== DOCUMENTO PDF IMPORTADO ===\n\n' : '';
                    onUpdateProfile({ knowledgeBase: currentKb + separator + text });
                    setSaveSuccess(true);
                    setTimeout(() => setSaveSuccess(false), 3000);
                }
            } catch (err) {
                console.error(err);
                setPdfError("Erro ao ler PDF. Verifique se o arquivo não está corrompido.");
            } finally {
                setIsReadingPdf(false);
                // Clear input
                if (pdfInputRef.current) pdfInputRef.current.value = "";
            }
        }
    };

    const [isExtractingBrand, setIsExtractingBrand] = useState(false);
    const [extractionError, setExtractionError] = useState<string | null>(null);

    const handleBrandExtraction = async () => {
        if (!profile.instagramUrl && !profile.websiteUrl) {
            setExtractionError("Adicione um link do Instagram ou Site para a IA analisar.");
            // Clear error after 3 seconds
            setTimeout(() => setExtractionError(null), 3000);
            return;
        }

        setIsExtractingBrand(true);
        setExtractionError(null);

        try {
            const extractedDescription = await extractBrandInfo(profile.instagramUrl, profile.websiteUrl);

            // Append or Replace? Let's Confirm with user? No, simplicity implies replace or append.
            // Let's Append if existing description exists to avoid data loss.
            const currentDesc = profile.description || '';
            const separator = currentDesc.trim() ? '\n\n=== ANÁLISE DE MARCA IA ===\n\n' : '';

            onUpdateProfile({ description: currentDesc + separator + extractedDescription });
            setSaveSuccess(true);
            setTimeout(() => setSaveSuccess(false), 3000);
        } catch (err) {
            setExtractionError((err as Error).message);
        } finally {
            setIsExtractingBrand(false);
        }
    };

    const handleRemoveImage = () => {
        onImageChange(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    const openAddModal = () => { setEditingPersona(null); setIsModalOpen(true); };
    const openEditModal = (persona: Persona) => { setEditingPersona(persona); setIsModalOpen(true); };
    const handleSavePersona = (personaData: Omit<Persona, 'id'> | Persona) => {
        if ('id' in personaData) { onUpdatePersona(personaData); }
        else { onAddPersona(personaData); }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-8">
            <PersonaModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSave={handleSavePersona}
                persona={editingPersona}
                companyDescription={profile.description}
                knowledgeBase={profile.knowledgeBase || ''}
            />
            <header className="text-center">
                <h1 className="text-4xl font-bold text-slate-100 mb-2">Minha Marca</h1>
                <p className="text-slate-400 text-lg">Defina a base da sua marca para guiar a IA e crie seu logo.</p>
            </header>

            <div className="border-b border-slate-700 flex justify-center">
                <button onClick={() => setActiveTab('info')} className={`px-4 py-2 text-sm font-semibold transition-colors ${activeTab === 'info' ? 'border-b-2 border-orange-500 text-orange-400' : 'text-slate-400 hover:text-white'}`}>Informações da Marca</button>
                <button onClick={() => setActiveTab('knowledge')} className={`px-4 py-2 text-sm font-semibold transition-colors ${activeTab === 'knowledge' ? 'border-b-2 border-orange-500 text-orange-400' : 'text-slate-400 hover:text-white'}`}>Base de Conhecimento</button>
                <button onClick={() => setActiveTab('logo')} className={`px-4 py-2 text-sm font-semibold transition-colors ${activeTab === 'logo' ? 'border-b-2 border-orange-500 text-orange-400' : 'text-slate-400 hover:text-white'}`}>Meu Logo</button>
            </div>

            {activeTab === 'info' && (
                <div className="space-y-8 animate-fade-in-fast">
                    <div className="bg-[#162233] p-6 rounded-2xl shadow-2xl border border-slate-700">
                        <form onSubmit={handleSave} className="space-y-6">

                            {/* NEW: Fontes de Dados (Extração) */}
                            <div className="bg-slate-800/40 p-5 rounded-xl border border-slate-700/50 space-y-4">
                                <div className="flex items-center justify-between">
                                    <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
                                        <IconSparkles className="w-5 h-5 text-amber-400" />
                                        Auto-Preenchimento com IA
                                    </h3>
                                    <span className="text-[10px] bg-amber-500/10 text-amber-400 px-2 py-1 rounded-full font-bold border border-amber-500/20">BETA</span>
                                </div>
                                <p className="text-xs text-slate-400">Insira o link do seu Instagram ou Site e a IA extrairá automaticamente o perfil da sua marca.</p>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-400 mb-1">Link do Instagram</label>
                                        <input
                                            type="url"
                                            className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-slate-200 text-sm focus:ring-2 focus:ring-amber-500 transition-all placeholder-slate-600"
                                            placeholder="https://instagram.com/suamarca"
                                            value={profile.instagramUrl || ''}
                                            onChange={(e) => onUpdateProfile({ instagramUrl: e.target.value })}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-400 mb-1">Link do Site (Website)</label>
                                        <input
                                            type="url"
                                            className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-slate-200 text-sm focus:ring-2 focus:ring-amber-500 transition-all placeholder-slate-600"
                                            placeholder="https://suamarca.com.br"
                                            value={profile.websiteUrl || ''}
                                            onChange={(e) => onUpdateProfile({ websiteUrl: e.target.value })}
                                        />
                                    </div>
                                </div>

                                {extractionError && (
                                    <p className="text-xs text-red-400 bg-red-900/20 p-2 rounded-lg border border-red-500/20">{extractionError}</p>
                                )}

                                <button
                                    type="button"
                                    onClick={handleBrandExtraction}
                                    disabled={isExtractingBrand || (!profile.instagramUrl && !profile.websiteUrl)}
                                    className="w-full py-3 bg-amber-600 hover:bg-amber-700 disabled:bg-slate-700 disabled:text-slate-500 disabled:cursor-not-allowed text-white font-bold rounded-lg transition-all shadow-lg flex items-center justify-center gap-2 text-sm"
                                >
                                    {isExtractingBrand ? (
                                        <>
                                            <IconArrowPath className="w-4 h-4 animate-spin" />
                                            Analisando Links com IA...
                                        </>
                                    ) : (
                                        <>
                                            <IconSparkles className="w-4 h-4" />
                                            Extrair Dados da Marca
                                        </>
                                    )}
                                </button>
                            </div>

                            <div>
                                <label htmlFor="company-description" className="block text-sm font-medium text-slate-400 mb-2">Descrição Geral da Marca (Guia Principal para a IA)</label>
                                <textarea id="company-description" rows={10} className="w-full bg-slate-900/70 border border-slate-700 rounded-lg shadow-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-slate-200 p-3 transition-colors text-sm" placeholder="Descreva a missão, tom de voz, público-alvo e estilo visual da sua marca..." value={profile.description} onChange={(e) => onUpdateProfile({ description: e.target.value })} />
                            </div>
                            <div>
                                <label htmlFor="social-handle" className="block text-sm font-medium text-slate-400 mb-2">Seu @ da Rede Social</label>
                                <input id="social-handle" type="text" className="w-full bg-slate-900/70 border border-slate-700 rounded-lg shadow-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-slate-200 p-3 transition-colors" placeholder="@seu_terapeuta_trg" value={profile.socialHandle} onChange={handleSocialHandleChange} />
                                <div className="mt-3">
                                    <label className="flex items-center gap-3 cursor-pointer">
                                        <input type="checkbox" className="w-5 h-5 rounded text-orange-500 bg-slate-800 border-slate-600 focus:ring-orange-500 disabled:opacity-50" checked={shouldApplyHandle} onChange={(e) => onShouldApplyHandleChange(e.target.checked)} disabled={!profile.socialHandle.trim()} />
                                        <span className={`text-sm ${!profile.socialHandle.trim() ? 'text-slate-500' : 'text-slate-300'}`}>Incluir @ nas imagens geradas</span>
                                    </label>
                                </div>
                            </div>
                            <button type="submit" className={`w-full flex items-center justify-center gap-2 font-bold py-3 px-4 rounded-lg transition-all duration-300 ease-in-out shadow-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 ${saveSuccess ? 'bg-[#4CAF50] hover:bg-[#43a047] text-white ring-green-500' : 'bg-orange-600 hover:bg-orange-700 text-white ring-orange-600'}`}>
                                <IconCheck className="w-5 h-5" />
                                {saveSuccess ? 'Salvo!' : 'Salvar Informações'}
                            </button>
                        </form>
                    </div>
                    <div className="bg-[#162233] p-6 rounded-2xl shadow-2xl border border-slate-700">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-xl font-bold text-slate-100">Gerenciador de Personas</h2>
                            <button onClick={openAddModal} className="flex items-center gap-2 text-sm bg-orange-600 hover:bg-orange-700 text-white font-semibold py-2 px-3 rounded-lg transition-colors">
                                <IconPlus className="w-4 h-4" /> Adicionar Persona
                            </button>
                        </div>
                        <p className="text-sm text-slate-400 mb-6">Crie perfis de público-alvo para direcionar a IA a criar conteúdo específico para cada segmento.</p>
                        <div className="space-y-3">
                            {personas.length > 0 ? (personas.map(persona => (
                                <div key={persona.id} className="bg-slate-900/50 p-4 rounded-lg border border-slate-700 flex justify-between items-start gap-4">
                                    <div className="flex-1">
                                        <h4 className="font-semibold text-slate-200">{persona.name}</h4>
                                        <p className="text-sm text-slate-400 line-clamp-2">{persona.description}</p>
                                    </div>
                                    <div className="flex-shrink-0 flex gap-2">
                                        <button onClick={() => openEditModal(persona)} className="p-2 text-slate-400 hover:text-blue-400 transition-colors" aria-label={`Editar ${persona.name}`}><IconPencil className="w-5 h-5" /></button>
                                        <button onClick={() => onDeletePersona(persona.id)} className="p-2 text-slate-400 hover:text-red-400 transition-colors" aria-label={`Deletar ${persona.name}`}><IconTrash className="w-5 h-5" /></button>
                                    </div>
                                </div>
                            ))) : (
                                <div className="text-center text-slate-500 py-6 border-2 border-dashed border-slate-700 rounded-lg">
                                    <p>Nenhuma persona criada.</p>
                                    <p className="text-sm">Clique em "Adicionar Persona" para começar.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'knowledge' && (
                <div className="animate-fade-in-fast">
                    <div className="bg-[#162233] p-6 rounded-2xl shadow-2xl border border-slate-700">
                        <div className="flex justify-between items-start mb-4">
                            <div>
                                <h2 className="text-xl font-bold text-slate-100">Base de Conhecimento</h2>
                                <p className="text-sm text-slate-400 mt-1">
                                    Cole artigos ou faça upload de PDFs para treinar a IA com seu conteúdo.
                                    <br />A IA usará isso como "verdade" para gerar posts.
                                </p>
                            </div>
                            <div>
                                <input
                                    type="file"
                                    ref={pdfInputRef}
                                    onChange={handlePdfChange}
                                    accept="application/pdf"
                                    className="hidden"
                                    id="pdf-upload"
                                />
                                <label
                                    htmlFor="pdf-upload"
                                    className={`cursor-pointer flex items-center gap-2 text-sm bg-slate-700 hover:bg-slate-600 text-slate-200 font-semibold py-2 px-4 rounded-lg transition-colors border border-slate-600 ${isReadingPdf ? 'opacity-50 cursor-not-allowed' : ''}`}
                                >
                                    {isReadingPdf ? (
                                        <>
                                            <IconArrowPath className="w-4 h-4 animate-spin" />
                                            Lendo PDF...
                                        </>
                                    ) : (
                                        <>
                                            <IconDownload className="w-4 h-4 rotate-180" />
                                            Importar PDF
                                        </>
                                    )}
                                </label>
                            </div>
                        </div>

                        {pdfError && (
                            <div className="mb-4 p-3 bg-red-900/30 border border-red-500/30 rounded-lg text-red-200 text-sm flex items-center gap-2">
                                <IconXMark className="w-4 h-4" />
                                {pdfError}
                            </div>
                        )}

                        <textarea
                            id="knowledge-base"
                            rows={20}
                            className="w-full bg-slate-900/70 border border-slate-700 rounded-lg shadow-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-slate-200 p-3 transition-colors text-sm font-mono"
                            placeholder="Cole seu conteúdo aqui ou importe um PDF..."
                            value={profile.knowledgeBase || ''}
                            onChange={(e) => onUpdateProfile({ knowledgeBase: e.target.value })}
                        />

                        <div className="mt-4 flex justify-end">
                            <button
                                onClick={(e) => handleSave(e as any)}
                                className={`flex items-center gap-2 font-bold py-2 px-6 rounded-lg transition-all duration-300 ease-in-out shadow-lg ${saveSuccess ? 'bg-[#4CAF50] text-white' : 'bg-orange-600 hover:bg-orange-700 text-white'}`}
                            >
                                <IconCheck className="w-4 h-4" />
                                {saveSuccess ? 'Salvo!' : 'Salvar Base'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'logo' && (
                <div className="animate-fade-in-fast">
                    <div className="bg-[#162233] p-6 rounded-2xl shadow-2xl border border-slate-700">
                        <h2 className="text-xl font-bold text-slate-100 mb-4">Logo da Marca</h2>
                        <div className="flex items-center gap-3">
                            <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/png, image/jpeg, image/webp" className="hidden" id="image-upload" />
                            <label htmlFor="image-upload" className="cursor-pointer flex-1 flex items-center justify-center gap-2 text-sm bg-slate-700 hover:bg-slate-600 text-slate-200 font-semibold py-3 px-3 rounded-lg transition-colors duration-300 border border-slate-600">
                                <IconImage className="w-4 h-4" />
                                {brandImagePreview ? 'Trocar Logo' : 'Subir Logo'}
                            </label>
                            {brandImagePreview && (
                                <div className="relative">
                                    <img src={brandImagePreview} alt="Preview" className="w-12 h-12 rounded-lg object-cover border border-slate-700" />
                                    <button type="button" onClick={handleRemoveImage} className="absolute -top-1.5 -right-1.5 bg-red-600 hover:bg-red-700 rounded-full p-0.5 text-white shadow-lg">
                                        <IconXMark className="w-3.5 h-3.5" />
                                    </button>
                                </div>
                            )}
                        </div>
                        <div className="mt-3">
                            <label className="flex items-center gap-3 cursor-pointer">
                                <input type="checkbox" className="w-5 h-5 rounded text-orange-500 bg-slate-800 border-slate-600 focus:ring-orange-500 disabled:opacity-50" checked={shouldApplyLogo} onChange={(e) => onShouldApplyLogoChange(e.target.checked)} disabled={!brandImagePreview} />
                                <span className={`text-sm ${!brandImagePreview ? 'text-slate-500' : 'text-slate-300'}`}>Incluir logo nas imagens geradas</span>
                            </label>
                        </div>
                    </div>
                    <div className="mt-8">
                        <LogoGenerator
                            profile={profile}
                            onGenerateLogo={onGenerateLogo}
                            isGeneratingLogo={isGeneratingLogo}
                            generatedLogo={generatedLogo}
                            logoError={logoError}
                            onSelectLogo={onSelectLogo}
                            onEditInStudio={onEditInStudio}
                        />
                    </div>
                </div>
            )}
        </div>
    );
};

export default BrandKitView;