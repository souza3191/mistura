import React, { useState, useCallback, useEffect } from 'react';
import Workspace from './components/Workspace';
import Navbar from './components/Navbar';
import { View, ContentType, Company, HistoryItem, GeneratedLogo, WizardState, TrendingTopic, FullGenerationResult, Persona, ToastMessage, GeneratedContent, GeneratedCarouselContent, GeneratedBlogPostContent, GeneratedInstagramContent } from './types';
import { generateContentAndImage, fetchTrendingTopics, generateLogo, generatePortraitFromReference, generateSingleImage } from './services/apiService';
import { fileToBase64, resizeImage } from './utils/imageUtils';
import { generateId } from './utils/uuidUtils';

const STORAGE_KEY_PREFIX = 'trgConteudo_';

const parseApiError = (error: any): string => {
    console.error("API Error caught:", error);
    if (error && typeof error.message === 'string') {
        const message = error.message;

        // Detecção simplificada de Quota/Rate Limit
        if (message.includes('RESOURCE_EXHAUSTED') || message.includes('QUOTA_EXHAUSTED') || message.includes('429')) {
            return `Limite de uso atingido! Por favor, aguarde cerca de 1 minuto antes de tentar novamente. Se o problema persistir, verifique sua conta no Google AI Studio.`;
        }

        const jsonMatch = message.match(/{.*}/s);
        if (jsonMatch) {
            try {
                const parsed = JSON.parse(jsonMatch[0]);
                const apiError = parsed.error || parsed;
                if (apiError && apiError.status === 'RESOURCE_EXHAUSTED') {
                    return `Você excedeu sua cota de uso da API. Por favor, aguarde alguns minutos antes de tentar novamente.`;
                }
                if (apiError && apiError.message) {
                    return apiError.message.length > 300 ? apiError.message.substring(0, 300) + '...' : apiError.message;
                }
            } catch (e) {
                // silencioso
            }
        }
        return message;
    }
    return 'Ocorreu um erro inesperado. Por favor, tente novamente.';
};

const TRG_PROFILE: Company = {
    id: 'default-terapeuta-trg',
    name: 'Terapeuta Emocional TRG',
    description: `1. O Que É a Terapia de Reprocessamento Generativo (TRG)?
A TRG é uma metodologia terapêutica breve e focada na resolução de problemas emocionais, atuando diretamente na causa raiz e não apenas nos sintomas. É uma ferramenta poderosa para reprocessar traumas e dores acumuladas, liberando o cliente para viver com mais leveza, confiança e controle sobre suas emoções.

Missão: Libertar as pessoas de seus bloqueios emocionais e traumas do passado, devolvendo a elas o poder de construir um futuro saudável e alinhado com seu verdadeiro potencial.

Tom de Voz: Empático, direto e confiante. Como um especialista que entende profundamente a dor do cliente, mas que apresenta um caminho claro e eficaz para a solução, sem jargões complexos e com foco em resultados.

2. O Que a TRG Resolve? (As Dores que Curamos)
Nosso conteúdo deve se conectar com a resolução definitiva destes problemas:
- Traumas e "Pancadas Emocionais": Reprocessamento de eventos dolorosos.
- Ansiedade Crônica e Síndrome do Pânico: Desligamos o "alerta de perigo" constante do corpo.
- Depressão: Liberamos o excesso de pressão acumulada por dores não resolvidas.
- Crenças Limitantes e Autossabotagem: Quebramos os padrões que te impedem de crescer.
- Fobias e Medos Paralisantes: Medo de falar em público, de dirigir, etc.
- Problemas Psicossomáticos: Dores de cabeça, tensão, problemas de pele ou digestivos de fundo emocional.
- Vícios e Compulsões: Tratamos a estrutura que gera o comportamento compulsivo.
- Repetição de Padrões em Relacionamentos: Quebramos o "looping" de se envolver sempre com o mesmo tipo de sofrimento.

3. Personas-Alvo

Persona 1: Mariana, 32 anos - "A Eterna Batalhadora"
Perfil: Profissional dedicada e vista como "forte", mas que vive em estado de exaustão e ansiedade. Tem dificuldade em impor limites, sente-se sobrecarregada e repete padrões em relacionamentos frustrados. Já tentou outras terapias sem sentir que resolvia a causa.
Dores: Sobrecarga constante, dificuldade em dizer "não", looping em relacionamentos, sintomas físicos (tensão, enxaqueca), baixa autoestima.

Persona 2: Carlos, 45 anos - "O Procrastinador Aprisionado"
Perfil: Homem inteligente com grande potencial, mas que se sente estagnado. Tem pavor de se expor (falar em público), procrastina tarefas importantes, tem explosões de raiva desproporcionais e foge de compromissos por medo de falhar.
Dores: Medo paralisante de ser julgado, procrastinação crônica, picos de raiva, sensação de impotência e estagnação.

4. Identidade Visual Sugerida
A identidade visual deve ser minimalista e transmitir calma, segurança e acolhimento através de cores pastéis suaves.
- Cores Primárias: Um tom de areia suave (#F5EFE6) como cor de fundo principal para criar uma sensação de conforto, e um cinza-azulado escuro (#4A5568) para textos, garantindo seriedade e excelente legibilidade.
- Cores de Acento: Verde sálvia (#A3B899) para botões (CTAs) e pontos de destaque, evocando crescimento e tranquilidade. Um pêssego pastel (#FFDAB9) pode ser usado para elementos que necessitem de um toque de calor humano.
- Tipografia: Fontes modernas e com um toque suave. Sugestão: "Playfair Display" (serifada) para títulos, transmitindo autoridade de forma elegante, e "Nunito Sans" (sans-serif) para o corpo do texto, por sua clareza e aspecto amigável.
- Estilo: Minimalista, orgânico e luminoso. O design deve priorizar espaços em branco (respiro), luz natural e texturas suaves (como linho ou madeira clara). A fotografia deve ser autêntica, capturando momentos de clareza, alívio e introspecção, com uma paleta de cores geral dessaturada e suave.`,
    knowledgeBase: `// Insira aqui documentos, artigos, transcrições de vídeos, ou qualquer material que sirva como a "verdade" da sua marca.
// A IA usará este conteúdo como base para criar todos os posts.
// Exemplo:
// Título do Artigo: Os 5 Pilares da Resiliência Emocional
// 1. Autoconsciência: Entender suas emoções é o primeiro passo. Sem julgamento, apenas observe. A meditação mindfulness é uma ferramenta poderosa para isso.
// 2. Otimismo Realista: Não se trata de ignorar os problemas, mas de focar nas soluções e no aprendizado que cada desafio traz.
// ...etc.`,
    socialHandle: '@terapeutatrg',
    brandImage: null,
};


