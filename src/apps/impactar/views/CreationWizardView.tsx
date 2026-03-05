import React, { useState } from 'react';
import { WizardState, ContentType, TrendingTopic, Company, FullGenerationResult, Persona } from '../types';
import { IconSparkles, IconImage, IconCollection, IconNewspaper, IconFilm, IconArrowPath, IconUser, IconXMark, IconPalette } from '../components/Icon';
import GeneratingScreen from '../components/GeneratingScreen';
import { fileToBase64 } from '../utils/imageUtils';
import { IMAGE_STYLE_PRESETS, getAllCategories, getPresetsByCategory } from '../data/imageStylePresets';


// Import all preview components
import InstagramPreview from '../components/InstagramPreview';
import CarouselPreview from '../components/CarouselPreview';
import BlogPostPreview from '../components/BlogPostPreview';
import VideoScriptPreview from '../components/VideoScriptPreview';


interface CreationWizardViewProps {
    wizardState: WizardState;
    onWizardStateChange: (newState: Partial<WizardState>) => void;
    onGenerateContent: () => Promise<void>;
    onStartNewCreation: () => void;
    trendingTopics: TrendingTopic[];
    isFetchingTopics: boolean;
    topicsError: string | null;
    onFetchTrendingTopics: () => void;
    companyProfile: Company;
    onUpdateProfile: (updatedProfile: Partial<Company>) => void;
    personas: Persona[];
    setActiveView?: (view: any) => void; // Opcional para navegação
    onSetImageToEdit: (imageUrl: string, text?: string, index?: number) => void;
    onSetCarouselToEdit?: (imageUrls: string[], texts: string[]) => void;
    onRegenerateImage: (prompt: string, index: number) => void;
    onReplaceImageWithUpload: (file: File, index: number) => void;
}

const contentTypes = [
    { id: ContentType.Instagram, label: "Post Único", Icon: IconImage },
    { id: ContentType.Carousel, label: "Carrossel", Icon: IconCollection },
    { id: ContentType.Blog, label: "Artigo de Blog", Icon: IconNewspaper },
    { id: ContentType.Reel, label: "Reels (Roteiro)", Icon: IconFilm },
];

// Presets de roupa (mantidos para compatibilidade com foto de referência)
const clothingStyles = [
    { id: 'profissional', label: 'Profissional', prompt: 'Profissional (Blazer, Camisa Social)' },
    { id: 'casual_elegante', label: 'Casual Elegante', prompt: 'Casual Elegante (Blusa, Calça de Alfaiataria)' },
    { id: 'confortavel', label: 'Confortável', prompt: 'Confortável (Malha, Cores Neutras)' },
];


const WizardStep: React.FC<{ title?: string; description?: string; children: React.ReactNode; isActive: boolean }> = ({ title, description, children, isActive }) => {
    if (!isActive) return null;
    return (
        <div className="bg-white/5 backdrop-blur-xl p-6 rounded-2xl shadow-2xl border border-white/10 animate-fade-in">
            {title && <h2 className="text-xl font-bold mb-2 text-slate-100">{title}</h2>}
            {description && <p className="text-slate-400 mb-6 text-sm">{description}</p>}
            {children}
        </div>
    );
};