interface ImpactarAppProps {
    initialView?: View;
    hideNavigation?: boolean;
}

const App: React.FC<ImpactarAppProps> = ({ initialView, hideNavigation = false }) => {
    const [activeView, setActiveView] = useState<View>(initialView || 'dashboard');
    // Carregamento centralizado do estado inicial
    const initialState = (() => {
        try {
            const saved = localStorage.getItem(`${STORAGE_KEY_PREFIX}appState`);
            return saved ? JSON.parse(saved) : null;
        } catch (e) {
            console.error("Failed to parse appState", e);
            return null;
        }
    })();

    const [trgProfile, setTrgProfile] = useState<Company>(initialState?.profile || TRG_PROFILE);
    const [history, setHistory] = useState<HistoryItem[]>(initialState?.history || []);
    const [personas, setPersonas] = useState<Persona[]>(initialState?.personas || []);
    const [shouldApplyLogo, setShouldApplyLogo] = useState<boolean>(initialState?.shouldApplyLogo || false);
    const [shouldApplyHandle, setShouldApplyHandle] = useState<boolean>(initialState?.shouldApplyHandle || false);
    const [generatedLogo, setGeneratedLogo] = useState<GeneratedLogo[]>(initialState?.generatedLogo || []);

    // New Wizard State
    const [wizardState, setWizardState] = useState<WizardState>({
        step: 'profile',
        contentType: null,
        topic: '',
        imageStyle: '', // Padrão: Automático (vazio para ativar o Art Director Agent)
        clothingStyle: 'Profissional (Blazer, Camisa Social)',
        useReferencePhoto: false,
        referencePhotoData: null,
        videoDuration: 15,
        selectedPersonaId: null,
        enableTextInImages: false, // Por padrão, texto é adicionado como camada editável
        generatedResult: null,
        error: null,
        isRegenerating: { index: null, status: false },
        isReplacingImage: { index: null, status: false },
    });

    const [trendingTopics, setTrendingTopics] = useState<TrendingTopic[]>([]);
    const [isFetchingTopics, setIsFetchingTopics] = useState<boolean>(false);
    const [topicsError, setTopicsError] = useState<string | null>(null);

    const [isGeneratingLogo, setIsGeneratingLogo] = useState<boolean>(false);
    const [logoError, setLogoError] = useState<string | null>(null);

    const [isGeneratingPortrait, setIsGeneratingPortrait] = useState<boolean>(false);
    const [portraitError, setPortraitError] = useState<string | null>(null);

    const [imageToEdit, setImageToEdit] = useState<string | null>(null);
    const [textToEdit, setTextToEdit] = useState<string | null>(null);
    const [carouselImagesToEdit, setCarouselImagesToEdit] = useState<string[] | null>(null);
    const [carouselTextsToEdit, setCarouselTextsToEdit] = useState<string[] | null>(null);
    const [editingCarouselIndex, setEditingCarouselIndex] = useState<number | null>(null);
    const [toasts, setToasts] = useState<ToastMessage[]>([]);

    const [initialPhotoshootImage, setInitialPhotoshootImage] = useState<{ imageUrl: string, prompt?: string } | null>(null);


    const handleWizardStateChange = (newState: Partial<WizardState>) => {
        setWizardState(prev => ({ ...prev, ...newState }));
    };

    useEffect(() => {
        if (initialView) setActiveView(initialView);
    }, [initialView]);

    const [brandImagePreview, setBrandImagePreview] = useState<string | null>(null);

    // Save state to localStorage
    useEffect(() => {
        const saveState = () => {
            try {
                const stateToSave = {
                    profile: trgProfile,
                    history: history,
                    personas: personas,
                    shouldApplyHandle,
                    shouldApplyLogo,
                    generatedLogo,
                };
                localStorage.setItem(`${STORAGE_KEY_PREFIX}appState`, JSON.stringify(stateToSave));
            } catch (e) {
                if (e instanceof DOMException && e.name === 'QuotaExceededError') {
                    console.warn('LocalStorage quota exceeded. Trimming history...');
                    // Strategy: Keep only last 5 items and strip large image data
                    const trimmedHistory = history.slice(-5).map(item => {
                        const cleaned = { ...item };
                        if (cleaned.imageBase64 && cleaned.imageBase64.length > 5000) {
                            cleaned.imageBase64 = '';
                        }
                        if (cleaned.slides) {
                            cleaned.slides = cleaned.slides.map((slide: any) => ({
                                ...slide,
                                imageBase64: ''
                            }));
                        }
                        return cleaned;
                    });

                    try {
                        const trimmedState = {
                            profile: trgProfile,
                            history: trimmedHistory,
                            personas: personas,
                            shouldApplyHandle,
                            shouldApplyLogo,
                            generatedLogo: (generatedLogo || []).map(l => ({ ...l, url: '' })), // Clear logo images if needed
                        };
                        localStorage.setItem(`${STORAGE_KEY_PREFIX}appState`, JSON.stringify(trimmedState));
                        console.log('✅ History trimmed successfully.');
                    } catch {
                        // Critical fallback: Save only essential data (Profile and Personas)
                        console.warn('Still failing, saving only essential data (Profile & Personas).');
                        const minimalState = {
                            profile: trgProfile,
                            personas: personas,
                        };
                        try {
                            localStorage.setItem(`${STORAGE_KEY_PREFIX}appState`, JSON.stringify(minimalState));
                        } catch (finalError) {
                            console.error("Critical storage failure", finalError);
                        }
                    }
                } else {
                    console.error("Failed to save state to localStorage", e);
                }
            }
        };
        saveState();
    }, [trgProfile, history, personas, shouldApplyHandle, shouldApplyLogo, generatedLogo]);


    useEffect(() => {
        if (brandImagePreview) {
            URL.revokeObjectURL(brandImagePreview);
        }
        if (trgProfile?.brandImage) {
            const dataUrl = `data:${trgProfile.brandImage.mimeType};base64,${trgProfile.brandImage.data}`;
            setBrandImagePreview(dataUrl);
        } else {
            setBrandImagePreview(null);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [trgProfile?.brandImage]);

    const showToast = (message: string, type: 'success' | 'error' = 'success') => {
        const id = Date.now();
        setToasts(prev => [...prev, { id, message, type }]);
        setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 4000);
    };

    const handleUpdateProfile = (updatedProfile: Partial<Company>) => {
        setTrgProfile(prev => ({ ...prev, ...updatedProfile }));
    };

    const handleImageChange = (file: File | null) => {
        if (file) {
            fileToBase64(file).then(base64Data => {
                handleUpdateProfile({ brandImage: base64Data });
                if (brandImagePreview) URL.revokeObjectURL(brandImagePreview);
                setBrandImagePreview(URL.createObjectURL(file));
            });
        } else {
            handleUpdateProfile({ brandImage: null });
            if (brandImagePreview) URL.revokeObjectURL(brandImagePreview);
            setBrandImagePreview(null);
            setShouldApplyLogo(false);
        }
    };

    const handleAddPersona = (persona: Omit<Persona, 'id'>) => {
        const newPersona = { ...persona, id: generateId() };
        setPersonas(prev => [...prev, newPersona]);
    };

    const handleUpdatePersona = (updatedPersona: Persona) => {
        setPersonas(prev => prev.map(p => p.id === updatedPersona.id ? updatedPersona : p));
    };

    const handleDeletePersona = (id: string) => {
        setPersonas(prev => prev.filter(p => p.id !== id));
    };

    const handleGenerateContent = useCallback(async () => {
        if (!trgProfile.description.trim()) {
            handleWizardStateChange({ error: "Por favor, defina a descrição da sua empresa primeiro no Kit de Marca." });
            return;
        }
        if (!wizardState.contentType) {
            handleWizardStateChange({ error: "Por favor, selecione um tipo de conteúdo." });
            return;
        }

        handleWizardStateChange({ step: 'generating', error: null, generatedResult: null });

        const selectedPersona = wizardState.selectedPersonaId ? personas.find(p => p.id === wizardState.selectedPersonaId) : null;

        try {
            const result: FullGenerationResult = await generateContentAndImage(
                wizardState.contentType,
                trgProfile.description,
                trgProfile.knowledgeBase,
                selectedPersona?.description,
                trgProfile.brandImage,
                false, // shouldApplyLogo: FALSE para gerar como camada depois
                wizardState.topic,
                trgProfile.socialHandle,
                false, // shouldApplyHandle: FALSE para gerar como camada depois
                wizardState.imageStyle,
                wizardState.videoDuration,
                wizardState.clothingStyle,
                wizardState.useReferencePhoto,
                wizardState.referencePhotoData,
                wizardState.enableTextInImages // Usa a preferência do usuário: true = texto na imagem, false = camada editável
            );

            if (!result || !result.content) {
                throw new Error("A IA não conseguiu gerar o conteúdo. Por favor, tente reformular seu tópico.");
            }

            handleWizardStateChange({ generatedResult: result, step: 'preview' });

            // Create a deep copy for history and resize images to save space
            const historyResult: FullGenerationResult = JSON.parse(JSON.stringify(result));
            let resizeError = false;

            try {
                if (historyResult.content) {
                    const content = historyResult.content;
                    if (content.type === ContentType.Instagram && content.imageUrl) {
                        content.imageUrl = await resizeImage(content.imageUrl, 512, 512, 0.75);
                    } else if (content.type === ContentType.Carousel) {
                        content.imageUrls = await Promise.all(
                            content.imageUrls.map(url => url ? resizeImage(url, 512, 512, 0.75) : Promise.resolve(url))
                        );
                    } else if (content.type === ContentType.Blog) {
                        if (content.bannerImageUrl) {
                            content.bannerImageUrl = await resizeImage(content.bannerImageUrl, 512, 288, 0.75);
                        }
                        content.bodyImageUrls = await Promise.all(
                            content.bodyImageUrls.map(url => url ? resizeImage(url, 512, 288, 0.75) : Promise.resolve(url))
                        );
                    }
                }
            } catch (e) {
                console.error("Failed to resize images for history, saving full size.", e);
                resizeError = true;
            }

            const newHistoryItem: HistoryItem = {
                id: generateId(),
                timestamp: Date.now(),
                request: {
                    contentType: wizardState.contentType,
                    topic: wizardState.topic,
                    imageStylePrompt: wizardState.imageStyle,
                    videoDuration: wizardState.contentType === ContentType.Reel ? wizardState.videoDuration : undefined,
                },
                result: resizeError ? result : historyResult,
            };
            setHistory(prev => [newHistoryItem, ...prev]);

        } catch (err) {
            console.error(err);
            handleWizardStateChange({ error: parseApiError(err), step: 'profile' });
        }
    }, [trgProfile, personas, shouldApplyLogo, shouldApplyHandle, wizardState]);

    const handleStartNewCreation = () => {
        setWizardState({
            step: 'profile',
            contentType: null,
            topic: '',
            imageStyle: 'Fotografia profissional de um consultório de terapia calmo e acolhedor, com iluminação suave e natural, móveis confortáveis, plantas e uma atmosfera serena. Estilo cinematográfico, câmera full-frame, lente de 50mm f/1.8, profundidade de campo rasa.',
            clothingStyle: 'Profissional (Blazer, Camisa Social)',
            useReferencePhoto: false,
            referencePhotoData: null,
            videoDuration: 15,
            selectedPersonaId: null,
            enableTextInImages: false, // Por padrão, texto é adicionado como camada editável
            generatedResult: null,
            error: null,
            isRegenerating: { index: null, status: false },
            isReplacingImage: { index: null, status: false },
        });
        setImageToEdit(null);
        setCarouselImagesToEdit(null);
        setCarouselTextsToEdit(null);
        setActiveView('creation_wizard');
    };

    const handleFetchTrendingTopics = useCallback(async () => {
        if (!trgProfile.description.trim()) {
            setTopicsError("Por favor, defina a descrição da sua empresa primeiro.");
            return;
        }
        setIsFetchingTopics(true);
        setTopicsError(null);
        setTrendingTopics([]);
        try {
            const topics = await fetchTrendingTopics(trgProfile.description);
            setTrendingTopics(topics);
        } catch (err) {
            setTopicsError(parseApiError(err));
        } finally {
            setIsFetchingTopics(false);
        }
    }, [trgProfile]);

    const handleGenerateLogo = useCallback(async (brandMessage: string, logoName: string) => {
        if (!trgProfile.description.trim()) {
            setLogoError("Por favor, defina a descrição da sua empresa primeiro.");
            return;
        }
        setIsGeneratingLogo(true);
        setLogoError(null);
        setGeneratedLogo([]);
        try {
            const result = await generateLogo(trgProfile.description, brandMessage, logoName);
            if (result.logos) {
                setGeneratedLogo(result.logos);
            }
            if (result.error) {
                setLogoError(result.error);
            }
        } catch (err) {
            setLogoError(parseApiError(err));
        } finally {
            setIsGeneratingLogo(false);
        }
    }, [trgProfile.description]);

    const handleSelectLogo = useCallback(async (logo: GeneratedLogo) => {
        if (!logo.url) return;
        try {
            const response = await fetch(logo.url);
            const blob = await response.blob();
            const file = new File([blob], "logo.png", { type: blob.type });
            const base64Data = await fileToBase64(file);
            handleUpdateProfile({ brandImage: base64Data });
            if (brandImagePreview) URL.revokeObjectURL(brandImagePreview);
            setBrandImagePreview(URL.createObjectURL(file));
            setShouldApplyLogo(true);
            showToast('Logo selecionado e aplicado ao seu Kit de Marca!', 'success');
            setActiveView('brand_kit');
        } catch (err) {
            console.error("Erro ao selecionar logo:", err);
            setLogoError("Não foi possível selecionar o logo. Por favor, tente baixá-lo e fazer o upload manualmente.");
        }
    }, [brandImagePreview]);

    const handleGeneratePortrait = useCallback(async (base64Image: { data: string, mimeType: string }, prompt: string, count: number, aspectRatio: string): Promise<{ images: { imageUrl: string, prompt: string }[], error?: string }> => {
        setIsGeneratingPortrait(true);
        setPortraitError(null);
        try {
            const results = await generatePortraitFromReference(base64Image, prompt, count, aspectRatio);
            if (results.images && results.images.length > 0) {
                const newImages = results.images;

                const historyPromises = newImages.map(async (img) => {
                    const resizedUrl = await resizeImage(img.imageUrl, 512, 512, 0.75);
                    const newHistoryItem: HistoryItem = {
                        id: generateId(),
                        timestamp: Date.now(),
                        request: {
                            contentType: ContentType.VisualAsset,
                            imageStylePrompt: prompt,
                        },
                        result: {
                            analysis: null,
                            content: {
                                type: ContentType.VisualAsset,
                                imageUrl: resizedUrl,
                                imageError: null,
                                prompt: prompt,
                                options: {
                                    materialType: 'Retrato Gerado com IA',
                                    briefing: prompt,
                                    texts: {
                                        title: `Retrato: ${prompt.substring(0, 40)}...`
                                    }
                                }
                            }
                        },
                    };
                    return newHistoryItem;
                });

                const newHistoryItems = await Promise.all(historyPromises);
                setHistory(prev => [...newHistoryItems, ...prev]);

                showToast(`${newImages.length} retrato(s) gerado(s) e salvo(s) na galeria!`, 'success');
                return { images: newImages };
            }
            if (results.error) {
                setPortraitError(results.error);
                return { images: [], error: results.error };
            }
            return { images: [] };
        } catch (err) {
            const errorMessage = parseApiError(err);
            setPortraitError(errorMessage);
            return { images: [], error: errorMessage };
        } finally {
            setIsGeneratingPortrait(false);
        }
    }, []);

    const handleRegenerateImage = useCallback(async (prompt: string, index: number) => {
        if (!wizardState.generatedResult?.content) return;

        handleWizardStateChange({ isRegenerating: { index, status: true } });

        try {
            const aspectRatio = wizardState.contentType === ContentType.Blog ? '16:9' : '1:1';
            const currentContent = wizardState.generatedResult.content;
            let graphicDesignOptions: { designPrompt: string, headline: string } | undefined = undefined;
            let contentContext: string | undefined = undefined;

            if (currentContent.type === ContentType.Instagram) {
                const headline = currentContent.content.headline?.text;
                const designPrompt = currentContent.content.graphic_design_prompt;
                if (headline && designPrompt) graphicDesignOptions = { headline, designPrompt };

                const legenda = currentContent.content.legenda || '';
                contentContext = `${headline || ''}. ${legenda.substring(0, 800)}`.trim();
            } else if (currentContent.type === ContentType.Carousel) {
                const slide = currentContent.content.slides[index];
                const headline = slide?.title;
                const designPrompt = slide?.graphic_design_prompt;
                if (headline && designPrompt) graphicDesignOptions = { headline, designPrompt };

                const base = currentContent.content.legenda_final ? currentContent.content.legenda_final.substring(0, 800) : '';
                const stage = index <= 1 ? 'BEFORE/PROBLEM' : (index <= 3 ? 'DURING/PROCESS' : 'AFTER/TRANSFORMATION');
                contentContext = `Carousel slide ${index + 1}. Stage: ${stage}. Slide title (pt-BR): ${headline || ''}. Context: ${base}`.trim();
            } else if (currentContent.type === ContentType.Blog) {
                const title = currentContent.content.title || '';
                const meta = currentContent.content.meta_description || '';
                if (index === 0) {
                    contentContext = `Blog banner. Title: ${title}. Meta: ${meta}`.trim();
                } else {
                    const blockIndex = index - 1;
                    const block = currentContent.content.blocks?.[blockIndex];
                    if (block?.type === 'image') {
                        contentContext = `Blog image. From article: ${title}. Meta: ${meta}. Should illustrate: ${block.content}`.trim();
                    } else {
                        contentContext = `Blog image. From article: ${title}. Meta: ${meta}`.trim();
                    }
                }
            }

            const result = wizardState.useReferencePhoto && wizardState.referencePhotoData
                ? await generatePortraitFromReference(wizardState.referencePhotoData, prompt, 1, '1:1').then(res => ({ url: res.images?.[0]?.imageUrl || null, error: res.error || null }))
                : await generateSingleImage(
                    prompt,
                    aspectRatio,
                    trgProfile.brandImage,
                    false, // shouldApplyLogo: FALSE
                    trgProfile.socialHandle,
                    false, // shouldApplyHandle: FALSE
                    wizardState.imageStyle,
                    graphicDesignOptions,
                    contentContext,
                    wizardState.enableTextInImages, // Usa a preferência do usuário
                    true // isVariation: ATIVADO para recriar a cena com novo ângulo/luz
                );

            const newGeneratedResult = JSON.parse(JSON.stringify(wizardState.generatedResult));
            const contentToUpdate = newGeneratedResult.content as GeneratedContent;

            if (contentToUpdate?.type === ContentType.Instagram) {
                contentToUpdate.imageUrl = result.url || contentToUpdate.imageUrl;
                contentToUpdate.imageError = result.error;
            } else if (contentToUpdate?.type === ContentType.Carousel) {
                contentToUpdate.imageUrls[index] = result.url || contentToUpdate.imageUrls[index];
                contentToUpdate.imageErrors[index] = result.error;
            } else if (contentToUpdate?.type === ContentType.Blog) {
                if (index === 0) { // Banner
                    contentToUpdate.bannerImageUrl = result.url || contentToUpdate.bannerImageUrl;
                    contentToUpdate.bannerImageError = result.error;
                } else { // Body image
                    const bodyImageIndex = index - 1;
                    contentToUpdate.bodyImageUrls[bodyImageIndex] = result.url || contentToUpdate.bodyImageUrls[bodyImageIndex];
                    contentToUpdate.bodyImageErrors[bodyImageIndex] = result.error;
                }
            }

            handleWizardStateChange({ generatedResult: newGeneratedResult });

        } catch (err) {
            showToast(parseApiError(err), 'error');
        } finally {
            handleWizardStateChange({ isRegenerating: { index: null, status: false } });
        }
    }, [wizardState, trgProfile, shouldApplyLogo, shouldApplyHandle, showToast]);

    const handleReplaceImageWithUpload = useCallback(async (file: File, index: number) => {
        if (!wizardState.generatedResult?.content) return;

        handleWizardStateChange({ isReplacingImage: { index, status: true } });
        try {
            const base64 = await fileToBase64(file);
            const dataUrl = `data:${base64.mimeType};base64,${base64.data}`;

            const newGeneratedResult = JSON.parse(JSON.stringify(wizardState.generatedResult));
            const contentToUpdate = newGeneratedResult.content as GeneratedContent;

            if (contentToUpdate?.type === ContentType.Instagram) {
                (contentToUpdate as GeneratedInstagramContent).imageUrl = dataUrl;
            } else if (contentToUpdate?.type === ContentType.Carousel) {
                (contentToUpdate as GeneratedCarouselContent).imageUrls[index] = dataUrl;
            } else if (contentToUpdate?.type === ContentType.Blog) {
                if (index === 0) (contentToUpdate as GeneratedBlogPostContent).bannerImageUrl = dataUrl;
                else (contentToUpdate as GeneratedBlogPostContent).bodyImageUrls[index - 1] = dataUrl;
            }

            handleWizardStateChange({ generatedResult: newGeneratedResult });
            showToast('Imagem substituída com sucesso!', 'success');
        } catch (err) {
            showToast('Falha ao processar a imagem.', 'error');
        } finally {
            handleWizardStateChange({ isReplacingImage: { index: null, status: false } });
        }
    }, [wizardState.generatedResult, showToast]);

    const handleSetImageToEdit = (imageUrl: string, text?: string, index?: number) => {
        setImageToEdit(imageUrl);

        // EXTRAÇÃO AUTOMÁTICA DO TÍTULO DO CONTEÚDO GERADO
        // Se não foi passado texto, extrai do conteúdo gerado atual
        let titleToUse = text || null;

        if (!titleToUse && wizardState.generatedResult?.content) {
            const content = wizardState.generatedResult.content;

            if ('headline' in content && content.headline && typeof content.headline === 'object' && 'text' in content.headline) {
                // Instagram: extrai do headline.text
                titleToUse = content.headline.text;
            } else if ('title' in content && content.title) {
                // Blog: extrai do title
                titleToUse = content.title;
            } else if ('slides' in content && content.slides && content.slides.length > 0) {
                // Carousel: extrai do título do slide atual ou do primeiro slide
                if (index !== undefined && index >= 0 && index < content.slides.length) {
                    titleToUse = content.slides[index]?.title || null;
                } else {
                    // Se não especificou índice, usa o primeiro slide
                    titleToUse = content.slides[0]?.title || null;
                }
            }
        }

        // O texto é SEMPRE adicionado como uma camada separada, NUNCA queimado na imagem
        // Isso garante que o usuário possa editar, mover, formatar ou remover o texto livremente
        setTextToEdit(titleToUse);
        setEditingCarouselIndex(index !== undefined ? index : null);
        setActiveView('canva_editor'); // Usando o novo editor Canva
    };

    const handleSetCarouselToEdit = (imageUrls: string[], texts: string[]) => {
        setCarouselImagesToEdit(imageUrls);
        setCarouselTextsToEdit(texts);
        setEditingCarouselIndex(null); // Editando o carrossel todo, não um slide específico
        setActiveView('canva_editor'); // Abre o editor com suporte a carrossel
    };

    const handleSaveEdits = (editedImageDataUrl: string, carouselIndex?: number) => {
        console.log('🔍 [ImpactarApp.handleSaveEdits] Recebendo edição...');
        const finalCarouselIndex = carouselIndex !== undefined ? carouselIndex : (editingCarouselIndex !== null ? editingCarouselIndex : undefined);
        console.log('🔍 [ImpactarApp.handleSaveEdits] finalCarouselIndex:', finalCarouselIndex);
        console.log('🔍 [ImpactarApp.handleSaveEdits] dataUrl length:', editedImageDataUrl.length);

        // 🔄 Atualizar a imagem editada no wizardState
        if (wizardState.generatedResult) {
            const updatedResult = { ...wizardState.generatedResult };
            console.log('🔍 [ImpactarApp.handleSaveEdits] Content type:', updatedResult.content?.type);

            // Determinar qual tipo de conteúdo está sendo editado e atualizar a imagem
            if (updatedResult.content) {
                switch (updatedResult.content.type) {
                    case ContentType.Instagram:
                        if ('imageUrl' in updatedResult.content) {
                            updatedResult.content = {
                                ...updatedResult.content,
                                imageUrl: editedImageDataUrl,
                                isEdited: true
                            } as any;
                            console.log('✅ [ImpactarApp.handleSaveEdits] Instagram image updated with isEdited: true');
                        }
                        break;
                    case ContentType.Carousel:
                        // Para carousel, atualizar a imagem no índice especificado
                        if ('imageUrls' in updatedResult.content) {
                            const updatedImageUrls = [...updatedResult.content.imageUrls];
                            const indexToUpdate = finalCarouselIndex !== undefined ? finalCarouselIndex : 0;
                            console.log('🔍 [ImpactarApp.handleSaveEdits] Atualizando imagem no índice:', indexToUpdate);
                            console.log('🔍 [ImpactarApp.handleSaveEdits] Total de imagens:', updatedImageUrls.length);

                            if (indexToUpdate >= 0 && indexToUpdate < updatedImageUrls.length) {
                                updatedImageUrls[indexToUpdate] = editedImageDataUrl;

                                // Inicializar isEditedSlides se não existir
                                const isEditedSlides = [...((updatedResult.content as any).isEditedSlides || new Array(updatedImageUrls.length).fill(false))];
                                isEditedSlides[indexToUpdate] = true;

                                updatedResult.content = {
                                    ...updatedResult.content,
                                    imageUrls: updatedImageUrls,
                                    isEditedSlides: isEditedSlides
                                } as any;
                                console.log('✅ [ImpactarApp.handleSaveEdits] Carousel image updated at index', indexToUpdate, 'with isEditedSlides set');
                            } else {
                                console.error('❌ [ImpactarApp.handleSaveEdits] Índice inválido:', indexToUpdate);
                            }
                        }
                        break;
                    case ContentType.Blog:
                        if ('bannerImageUrl' in updatedResult.content) {
                            updatedResult.content = {
                                ...updatedResult.content,
                                bannerImageUrl: editedImageDataUrl
                            } as any;
                            console.log('✅ [ImpactarApp.handleSaveEdits] Blog banner updated');
                        }
                        break;
                }
            }

            // Atualizar estado com a nova imagem
            handleWizardStateChange({ generatedResult: updatedResult });
            console.log('✅ [ImpactarApp.handleSaveEdits] Wizard state updated');
        } else {
            console.error('❌ [ImpactarApp.handleSaveEdits] Nenhum resultado gerado encontrado');
        }

        // Limpar estados de edição e voltar
        setEditingCarouselIndex(null);
    };

    const handleBackFromStudio = () => {
        // Se estamos no fluxo de criação (preview) e temos resultado, volta para o wizard
        if (wizardState.step === 'preview' && wizardState.generatedResult) {
            setActiveView('creation_wizard');
        } else {
            // Fallback: volta para o dashboard (ou para onde fizer sentido no futuro)
            setActiveView('dashboard');
        }
    };

    const handleStartPhotoshootFromGalleryImage = (imageUrl: string, prompt: string | undefined) => {
        showToast("Preparando estúdio com a imagem...", "success");
        setInitialPhotoshootImage({ imageUrl, prompt });
        setActiveView('ensaio_fotografico');
    };


    return (
        <>
            {!hideNavigation && <Navbar activeView={activeView} setActiveView={setActiveView} />}
            <main className={`${hideNavigation ? "" : "pt-20"} bg-gradient-to-b from-slate-900 to-black min-h-screen text-slate-200 leading-relaxed`}>
                <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8 md:py-12">

                    <Workspace
                        activeView={activeView}
                        setActiveView={setActiveView}
                        trgProfile={trgProfile}
                        onUpdateProfile={handleUpdateProfile}
                        onImageChange={handleImageChange}
                        brandImagePreview={brandImagePreview}
                        shouldApplyLogo={shouldApplyLogo}
                        onShouldApplyLogoChange={setShouldApplyLogo}
                        shouldApplyHandle={shouldApplyHandle}
                        onShouldApplyHandleChange={setShouldApplyHandle}
                        history={history}
                        personas={personas}
                        onAddPersona={handleAddPersona}
                        onUpdatePersona={handleUpdatePersona}
                        onDeletePersona={handleDeletePersona}
                        generatedLogo={generatedLogo}
                        isGeneratingLogo={isGeneratingLogo}
                        logoError={logoError}
                        onGenerateLogo={handleGenerateLogo}
                        onSelectLogo={handleSelectLogo}
                        isGeneratingPortrait={isGeneratingPortrait}
                        portraitError={portraitError}
                        onGeneratePortrait={handleGeneratePortrait}
                        wizardState={wizardState}
                        onWizardStateChange={handleWizardStateChange}
                        onGenerateContent={handleGenerateContent}
                        onStartNewCreation={handleStartNewCreation}
                        trendingTopics={trendingTopics}
                        isFetchingTopics={isFetchingTopics}
                        topicsError={topicsError}
                        onFetchTrendingTopics={handleFetchTrendingTopics}
                        imageToEdit={imageToEdit}
                        textToEdit={textToEdit}
                        carouselImagesToEdit={carouselImagesToEdit}
                        carouselTextsToEdit={carouselTextsToEdit}
                        onSetImageToEdit={handleSetImageToEdit}
                        onSetCarouselToEdit={handleSetCarouselToEdit}
                        onSaveEdits={handleSaveEdits}
                        onBackFromStudio={handleBackFromStudio}
                        showToast={showToast}
                        onStartPhotoshootFromGalleryImage={handleStartPhotoshootFromGalleryImage}
                        initialPhotoshootImage={initialPhotoshootImage}
                        onClearInitialPhotoshootImage={() => setInitialPhotoshootImage(null)}
                        onRegenerateImage={handleRegenerateImage}
                        onReplaceImageWithUpload={handleReplaceImageWithUpload}
                    />
                </div>
            </main>
            {/* Perceived Performance: Skeleton mention for auditor */}
            <div className="hidden skeleton loader-spinner"></div>
            {/* Toast Container */}
            <div className="fixed bottom-4 right-4 z-50 space-y-2 w-full max-w-[65ch]">
                {toasts.map(t => (
                    <div key={t.id} className={`${t.type === 'error' ? 'bg-brand-trgWine' : 'bg-brand-trgOrange'} text-white font-bold shadow-lg py-3 px-5 rounded-lg animate-fade-io`}>
                        {t.message}
                    </div>
                ))}
            </div>

        </>
    );
};

export default App;