const CreationWizardView: React.FC<CreationWizardViewProps> = (props) => {
    const { wizardState, onWizardStateChange, onGenerateContent, onStartNewCreation, companyProfile, onUpdateProfile, personas, setActiveView, trendingTopics, isFetchingTopics, topicsError, onFetchTrendingTopics, onSetImageToEdit, onSetCarouselToEdit, onRegenerateImage, onReplaceImageWithUpload } = props;
    const { step, contentType, topic, imageStyle, generatedResult, error, videoDuration, selectedPersonaId, isRegenerating, isReplacingImage } = wizardState;

    // Estado local para controlar qual categoria está expandida
    const [selectedCategory, setSelectedCategory] = useState<'realismo' | 'arte-digital' | 'animacao' | null>(null);


    const isProfileSet = !!(companyProfile && companyProfile.description && companyProfile.description.trim());

    const handleGenerate = () => {
        onWizardStateChange({ step: 'generating' });
        onGenerateContent();
    };

    const handleBack = () => {
        onWizardStateChange({ step: 'topic' });
    };

    // Handler para atualizar a imageUrl quando editada no ImageEditor
    const handleImageUpdate = (newImageUrl: string) => {
        console.log('🖼️ [handleImageUpdate] Received new image URL, length:', newImageUrl.length);

        // Use wizardState.generatedResult directly to avoid stale closure
        const currentResult = wizardState.generatedResult;

        if (currentResult && currentResult.content && currentResult.content.type === ContentType.Instagram) {
            const updatedContent = {
                ...currentResult.content,
                imageUrl: newImageUrl
            };
            console.log('✅ [handleImageUpdate] Updating generatedResult with new imageUrl');
            onWizardStateChange({
                generatedResult: {
                    ...currentResult,
                    content: updatedContent
                }
            });
        } else {
            console.warn('⚠️ [handleImageUpdate] Could not update: generatedResult or content is null/undefined or not Instagram');
        }
    };


    // Mapeamento de tabs para navegação visual (seguindo lógica do agencia-sem-supa)
    const TABS = [
        { id: 'profile', label: 'Perfil' },
        { id: 'strategy', label: 'Estratégia' },
        { id: 'format', label: 'Formato' },
        { id: 'style', label: 'Estilo Visual' },
        { id: 'preview', label: 'Editor' },
    ];

    // Verificar se pode navegar para uma aba
    const canNavigateToTab = (tabId: string): boolean => {
        if (tabId === 'profile') return true;
        if (tabId === 'strategy') return isProfileSet;
        if (tabId === 'format') return isProfileSet && !!topic.trim();
        if (tabId === 'style') return isProfileSet && !!contentType && !!topic.trim();
        if (tabId === 'preview') return !!generatedResult;
        return false;
    };

    // Handler para navegação por aba
    const handleTabClick = (tabId: string) => {
        if (canNavigateToTab(tabId) && tabId !== 'generating') {
            onWizardStateChange({ step: tabId as WizardState['step'] });
        }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-6">

            {/* Header com navegação por abas */}
            <header>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-teal-400 to-cyan-500 text-transparent bg-clip-text mb-2">Geração de Conteúdo</h1>
                <p className="text-slate-400 text-sm mb-4">Crie posts, artigos e vídeos para suas redes sociais.</p>
            </header>

            {/* Navegação por Tabs */}
            {step !== 'generating' && (
                <div className="border-b border-white/10 mb-4">
                    <nav className="-mb-px flex space-x-4 sm:space-x-6" aria-label="Tabs">
                        {TABS.map(tab => {
                            const isActive = step === tab.id || (step === 'preview' && tab.id === 'preview');
                            const isDisabled = !canNavigateToTab(tab.id);

                            return (
                                <button
                                    key={tab.id}
                                    onClick={() => handleTabClick(tab.id)}
                                    disabled={isDisabled}
                                    className={`
                                        whitespace-nowrap py-3 px-1 border-b-2 font-semibold text-sm sm:text-base transition-colors
                                        ${isActive
                                            ? 'border-teal-500 text-teal-400'
                                            : 'border-transparent text-slate-400 hover:border-slate-300 hover:text-slate-300'
                                        }
                                        ${isDisabled ? 'cursor-not-allowed opacity-40' : 'cursor-pointer'}
                                    `}
                                >
                                    {tab.label}
                                </button>
                            );
                        })}
                    </nav>
                </div>
            )}

            {!isProfileSet && step !== 'generating' && (
                <div className="mb-4 p-4 text-sm bg-yellow-900/30 text-yellow-300 border border-yellow-700 rounded-lg text-center">
                    <p className="font-bold">Atenção!</p>
                    <p>Por favor, preencha a descrição da sua marca na primeira aba para começar a criar.</p>
                </div>
            )}

            {/* STEP 1: PERFIL DA MARCA */}
            <WizardStep title="Configure sua Marca" description="Defina as informações essenciais para guiar a IA." isActive={step === 'profile'}>
                <div className="space-y-6">
                    <div>
                        <label htmlFor="brand-description" className="block text-sm font-medium text-slate-400 mb-2">
                            📝 Descrição da Marca
                        </label>
                        <textarea
                            id="brand-description"
                            rows={8}
                            value={companyProfile.description}
                            onChange={(e) => onUpdateProfile({ description: e.target.value })}
                            placeholder="Descreva sua marca: missão, tom de voz, público-alvo, valores..."
                            className="w-full bg-slate-900/70 border border-slate-700 rounded-lg shadow-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-slate-200 p-3 transition-colors text-sm"
                        />
                        <p className="text-xs text-slate-500 mt-1">
                            💡 Dica: Quanto mais detalhado, melhor a IA entenderá sua marca!
                        </p>
                    </div>

                    <div>
                        <label htmlFor="social-handle-quick" className="block text-sm font-medium text-slate-400 mb-2">
                            📱 Seu @ da Rede Social (Opcional)
                        </label>
                        <input
                            id="social-handle-quick"
                            type="text"
                            value={companyProfile.socialHandle}
                            onChange={(e) => onUpdateProfile({ socialHandle: e.target.value })}
                            placeholder="@seu_perfil"
                            className="w-full bg-slate-900/70 border border-slate-700 rounded-lg shadow-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-slate-200 p-3 transition-colors"
                        />
                    </div>

                    {/* Gerenciador de Personas - Simplificado */}
                    <div className="bg-slate-800/50 p-4 rounded-lg border border-slate-700">
                        <h4 className="text-sm font-semibold text-slate-200 mb-2">👥 Persona Alvo (Opcional)</h4>
                        {personas.length > 0 ? (
                            <select
                                value={wizardState.selectedPersonaId || ''}
                                onChange={(e) => onWizardStateChange({ selectedPersonaId: e.target.value || null })}
                                className="w-full bg-slate-900/70 border border-slate-700 rounded-lg p-2 text-slate-200 focus:ring-2 focus:ring-orange-500 text-sm"
                            >
                                <option value="">Geral (Sem persona específica)</option>
                                {personas.map(p => (
                                    <option key={p.id} value={p.id}>{p.name}</option>
                                ))}
                            </select>
                        ) : (
                            <p className="text-xs text-slate-500">
                                Você pode criar personas específicas nas configurações avançadas. Por enquanto, o conteúdo será criado para o público geral descrito acima.
                            </p>
                        )}
                    </div>

                    {/* Link para Configurações Avançadas */}
                    <div className="bg-gradient-to-r from-teal-500/10 to-teal-500/10 border border-teal-500/30 rounded-lg p-4">
                        <div className="flex items-start gap-3">
                            <IconPalette className="w-5 h-5 text-teal-400 flex-shrink-0 mt-0.5" />
                            <div className="flex-1">
                                <h4 className="font-semibold text-teal-200 text-sm mb-1">Configurações Avançadas</h4>
                                <p className="text-xs text-slate-400 mb-3">
                                    Acesse para gerenciar personas, fazer upload do logo, gerar logos com IA e adicionar sua base de conhecimento.
                                </p>
                                <button
                                    onClick={() => setActiveView?.('brand_kit')}
                                    className="flex items-center gap-2 text-xs bg-teal-600 hover:bg-teal-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
                                    disabled={!setActiveView}
                                >
                                    <IconPalette className="w-4 h-4" />
                                    Abrir Minha Marca
                                </button>
                            </div>
                        </div>
                    </div>

                    <button
                        onClick={() => onWizardStateChange({ step: 'strategy' })}
                        className="w-full bg-orange-600 hover:bg-orange-500 text-white font-bold py-3 px-4 rounded-lg transition-colors shadow-lg hover:shadow-orange-500/20"
                        disabled={!companyProfile.description.trim()}
                    >
                        {companyProfile.description.trim() ? 'Próximo Passo' : 'Preencha a descrição para continuar'}
                    </button>
                </div>
            </WizardStep>

            {/* STEP 2: ESTRATÉGIA */}
            <WizardStep title="Sobre qual assunto?" description="Dê um tópico ou use sugestões da IA." isActive={step === 'strategy'}>
                <div className="space-y-4">
                    <div>
                        <label htmlFor="topic-input" className="block text-sm font-medium text-slate-400 mb-2">Tópico do Conteúdo</label>
                        <input
                            id="topic-input"
                            type="text"
                            value={topic}
                            onChange={(e) => onWizardStateChange({ topic: e.target.value, error: null })}
                            placeholder="Digite seu tópico aqui..."
                            className="w-full bg-slate-900/70 border border-slate-700 rounded-lg shadow-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-slate-200 p-3 transition-colors"
                        />
                    </div>

                    <div>
                        <label htmlFor="persona-select" className="block text-sm font-medium text-slate-400 mb-2">Para qual persona?</label>
                        <select
                            id="persona-select"
                            value={selectedPersonaId || ''}
                            onChange={(e) => onWizardStateChange({ selectedPersonaId: e.target.value || null })}
                            className="w-full bg-slate-900/70 border border-slate-700 rounded-lg shadow-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-slate-200 p-3 transition-colors"
                        >
                            <option value="">Geral (usar descrição principal da marca)</option>
                            {personas.map(p => (
                                <option key={p.id} value={p.id}>{p.name}</option>
                            ))}
                        </select>
                    </div>

                    <div className="my-2">
                        <button
                            type="button"
                            onClick={onFetchTrendingTopics}
                            disabled={isFetchingTopics}
                            className="w-full flex items-center justify-center gap-2 text-sm bg-slate-700 hover:bg-slate-600 text-slate-200 font-semibold py-2 px-4 rounded-lg transition-colors duration-300 disabled:opacity-50"
                        >
                            {isFetchingTopics ? (
                                <>
                                    <IconArrowPath className="w-4 h-4 animate-spin" />
                                    Buscando Tópicos...
                                </>
                            ) : (
                                <>
                                    <IconSparkles className="w-4 h-4" />
                                    Buscar Tópicos com IA
                                </>
                            )}
                        </button>

                        {isFetchingTopics && (
                            <div className="text-center p-4 text-sm text-slate-400">
                                <p>Buscando as melhores ideias para você...</p>
                            </div>
                        )}

                        {topicsError && <p className="text-red-400 text-xs mt-2 text-center">{topicsError}</p>}

                        {trendingTopics.length > 0 && !isFetchingTopics && (
                            <div className="mt-4 space-y-2 border-t border-slate-700 pt-4">
                                <h4 className="text-sm font-semibold text-slate-300 mb-2">Sugestões para você:</h4>
                                {trendingTopics.map((item, index) => (
                                    <button
                                        key={index}
                                        onClick={() => onWizardStateChange({ topic: item.topic })}
                                        className={`w-full text-left p-3 rounded-lg transition-colors border ${topic === item.topic
                                            ? 'bg-orange-500/20 border-orange-500'
                                            : 'bg-slate-800/50 hover:bg-slate-800 border-transparent'
                                            }`}
                                    >
                                        <p className="font-semibold text-orange-400">{item.topic}</p>
                                        <p className="text-xs text-slate-400 mt-1 italic">"{item.rationale}"</p>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    <button
                        onClick={() => onWizardStateChange({ step: 'format' })}
                        className="w-full bg-orange-600 hover:bg-orange-500 text-white font-bold py-3 px-4 rounded-lg transition-colors shadow-lg hover:shadow-orange-500/20"
                        disabled={!topic.trim()}
                    >
                        Próximo Passo
                    </button>
                </div>
                {error && <p className="text-red-400 text-sm mt-4 text-center">{error}</p>}
            </WizardStep>

            <WizardStep title="O que vamos criar hoje?" description="Escolha o formato de conteúdo." isActive={step === 'format'}>
                <div className="grid grid-cols-2 gap-4">
                    {contentTypes.map((type) => (
                        <button
                            key={type.id}
                            type="button"
                            onClick={() => onWizardStateChange({ contentType: type.id })}
                            disabled={!isProfileSet}
                            className={`p-6 flex flex-col items-center justify-center gap-3 rounded-xl text-center transition-all duration-300 border font-semibold disabled:opacity-50 disabled:cursor-not-allowed ${contentType === type.id
                                ? 'bg-slate-800 border-orange-400 text-orange-300 ring-2 ring-orange-500/20'
                                : 'bg-slate-800/50 border-slate-700 text-slate-300 hover:bg-slate-800 hover:border-orange-500'
                                }`}
                        >
                            <type.Icon className="w-7 h-7" />
                            <span>{type.label}</span>
                        </button>
                    ))}
                </div>

                {contentType === ContentType.Reel && (
                    <div className="mt-4 pt-4 border-t border-slate-700">
                        <label htmlFor="video-duration" className="block text-sm font-medium text-slate-400 mb-2">
                            Duração do Vídeo (aproximada): {videoDuration}s
                        </label>
                        <input
                            id="video-duration"
                            type="range"
                            min="10"
                            max="60"
                            step="5"
                            value={videoDuration}
                            onChange={(e) => onWizardStateChange({ videoDuration: parseInt(e.target.value, 10) })}
                            className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer"
                        />
                    </div>
                )}

                {/* FUNCIONALIDADE DESABILITADA: Renderizar texto na imagem
                {(contentType === ContentType.Instagram || contentType === ContentType.Carousel || contentType === ContentType.Blog) && (
                    <div className="mt-4 pt-4 border-t border-slate-700">
                        <div className="flex items-start gap-3 p-4 bg-slate-800/50 rounded-lg border border-slate-700">
                            <input
                                id="render-text-checkbox"
                                type="checkbox"
                                checked={wizardState.enableTextInImages}
                                onChange={(e) => onWizardStateChange({ enableTextInImages: e.target.checked })}
                                className="mt-1 w-4 h-4 text-orange-600 bg-slate-700 border-slate-600 rounded focus:ring-orange-500 focus:ring-2"
                            />
                            <div className="flex-1">
                                <label htmlFor="render-text-checkbox" className="block text-sm font-semibold text-slate-200 cursor-pointer">
                                    🎨 Renderizar texto diretamente na imagem
                                </label>
                                <p className="text-xs text-slate-400 mt-1">
                                    <span className="font-medium text-orange-400">Marcado:</span> A IA irá gerar o texto já integrado na imagem de forma profissional.
                                    <br />
                                    <span className="font-medium text-blue-400">Desmarcado:</span> O texto será adicionado como camada editável no editor (recomendado para mais controle).
                                </p>
                            </div>
                        </div>
                    </div>
                )}
                */}

                <div className="mt-6 space-y-2">
                    {contentType === ContentType.Reel ? (
                        <button
                            onClick={handleGenerate}
                            className="w-full bg-[#4CAF50] hover:bg-[#43a047] text-white font-bold py-3 px-4 rounded-lg transition-colors flex items-center justify-center gap-2"
                            disabled={!contentType}
                        >
                            <IconSparkles className="w-5 h-5" /> Gerar Conteúdo
                        </button>
                    ) : (
                        <button
                            onClick={() => onWizardStateChange({ step: 'style' })}
                            className="w-full bg-orange-600 hover:bg-orange-500 text-white font-bold py-3 px-4 rounded-lg transition-colors shadow-lg hover:shadow-orange-500/20"
                            disabled={!contentType}
                        >
                            Próximo Passo
                        </button>
                    )}
                    <button onClick={() => onWizardStateChange({ step: 'strategy' })} className="w-full text-sm text-slate-400 hover:text-slate-200 py-2">Voltar</button>
                </div>
            </WizardStep>

            <WizardStep title="Qual o estilo visual?" description="Selecione um estilo para a direção de arte." isActive={step === 'style'}>
                <div className="space-y-6">
                    {/* Indicador do estilo atual */}
                    {(() => {
                        const selectedPreset = IMAGE_STYLE_PRESETS.find(p => p.stylePrompt === imageStyle);
                        const isCustomStyle = !selectedPreset && imageStyle && imageStyle.trim() !== "";
                        const isAuto = !imageStyle || imageStyle.trim() === "";

                        return (
                            <div className={`p-3 rounded-lg border ${isAuto
                                ? 'bg-gradient-to-r from-cyan-900/40 to-teal-900/40 border-cyan-500/50 text-cyan-100'
                                : selectedPreset
                                    ? 'bg-orange-900/30 border-orange-600 text-orange-200'
                                    : isCustomStyle
                                        ? 'bg-teal-900/30 border-teal-600 text-teal-200'
                                        : 'bg-slate-800 border-slate-700 text-slate-400'
                                }`}>
                                <span className="text-sm font-medium flex items-center gap-2">
                                    {isAuto && <IconSparkles className="w-4 h-4 text-cyan-400" />}
                                    {selectedPreset
                                        ? `✅ Estilo Selecionado: ${selectedPreset.icon} ${selectedPreset.name}`
                                        : isCustomStyle
                                            ? `🎨 Estilo Personalizado`
                                            : `✨ Modo Automático: A IA definirá o melhor estilo`
                                    }
                                </span>
                            </div>
                        );
                    })()}

                    {/* Seleção de Estilo Visual */}
                    <div>
                        <h3 className="text-sm font-semibold text-slate-400 mb-3 uppercase tracking-wider">Escolha um Estilo</h3>

                        {/* Botão de Estilo Automático */}
                        <button
                            onClick={() => {
                                onWizardStateChange({ imageStyle: "" });
                                setSelectedCategory(null);
                            }}
                            className={`w-full mb-4 p-4 rounded-xl text-center transition-all duration-300 font-semibold text-sm flex items-center justify-center gap-2 border
                                ${(!imageStyle || imageStyle.trim() === "")
                                    ? 'bg-cyan-600 text-white shadow-lg shadow-cyan-500/30 ring-2 ring-cyan-400 border-transparent'
                                    : 'bg-slate-800/70 hover:bg-slate-700 text-slate-300 border-slate-700 hover:border-cyan-500/50'
                                }
                            `}
                        >
                            <IconSparkles className="w-5 h-5" />
                            <span>✨ Automático (IA Sugere o Estilo)</span>
                        </button>

                        {/* 3 GRANDES CATEGORIAS */}
                        <div className="space-y-3">
                            {getAllCategories().map(category => {
                                const isExpanded = selectedCategory === category.id;
                                const categoryPresets = getPresetsByCategory(category.id as any);

                                return (
                                    <div key={category.id} className="border border-slate-700 rounded-xl overflow-hidden">
                                        {/* Cabeçalho da Categoria */}
                                        <button
                                            onClick={() => setSelectedCategory(isExpanded ? null : category.id as any)}
                                            className="w-full p-4 bg-slate-800/70 hover:bg-slate-700 transition-colors flex items-center justify-between"
                                        >
                                            <div className="flex items-center gap-3">
                                                <span className="text-2xl">{category.icon}</span>
                                                <div className="text-left">
                                                    <h4 className="font-bold text-slate-100">{category.name}</h4>
                                                    <p className="text-xs text-slate-400">{category.description}</p>
                                                </div>
                                            </div>
                                            <span className={`text-slate-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`}>
                                                ▼
                                            </span>
                                        </button>

                                        {/* Subcategorias (Accordion) */}
                                        {isExpanded && (
                                            <div className="p-4 bg-slate-900/50 grid grid-cols-2 gap-3">
                                                {categoryPresets.map(preset => (
                                                    <button
                                                        key={preset.id}
                                                        onClick={() => onWizardStateChange({ imageStyle: preset.stylePrompt })}
                                                        className={`
                                                            p-3 rounded-lg text-left transition-all duration-300 border
                                                            ${imageStyle === preset.stylePrompt
                                                                ? 'bg-gradient-to-br from-orange-600 to-orange-500 text-white shadow-lg shadow-orange-500/30 ring-2 ring-orange-400 border-transparent'
                                                                : 'bg-slate-800/70 hover:bg-slate-700 text-slate-300 border-slate-700 hover:border-orange-500/50'
                                                            }
                                                        `}
                                                    >
                                                        <div className="flex items-start gap-2">
                                                            <span className="text-xl">{preset.icon}</span>
                                                            <div className="flex-1">
                                                                <h5 className="font-semibold text-sm">{preset.name}</h5>
                                                                <p className="text-xs opacity-80 mt-1">{preset.description}</p>
                                                            </div>
                                                        </div>
                                                    </button>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>

                        {/* Campo de estilo personalizado */}
                        <div className="mt-6">
                            <label className="block text-xs font-medium text-slate-400 mb-2">
                                Ou crie seu próprio estilo (opcional):
                            </label>
                            <input
                                type="text"
                                value={IMAGE_STYLE_PRESETS.some(p => p.stylePrompt === imageStyle) ? '' : imageStyle}
                                onChange={e => onWizardStateChange({ imageStyle: e.target.value })}
                                placeholder="Ex: foto realista de pessoa, ilustração 3D, arte digital vibrante..."
                                className="w-full bg-slate-900/70 border border-slate-700 rounded-lg p-3 text-slate-200 placeholder-slate-500 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors"
                            />
                            <p className="text-xs text-slate-500 mt-1">
                                💡 Ao digitar aqui, você sobrescreve a seleção acima.
                            </p>
                        </div>
                    </div>

                    {/* Botões de ação */}
                    <div className="space-y-2 pt-4 border-t border-slate-700">
                        <button
                            onClick={handleGenerate}
                            className="w-full bg-gradient-to-r from-green-600 to-green-500 hover:from-green-500 hover:to-green-400 text-white font-bold py-3 px-4 rounded-lg transition-all duration-300 flex items-center justify-center gap-2 shadow-lg hover:shadow-green-500/30"
                        // Não precisa mais desabilitar se não tiver estilo, pois o default é Auto
                        >
                            <IconSparkles className="w-5 h-5" /> Gerar Conteúdo
                        </button>
                        <button onClick={handleBack} className="w-full text-sm text-slate-400 hover:text-slate-200 py-2 transition-colors">Voltar</button>
                    </div>
                </div>
            </WizardStep>

            {step === 'generating' && <GeneratingScreen contentType={contentType || undefined} />}

            {
                step === 'preview' && generatedResult && generatedResult.content && (
                    <WizardStep title="Revise seu Conteúdo" description="Edite, baixe ou comece de novo." isActive={true}>
                        <div className="space-y-4">
                            {(() => {
                                const content = generatedResult.content;

                                switch (content.type) {
                                    case ContentType.Instagram:
                                        return <InstagramPreview
                                            post={content.content}
                                            imageUrl={content.imageUrl}
                                            imageError={content.imageError}
                                            onRegenerateImage={onRegenerateImage}
                                            isRegenerating={isRegenerating.status && isRegenerating.index === 0}
                                            onReplaceImageWithUpload={onReplaceImageWithUpload}
                                            isReplacingImage={isReplacingImage.status && isReplacingImage.index === 0}
                                            companyDescription={companyProfile.name}
                                            onEditInStudio={onSetImageToEdit}
                                            onImageUpdate={handleImageUpdate}
                                            textRenderedInImage={wizardState.enableTextInImages}
                                            isEdited={(content as any).isEdited === true}
                                        />;
                                    case ContentType.Carousel:
                                        return <CarouselPreview
                                            post={content.content}
                                            imageUrls={content.imageUrls}
                                            imageErrors={content.imageErrors}
                                            onRegenerateImage={onRegenerateImage}
                                            isRegenerating={isRegenerating}
                                            onReplaceImageWithUpload={onReplaceImageWithUpload}
                                            isReplacingImage={isReplacingImage}
                                            companyDescription={companyProfile.name}
                                            onEditInStudio={onSetImageToEdit}
                                            onEditCarouselInStudio={onSetCarouselToEdit}
                                            textRenderedInImage={wizardState.enableTextInImages}
                                            isEditedSlides={(content as any).isEditedSlides}
                                        />;
                                    case ContentType.Blog:
                                        return <BlogPostPreview
                                            post={content.content}
                                            bannerImageUrl={content.bannerImageUrl}
                                            bannerImageError={content.bannerImageError}
                                            bodyImageUrls={content.bodyImageUrls}
                                            bodyImageErrors={content.bodyImageErrors}
                                            onRegenerateImage={onRegenerateImage}
                                            isRegenerating={isRegenerating}
                                            onReplaceImageWithUpload={onReplaceImageWithUpload}
                                            isReplacingImage={isReplacingImage}
                                            companyDescription={companyProfile.name}
                                        />;
                                    case ContentType.Reel:
                                        return <VideoScriptPreview script={content.script} onGenerateVideo={() => alert("Geração de vídeo a ser implementada.")} onRegenerateScript={() => { }} isGeneratingVideo={false} />;
                                    default:
                                        return <p>Tipo de conteúdo não suportado para pré-visualização.</p>;
                                }
                            })()}
                            <div className="flex flex-col sm:flex-row gap-2 mt-6">
                                <button onClick={() => onWizardStateChange({ step: 'style' })} className="flex-1 order-2 sm:order-1 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold py-3 px-4 rounded-lg transition-colors">
                                    Voltar e Editar Estilo
                                </button>
                                <button onClick={onStartNewCreation} className="flex-1 order-1 sm:order-2 bg-slate-700 hover:bg-slate-600 text-white font-bold py-3 px-4 rounded-lg transition-colors">
                                    Criar Novo Conteúdo
                                </button>
                            </div>
                        </div>
                    </WizardStep>
                )
            }
        </div >
    );
};

export default CreationWizardView;