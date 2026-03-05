
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { IconSparkles, IconImage, IconDownload, IconXMark, IconPencil, IconTrash, IconUser, IconUsers, IconLaptop, IconMicrophone, IconCamera, IconDice, IconClipboard, IconXCircle, IconArrowUpTray, IconIdCard, IconWand, IconPalette } from '../components/Icon';
import { PoseDetails, ImageFormat, DetectedGender } from '../types';
import { fileToBase64, getBase64FromImageUrl } from '../utils/imageUtils';
import { analyzeGender, enhancePromptWithAI, generateSocialMediaPost, generateRandomPortraitPrompt, callReplicate } from '../services/apiService';
import { generateId } from '../utils/uuidUtils';

// --- TYPES ---
type ReferenceImage = { file: File | null; preview: string };
type SessionImage = { id: string; imageUrl: string; prompt: string; };

// --- CONSTANTS ---
const ENVIRONMENTS = [
    { id: 'env_office', name: 'Consultório Moderno', icon: '🛋️', prompt: 'in a modern, serene, and well-lit office with bookshelves and plants' },
    { id: 'env_library', name: 'Biblioteca', icon: '📚', prompt: 'in a cozy professional library with leather armchairs and soft warm light' },
    { id: 'env_studio', name: 'Estúdio Profissional', icon: '📸', prompt: 'in a professional photography studio with a neutral background and high-end lighting' },
    { id: 'env_nature', name: 'Natureza', icon: '🌳', prompt: 'in a natural, serene environment like a quiet park at dawn' },
    { id: 'env_cafe', name: 'Café Boutique', icon: '☕', prompt: 'in a high-end minimalist boutique cafe with large windows' },
    { id: 'env_modern', name: 'Minimalista', icon: '✨', prompt: 'in a minimalist, pure white setting for a clean editorial look' },
];

const EXPRESSIONS = [
    { id: 'exp_smiling', name: 'Sorrindo', icon: '😊', prompt: 'a genuine and warm welcoming smile' },
    { id: 'exp_empathetic', name: 'Empático', icon: '😌', prompt: 'a look of deep empathy and focused concentration' },
    { id: 'exp_confident', name: 'Confiante', icon: '😎', prompt: 'a direct gaze that transmits security and tranquility' },
    { id: 'exp_serene', name: 'Sereno', icon: '🧘', prompt: 'a calm and peaceful expression' },
    { id: 'exp_insight', name: 'Reflexivo', icon: '💡', prompt: 'a thoughtful expression, looking like having a deep insight' },
    { id: 'exp_happy', name: 'Alegre', icon: '😄', prompt: 'a moment of genuine, spontaneous laughter' },
];

const POSES: PoseDetails[] = [
    // ═══════════════════════════════════════════════════════════
    // 📱 CATEGORIA: REDES SOCIAIS (Imagens que PARAM O FEED)
    // ═══════════════════════════════════════════════════════════
    {
        name: "💡 Momento \"Aha!\"",
        icon: <IconSparkles className="w-8 h-8" />,
        poseDescription: "looking upward with a genuine smile of discovery and insight, capturing the exact moment of realization.",
        clothingOptions: {
            masculino: ["modern casual blazer over a white t-shirt", "premium knit sweater in neutral tones"],
            feminino: ["elegant silk blouse with delicate jewelry", "modern blazer over a soft neutral top"]
        },
        sceneryOptions: ["Cinematic portrait with RIM LIGHT creating a golden halo around the head, main light at 45°. BACKGROUND: Vibrant gradient from deep purple (#6B46C1) to electric blue (#3B82F6), completely blurred (f/1.4 bokeh). COMPOSITION: Rule of thirds, subject positioned on right third looking towards negative space on left. STYLE: High-fashion editorial photography, saturated colors, high contrast. Ultra-realistic, 8K, shallow depth of field."]
    },
    {
        name: "🤗 Acolhimento Magnético",
        icon: <IconUser className="w-8 h-8" />,
        poseDescription: "open arms gesture with a warm, genuine welcoming smile, inviting and empathetic expression.",
        clothingOptions: {
            masculino: ["soft coral or peach premium shirt", "warm orange modern blazer"],
            feminino: ["flowing coral silk blouse", "warm peach cashmere sweater"]
        },
        sceneryOptions: ["Professional portrait with BACKLIGHT creating soft silhouette glow, SELECTIVE FOCUS (f/1.8) on eyes. BACKGROUND: Warm coral/orange gradient (#FF6B6B to #FFA07A), dreamy bokeh. COMPOSITION: Centered with arms extending towards camera, shallow depth of field. STYLE: Lifestyle editorial, warm color palette, inviting atmosphere. 8K, ultra-realistic skin texture."]
    },
    {
        name: "🤔 Reflexão Golden Hour",
        icon: <IconPalette className="w-8 h-8" />,
        poseDescription: "3/4 profile, looking away thoughtfully towards a window, introspective and calm expression.",
        clothingOptions: {
            masculino: ["earth-toned linen shirt", "warm beige premium sweater"],
            feminino: ["soft amber silk top", "warm golden cashmere wrap"]
        },
        sceneryOptions: ["Cinematic portrait with NATURAL GOLDEN HOUR LIGHT streaming from window, creating warm amber glow. BACKGROUND: Soft amber/golden gradient (#FFD700 to #FFA500), ultra-soft bokeh (f/1.4). COMPOSITION: 3/4 profile, rule of thirds, subject on left looking right. STYLE: Nordic minimalist photography, warm tones, peaceful atmosphere. 8K, film grain texture."]
    },
    {
        name: "🗣️ Comunicação Vibrante",
        icon: <IconMicrophone className="w-8 h-8" />,
        poseDescription: "mid-gesture while speaking, animated expression, hands expressing ideas, direct eye contact with camera.",
        clothingOptions: {
            masculino: ["vibrant green modern shirt", "turquoise premium blazer"],
            feminino: ["emerald silk blouse", "vibrant teal structured top"]
        },
        sceneryOptions: ["Professional portrait with 3-POINT LIGHTING setup (key, fill, rim), creating dimensional depth. BACKGROUND: Vibrant gradient from emerald green (#10B981) to turquoise (#14B8A6), bokeh f/2.0. COMPOSITION: Dynamic diagonal composition, subject slightly off-center mid-gesture. STYLE: Corporate editorial with energy, saturated colors, sharp focus on eyes. 8K, professional studio quality."]
    },
    {
        name: "🚶‍♀️ Jornada ao Amanhecer",
        icon: <IconCamera className="w-8 h-8" />,
        poseDescription: "walking forward with determined expression, slight silhouette against sunrise, hopeful gaze towards horizon.",
        clothingOptions: {
            masculino: ["light linen shirt in warm tones", "casual blazer in sunrise colors"],
            feminino: ["flowing dress in warm pastels", "elegant wrap in sunrise hues"]
        },
        sceneryOptions: ["Cinematic portrait with DRAMATIC SUNRISE BACKLIGHT creating god rays and soft silhouette. BACKGROUND: Sunrise gradient from soft pink (#FFB6C1) to warm orange (#FFA500), ethereal bokeh. COMPOSITION: Subject walking towards camera, rule of thirds, leading lines. STYLE: Inspirational lifestyle photography, warm color grading, hopeful atmosphere. 8K, cinematic lens flare."]
    },
    {
        name: "⚡ Energia Positiva",
        icon: <IconSparkles className="w-8 h-8" />,
        poseDescription: "spontaneous genuine laughter, arms slightly raised in celebration, pure joy expression.",
        clothingOptions: {
            masculino: ["bright yellow modern shirt", "vibrant casual blazer"],
            feminino: ["sunny yellow silk blouse", "bright cheerful top"]
        },
        sceneryOptions: ["HIGH-KEY LIGHTING portrait with bright, even illumination, no harsh shadows. BACKGROUND: Vibrant solid yellow (#FFD700) with subtle gradient, minimal bokeh. COMPOSITION: Centered, symmetrical, full of positive energy. STYLE: Commercial advertising photography, bright and cheerful, optimistic mood. 8K, ultra-sharp, vibrant saturation."]
    },
    {
        name: "🎭 Contraste Dramático",
        icon: <IconPencil className="w-8 h-8" />,
        poseDescription: "half-lit face with SPLIT LIGHTING, mysterious and intense gaze, dramatic shadows creating depth.",
        clothingOptions: {
            masculino: ["all-black premium attire", "dark structured blazer"],
            feminino: ["elegant black silk outfit", "sophisticated dark ensemble"]
        },
        sceneryOptions: ["SPLIT LIGHTING portrait (Rembrandt style) with one side of face in light, other in shadow. BACKGROUND: Absolute black (#000000), no distractions. COMPOSITION: Centered, dramatic contrast between light and shadow. STYLE: Fine art portrait photography, chiaroscuro lighting, mysterious atmosphere. 8K, ultra-high contrast, cinematic depth."]
    },
    {
        name: "✨ Minimalista Impactante",
        icon: <IconPalette className="w-8 h-8" />,
        poseDescription: "clean, simple pose with direct gaze, minimal expression, modern and sophisticated stance.",
        clothingOptions: {
            masculino: ["minimalist white shirt", "clean-cut neutral blazer"],
            feminino: ["simple elegant white blouse", "minimalist structured top"]
        },
        sceneryOptions: ["FLAT LIGHTING portrait with even, shadowless illumination. BACKGROUND: Solid vibrant color (choose: electric blue #3B82F6, coral #FF6B6B, or mint #10B981), no texture. COMPOSITION: Perfectly centered, symmetrical, ultra-clean. STYLE: Nordic minimalist editorial, modern simplicity, bold color statement. 8K, razor-sharp focus, perfect clarity."]
    },

    // ═══════════════════════════════════════════════════════════
    // 📸 CATEGORIA: PROFISSIONAL (Presets Originais)
    // ═══════════════════════════════════════════════════════════
    {
        name: "Retrato Acolhedor",
        icon: <IconUser className="w-8 h-8" />,
        poseDescription: "sitting comfortably in a modern therapist's armchair, relaxed shoulders, hands placed comfortably.",
        clothingOptions: {
            masculino: ["charcoal wool blazer over a crisp white dress shirt", "navy modern cut suit, no tie, relaxed collar"],
            feminino: ["pastel silk blouse with a delicate gold necklace", "well-tailored linen blazer over a neutral silk top"]
        },
        sceneryOptions: ["modern therapy office with soft window light, blurred bookshelves and a green plant in the background"]
    },
    {
        name: "O Silêncio que Cura",
        icon: <IconSparkles className="w-8 h-8" />,
        poseDescription: "sitting, looking away towards a window, capturing facial details with introspective and peaceful mood.",
        clothingOptions: {
            masculino: ["dark premium textured sweater", "classic trench coat over neutral tones"],
            feminino: ["soft cashmere turtleneck", "elegant wool wrap coat in camel color"]
        },
        sceneryOptions: ["serene room with dust particles dancing in the sunbeams, ultra-realistic, cinematic chiaroscuro lighting"]
    },
    {
        name: "Quebrando o Estigma",
        icon: <IconUsers className="w-8 h-8" />,
        poseDescription: "powerful portrait, direct to camera, confident yet accessible expression. Strength and modernity.",
        clothingOptions: {
            masculino: ["elegant smart casual attire, leather jacket or structured blazer", "modern minimalist shirt with clean lines"],
            feminino: ["bold structured blazer in a deep color", "premium silk shirt with professional accessories"]
        },
        sceneryOptions: ["clean textured urban wall (brick or concrete), Sigma Art 35mm lens style"]
    },
    {
        name: "Estudo e Expertise",
        icon: <IconPencil className="w-8 h-8" />,
        poseDescription: "focused at a high-end desk, writing or reading with deep concentration.",
        clothingOptions: {
            masculino: ["professional vest over a light gray shirt", "classic Oxford shirt with rolled sleeves"],
            feminino: ["modern neutral blazer with rolled sleeves", "crisp cotton button-down shirt"]
        },
        sceneryOptions: ["classic library office with warm reading lamp focus"]
    },
    {
        name: "Editorial Nórdico",
        icon: <IconPalette className="w-8 h-8" />,
        poseDescription: "minimalist nordic pose, sophisticated simplicity, clean lines.",
        clothingOptions: {
            masculino: ["premium merino wool sweater in neutral tones", "minimalist linen shirt"],
            feminino: ["high-end minimal silk top", "structured oversized blazer"]
        },
        sceneryOptions: ["infinite setting, soft shadowless lighting"]
    },
    {
        name: "Autoridade Palestrante",
        icon: <IconMicrophone className="w-8 h-8" />,
        poseDescription: "center stage, gesturing to an invisible audience, powerful and engaging stance.",
        clothingOptions: {
            masculino: ["navy slim suit, white shirt no tie", "modern grey blazer"],
            feminino: ["tailored professional jumpsuit", "structured midi dress"]
        },
        sceneryOptions: ["corporate event stage with dramatic stage lights"]
    },
    {
        name: "Foto para Documento",
        icon: <IconIdCard className="w-8 h-8" />,
        poseDescription: "perfectly frontal passport-style photo, neutral expression, flat lighting with no shadows.",
        clothingOptions: {
            masculino: ["starched white dress shirt", "dark suit and tie"],
            feminino: ["solid color professional blouse", "classic black blazer"]
        },
        sceneryOptions: ["absolute pure white studio background", "standard light blue official document background"]
    },
];

// Modelos de IA disponíveis
const AI_MODELS = [
    {
        id: 'realvisxl-ip-adapter',
        name: 'RealVisXL v4 IP-Adapter',
        icon: '🎨',
        description: 'Melhor fidelidade ao rosto',
        cost: 'R$ 0,11/img',
        quality: '⭐⭐⭐⭐⭐'
    },
    {
        id: 'juggernaut-controlnet',
        name: 'Juggernaut ControlNet',
        icon: '🎭',
        description: 'Mantém pose exata',
        cost: 'R$ 0,11/img',
        quality: '⭐⭐⭐⭐⭐'
    },
    {
        id: 'juggernaut-img2img',
        name: 'Juggernaut img2img',
        icon: '🖼️',
        description: 'Reinterpretação artística',
        cost: 'R$ 0,06/img',
        quality: '⭐⭐⭐⭐'
    },
    {
        id: 'juggernaut-xl-v9',
        name: 'Juggernaut XL v9',
        icon: '👑',
        description: 'Fotorrealismo versátil',
        cost: 'R$ 0,04/img',
        quality: '⭐⭐⭐⭐⭐'
    },
    {
        id: 'flux-schnell',
        name: 'Flux Schnell',
        icon: '⚡',
        description: 'Ultra rápido',
        cost: 'R$ 0,02/img',
        quality: '⭐⭐⭐⭐'
    },
    {
        id: 'sdxl-turbo',
        name: 'SDXL Turbo',
        icon: '🚀',
        description: 'Tempo real',
        cost: 'R$ 0,01/img',
        quality: '⭐⭐⭐'
    }
];

const Spinner: React.FC<{ className?: string }> = ({ className = "h-5 w-5 border-white" }) => (<div className={`animate-spin rounded-full border-b-2 ${className}`}></div>);

// --- UI COMPONENTS ---
const SocialPostModal: React.FC<{ isOpen: boolean; onClose: () => void; image: SessionImage | null; showToast: (message: string, type?: 'success' | 'error') => void; }> = ({ isOpen, onClose, image, showToast }) => {
    const [topic, setTopic] = useState('');
    const [postContent, setPostContent] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);
    const textAreaRef = useRef<HTMLTextAreaElement>(null);

    useEffect(() => { if (!isOpen) { setTopic(''); setPostContent(''); } }, [isOpen]);
    if (!isOpen || !image) return null;

    const handleGeneratePost = async () => {
        if (!topic) { showToast("Por favor, insira um tema para o post.", 'error'); return; }
        setIsGenerating(true);
        setPostContent('');
        try {
            const base64Image = await getBase64FromImageUrl(image.imageUrl);
            const content = await generateSocialMediaPost(topic, base64Image);
            setPostContent(content);
        } catch (error) { showToast("Falha ao gerar o post. Tente novamente.", 'error'); }
        finally { setIsGenerating(false); }
    };

    const handleCopyToClipboard = () => {
        if (textAreaRef.current && postContent) {
            navigator.clipboard.writeText(postContent)
            showToast("Texto copiado para a área de transferência!", "success");
        }
    };

    return (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center animate-fade-in-fast" onClick={onClose}>
            <div className="bg-slate-800 rounded-lg shadow-xl w-full max-w-3xl m-4" onClick={e => e.stopPropagation()}>
                <div className="p-6 border-b border-slate-700 flex justify-between items-center">
                    <h2 className="text-xl font-bold text-white">Gerador de Legendas</h2>
                    <button onClick={onClose} className="text-slate-400 hover:text-white"><IconXMark className="w-6 h-6" /></button>
                </div>
                <div className="p-6 flex flex-col md:flex-row gap-6">
                    <img src={image.imageUrl} alt="Imagem para o post" className="w-full md:w-1/3 rounded-lg object-cover aspect-square" />
                    <div className="w-full md:w-2/3 flex flex-col gap-4">
                        <input type="text" value={topic} onChange={e => setTopic(e.target.value)} placeholder="Ex: A importância do autocuidado" className="w-full bg-slate-900 border border-slate-600 rounded-lg p-3 text-white placeholder-slate-400 focus:ring-2 focus:ring-orange-500" />
                        <button onClick={handleGeneratePost} disabled={isGenerating} className="w-full bg-orange-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-orange-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-50">
                            {isGenerating ? <Spinner /> : <IconSparkles className="w-5 h-5" />} Gerar Legenda
                        </button>
                        <div className="relative flex-1">
                            <textarea ref={textAreaRef} value={postContent} readOnly placeholder="Sua legenda aparecerá aqui..." className="w-full h-48 bg-slate-900/50 border border-slate-700 rounded-lg p-3 text-slate-300 resize-none" />
                            {postContent && (<button onClick={handleCopyToClipboard} className="absolute top-2 right-2 p-1.5 bg-slate-700 rounded-md text-slate-300 hover:bg-slate-600">
                                <IconClipboard className="w-5 h-5" />
                            </button>)}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const SessionImageModal: React.FC<{ image: SessionImage | null; onClose: () => void; onGenerateVariation: (img: SessionImage) => void; onDelete: (id: string) => void; onCreatePost: (img: SessionImage) => void; }> = ({ image, onClose, onGenerateVariation, onDelete, onCreatePost }) => {
    if (!image) return null;
    const handleDownload = () => { const link = document.createElement('a'); link.href = image.imageUrl; link.download = `retrato_ai_${image.id}.png`; link.click(); };
    return (
        <div className="fixed inset-0 bg-black/80 z-40 flex justify-center items-center animate-fade-in-fast backdrop-blur-sm" onClick={onClose}>
            <button onClick={onClose} className="absolute top-4 right-4 p-2 text-white bg-black/30 rounded-full hover:bg-black/50 transition-colors z-20"><IconXMark className="w-6 h-6" /></button>
            <div className="w-full max-w-4xl max-h-full flex flex-col lg:flex-row items-center gap-6 p-4" onClick={e => e.stopPropagation()}>
                <img src={image.imageUrl} alt="Visualização da Sessão" className="max-w-full lg:max-w-[70%] max-h-[80vh] object-contain rounded-lg shadow-2xl" />
            </div>
            <div className="absolute bottom-4 flex flex-col sm:flex-row gap-2 bg-slate-800/50 border border-slate-700 p-2 rounded-full backdrop-blur-sm">
                <button onClick={() => onCreatePost(image)} title="Criar Legenda" className="p-3 bg-orange-600 rounded-full text-white hover:bg-orange-700"><IconPencil className="w-6 h-6" /></button>
                <button onClick={() => onGenerateVariation(image)} title="Gerar Variação" className="p-3 bg-teal-600 rounded-full text-white hover:bg-teal-700"><IconSparkles className="w-6 h-6" /></button>
                <button onClick={handleDownload} title="Baixar Imagem" className="p-3 bg-green-600 rounded-full text-white hover:bg-green-700"><IconDownload className="w-6 h-6" /></button>
                <button onClick={() => onDelete(image.id)} title="Excluir" className="p-3 bg-red-600 rounded-full text-white hover:bg-red-700"><IconTrash className="w-6 h-6" /></button>
            </div>
        </div>
    );
};


// --- MAIN VIEW COMPONENT ---
interface EnsaioFotograficoViewProps {
    onGenerate: (base64Image: { data: string, mimeType: string }, prompt: string, count: number, aspectRatio: string) => Promise<{ images: { imageUrl: string, prompt: string }[], error?: string }>;
    showToast: (message: string, type?: 'success' | 'error') => void;
    initialImage?: { imageUrl: string; prompt?: string } | null;
    onClearInitialImage: () => void;
}

const EnsaioFotograficoView: React.FC<EnsaioFotograficoViewProps> = ({ onGenerate: onGeneratePortrait, showToast, initialImage, onClearInitialImage }) => {
    const [referenceImage, setReferenceImage] = useState<ReferenceImage | null>(null);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [detectedGender, setDetectedGender] = useState<DetectedGender>('indeterminado');
    const [selectedPose, setSelectedPose] = useState<PoseDetails | null>(null);
    const [selectedEnv, setSelectedEnv] = useState<string | null>(null);
    const [selectedExp, setSelectedExp] = useState<string | null>(null);
    const [useBokeh, setUseBokeh] = useState(true);
    const [useCinematic, setUseCinematic] = useState(true);
    const [clothingPrompt, setClothingPrompt] = useState('');
    const [sceneryPrompt, setSceneryPrompt] = useState('');
    const [imageFormat, setImageFormat] = useState<ImageFormat>('Quadrado (1:1)');
    const [isEnhancing, setIsEnhancing] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [sessionGallery, setSessionGallery] = useState<SessionImage[]>([]);
    const [zoomedImage, setZoomedImage] = useState<SessionImage | null>(null);
    const [socialPostModal, setSocialPostModal] = useState<{ isOpen: boolean, image: SessionImage | null }>({ isOpen: false, image: null });
    const [selectedModel, setSelectedModel] = useState<string>('realvisxl-ip-adapter'); // Modelo padrão

    const getRandomOption = useCallback((options: string[] = []) => options[Math.floor(Math.random() * options.length)] || '', []);

    const handlePoseSelect = useCallback((pose: PoseDetails) => {
        let clothingOptions: string[] = [];
        if (detectedGender === 'masculino') clothingOptions = pose.clothingOptions.masculino;
        else if (detectedGender === 'feminino') clothingOptions = pose.clothingOptions.feminino;
        else clothingOptions = [...pose.clothingOptions.masculino, ...pose.clothingOptions.feminino];
        setSelectedPose(pose);
        setClothingPrompt(getRandomOption(clothingOptions));
        setSceneryPrompt(getRandomOption(pose.sceneryOptions));

        // Auto-select format for documents
        if (pose.name === "Foto para Documento") {
            setImageFormat('Documento (3:4)');
        }
    }, [detectedGender, getRandomOption]);

    useEffect(() => {
        if (initialImage?.imageUrl) {
            const loadImage = async () => {
                try {
                    const { data, mimeType } = await getBase64FromImageUrl(initialImage.imageUrl);
                    const blob = await (await fetch(initialImage.imageUrl)).blob();
                    const file = new File([blob], "gallery_ref.png", { type: mimeType });

                    const preview = URL.createObjectURL(file);
                    setReferenceImage({ file, preview });
                    setDetectedGender('indeterminado');
                    setIsAnalyzing(true);

                    const gender = await analyzeGender({ data, mimeType });
                    setDetectedGender(gender);
                    showToast(`Imagem da galeria carregada! Gênero identificado: ${gender}.`, 'success');

                    if (initialImage.prompt) {
                        const matchedPose = POSES.find(p => initialImage.prompt!.includes(p.poseDescription));
                        if (matchedPose) {
                            // Manually apply pose selection logic with the FRESH gender variable
                            // This bypasses the stale closure of handlePoseSelect inside useEffect
                            setSelectedPose(matchedPose);
                            const options = gender === 'masculino' ? matchedPose.clothingOptions.masculino :
                                gender === 'feminino' ? matchedPose.clothingOptions.feminino :
                                    [...matchedPose.clothingOptions.masculino, ...matchedPose.clothingOptions.feminino];

                            if (options.length > 0) setClothingPrompt(getRandomOption(options));
                            if (matchedPose.sceneryOptions.length > 0) setSceneryPrompt(getRandomOption(matchedPose.sceneryOptions));

                            if (matchedPose.name === "Foto para Documento") {
                                setImageFormat('Documento (3:4)');
                            }
                        }
                    }
                } catch (error) {
                    showToast('Não foi possível carregar a imagem da galeria.', 'error');
                } finally {
                    setIsAnalyzing(false);
                    onClearInitialImage();
                }
            };
            loadImage();
        }
    }, [initialImage, onClearInitialImage, showToast, getRandomOption]);


    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files?.[0]) {
            const file = e.target.files[0];
            const preview = URL.createObjectURL(file);
            setReferenceImage({ file, preview });
            setDetectedGender('indeterminado');
            setIsAnalyzing(true);
            try {
                const { data, mimeType } = await fileToBase64(file);
                const gender = await analyzeGender({ data, mimeType });
                setDetectedGender(gender);

                // CRITICAL: Immediately update clothing prompt if a pose is already selected
                // This ensures the clothing matches the gender without needing to re-click the pose
                if (selectedPose) {
                    const options = gender === 'masculino' ? selectedPose.clothingOptions.masculino :
                        gender === 'feminino' ? selectedPose.clothingOptions.feminino :
                            [...selectedPose.clothingOptions.masculino, ...selectedPose.clothingOptions.feminino];

                    if (options.length > 0) {
                        setClothingPrompt(getRandomOption(options));
                    }
                }

                showToast(`Gênero identificado: ${gender}. As sugestões foram ajustadas.`, 'success');
            } catch (error) {
                showToast('Não foi possível analisar a imagem.', 'error');
            } finally {
                setIsAnalyzing(false);
            }
        }
    };

    const handleRandomizeDetails = async () => {
        if (!selectedPose) return;
        setIsEnhancing(true);
        try {
            const result = await generateRandomPortraitPrompt(selectedPose.name, !!referenceImage);
            // Split the response if AI followed instructions or just use it as clothing
            if (result.text.includes('\n')) {
                const parts = result.text.split('\n').filter(p => p.trim());
                setClothingPrompt(parts[0] || '');
                setSceneryPrompt(parts.slice(1).join(' ') || '');
            } else {
                setClothingPrompt(result.text);
                setSceneryPrompt(selectedPose.sceneryOptions[0] || '');
            }
            showToast("Novas sugestões premium geradas com IA!", "success");
        } catch (error) {
            showToast("Falha ao gerar sugestão. Usando padrão estático.", "error");
            // Fallback
            let clothingOptions: string[] = [];
            if (detectedGender === 'masculino') clothingOptions = selectedPose.clothingOptions.masculino;
            else if (detectedGender === 'feminino') clothingOptions = selectedPose.clothingOptions.feminino;
            else clothingOptions = [...selectedPose.clothingOptions.masculino, ...selectedPose.clothingOptions.feminino];
            setClothingPrompt(getRandomOption(clothingOptions));
            setSceneryPrompt(getRandomOption(selectedPose.sceneryOptions));
        } finally {
            setIsEnhancing(false);
        }
    };

    const handleEnhance = async () => {
        if (!clothingPrompt && !sceneryPrompt) { showToast("Escreva algo para aprimorar.", "error"); return; }
        setIsEnhancing(true);
        try {
            const { clothing, scenery } = await enhancePromptWithAI(clothingPrompt, sceneryPrompt, detectedGender);
            setClothingPrompt(clothing);
            setSceneryPrompt(scenery);
            showToast("Descrições aprimoradas com IA!", "success");
        } catch (error) { showToast("Não foi possível aprimorar as descrições.", "error"); }
        finally { setIsEnhancing(false); }
    };

    const handleGenerate = useCallback(async (options: { variationOf?: SessionImage } = {}) => {
        if (!referenceImage?.file) { showToast("Por favor, selecione sua foto de referência.", 'error'); return; }
        if (!options.variationOf && !selectedPose) { showToast("Por favor, selecione uma pose.", 'error'); return; }

        setIsLoading(true);
        const isVariation = !!options.variationOf;
        const imageCount = isVariation ? 1 : 2;

        const ratioMap: Record<ImageFormat, string> = {
            'Retrato (9:16)': '9:16',
            'Quadrado (1:1)': '1:1',
            'Paisagem (16:9)': '16:9',
            'Documento (3:4)': '3:4'
        };
        const ratio = ratioMap[imageFormat];

        try {
            const base64Image = await fileToBase64(referenceImage.file);
            const imageDataUrl = `data:${base64Image.mimeType};base64,${base64Image.data}`;

            // CONSTRUTOR DE PROMPT EXCEPCIONAL
            const envStr = selectedEnv ? ENVIRONMENTS.find(e => e.id === selectedEnv)?.prompt : (sceneryPrompt || 'in a professional setting');
            const expStr = selectedExp ? EXPRESSIONS.find(e => e.id === selectedExp)?.prompt : 'with a professional expression';
            const bokehStr = useBokeh ? 'The background has a beautiful soft blur (bokeh).' : '';
            const cinematicStr = useCinematic ? 'High-end cinematic quality, professional 8k photography, 100mm f/2.2 lens style.' : 'Professional high-quality photography.';

            const finalPrompt = `Professional high-end therapy portrait. Subject is a professional therapist ${envStr}. 
            Pose: ${selectedPose!.poseDescription}. 
            Attire: ${clothingPrompt || 'professional business attire'}. 
            Expression: ${expStr}.
            ${bokehStr} ${cinematicStr}`;

            // Mapear modelo selecionado para ID do Replicate
            const modelMap: Record<string, string> = {
                'realvisxl-ip-adapter': 'replicate/realvisxl-v4-ip-adapter',
                'juggernaut-controlnet': 'lucataco/juggernaut-xl-v9-controlnet-face-id',
                'juggernaut-img2img': 'lucataco/juggernaut-xl-v9',
                'juggernaut-xl-v9': 'lucataco/juggernaut-xl-v9',
                'flux-schnell': 'black-forest-labs/flux-schnell',
                'sdxl-turbo': 'stability-ai/sdxl-turbo'
            };

            const replicateModelId = modelMap[selectedModel] || modelMap['realvisxl-ip-adapter'];

            const images: SessionImage[] = [];

            for (let i = 0; i < imageCount; i++) {
                // Delay de 12 segundos entre requisições para respeitar rate limit do Replicate (6 req/min)
                if (i > 0) {
                    showToast(`Aguardando 12 segundos antes da próxima imagem (${i + 1}/${imageCount})...`, 'success');
                    await new Promise(resolve => setTimeout(resolve, 12000));
                }

                const input: any = {
                    image: imageDataUrl,
                    prompt: finalPrompt,
                    num_outputs: 1,
                    aspect_ratio: ratio,
                    output_format: 'png',
                    output_quality: 100,
                    negative_prompt: "painting, drawing, illustration, glitch, deformed, mutated, cross-eyed, ugly, cartoon, 3d render, plastic skin, excessive retouching, blurry, low resolution, watermark, text, bad hands, extra fingers"
                };

                // Parâmetros específicos por modelo
                if (selectedModel === 'realvisxl-ip-adapter') {
                    input.num_inference_steps = 30;
                    input.ip_adapter_scale = 0.9;
                    input.guidance_scale = 7.5;
                } else if (selectedModel === 'juggernaut-controlnet') {
                    input.num_inference_steps = 30;
                    input.controlnet_conditioning_scale = 0.8;
                    input.guidance_scale = 7.5;
                } else if (selectedModel === 'juggernaut-img2img') {
                    input.strength = 0.75;
                    input.num_inference_steps = 25;
                    input.guidance_scale = 7.5;
                } else if (selectedModel === 'flux-schnell') {
                    input.num_inference_steps = 4;
                } else if (selectedModel === 'sdxl-turbo') {
                    input.num_inference_steps = 1;
                }

                const output = await callReplicate(replicateModelId, input);

                if (Array.isArray(output) && output.length > 0) {
                    images.push({
                        id: generateId(),
                        imageUrl: output[0],
                        prompt: finalPrompt
                    });
                }
            }

            if (images.length > 0) {
                setSessionGallery(prev => [...images, ...prev]);
                showToast(`${images.length} imagem(ns) gerada(s)!`, 'success');
            } else {
                throw new Error("A geração de imagens falhou sem um erro específico.");
            }
        } catch (error) {
            console.error(error);
            showToast(error instanceof Error ? error.message : "Ocorreu um erro na geração.", 'error');
        } finally {
            setIsLoading(false);
        }
    }, [referenceImage, selectedPose, clothingPrompt, sceneryPrompt, imageFormat, selectedModel, selectedEnv, selectedExp, useBokeh, useCinematic, showToast]);

    const handleGenerateVariation = async (baseImage: SessionImage) => {
        if (!referenceImage?.file) return;
        setZoomedImage(null);
        showToast("Gerando uma nova variação...", "success");
        setIsLoading(true);

        const ratioMap: Record<ImageFormat, string> = {
            'Retrato (9:16)': '9:16',
            'Quadrado (1:1)': '1:1',
            'Paisagem (16:9)': '16:9',
            'Documento (3:4)': '3:4'
        };
        const ratio = ratioMap[imageFormat];

        try {
            const base64Image = await fileToBase64(referenceImage.file);
            const otherPoses = POSES.filter(p => p.name !== selectedPose?.name);
            const newPose = otherPoses[Math.floor(Math.random() * otherPoses.length)];
            const clothingOptions = (detectedGender === 'feminino' ? newPose.clothingOptions.feminino : newPose.clothingOptions.masculino) || [];
            const newClothing = clothingOptions[Math.floor(Math.random() * clothingOptions.length)];
            const newScenery = newPose.sceneryOptions[Math.floor(Math.random() * newPose.sceneryOptions.length)];
            const finalPrompt = `Crie um retrato fotorrealista. Pose: ${newPose.poseDescription}. Vestimenta: ${newClothing}. Cenário: ${newScenery}.`;

            const result = await onGeneratePortrait(base64Image, finalPrompt, 1, ratio);
            if (result.images.length > 0) {
                const newImage = { id: generateId(), ...result.images[0] };
                setSessionGallery(prev => prev.map(img => img.id === baseImage.id ? newImage : img));
            } else {
                throw new Error(result.error || "Falha ao gerar variação.");
            }
        } catch (error) {
            showToast("Falha ao gerar variação.", "error");
        } finally {
            setIsLoading(false);
        }
    };

    const handleDeleteImage = (idToDelete: string) => { setSessionGallery(prev => prev.filter(img => img.id !== idToDelete)); setZoomedImage(null); showToast("Imagem removida da sessão.", "success"); };
    const clearStudioState = () => {
        if (window.confirm("Tem certeza de que deseja limpar a sessão? Todas as imagens geradas nesta sessão serão perdidas.")) {
            setReferenceImage(null);
            setSelectedPose(null);
            setClothingPrompt('');
            setSceneryPrompt('');
            setSessionGallery([]);
            showToast("Sessão limpa!", "success");
        }
    };

    return (
        <div className="max-w-7xl mx-auto space-y-4">
            <header className="text-center">
                <h1 className="text-4xl font-bold text-slate-100 mb-2">Estúdio de Retrato 📸✨</h1>
                <p className="text-slate-400 text-lg">Crie imagens que <span className="text-orange-400 font-bold">param o feed</span> ou retratos profissionais para documentos.</p>
            </header>
            <SocialPostModal isOpen={socialPostModal.isOpen} onClose={() => setSocialPostModal({ isOpen: false, image: null })} image={socialPostModal.image} showToast={showToast} />
            <SessionImageModal image={zoomedImage} onClose={() => setZoomedImage(null)} onGenerateVariation={handleGenerateVariation} onDelete={handleDeleteImage} onCreatePost={(img) => setSocialPostModal({ isOpen: true, image: img })} />

            <div className="flex flex-col lg:flex-row h-full gap-4">
                <aside className="w-full lg:w-96 bg-slate-800/50 border border-slate-700 rounded-xl flex flex-col p-4">
                    <div className="flex-grow transition-opacity space-y-4">
                        <div>
                            <h2 className="text-base font-bold text-white mb-2">Passo 1: Qual a Situação? 📱✨</h2>
                            <p className="text-xs text-slate-400 mb-3">Escolha o estilo: <span className="text-orange-400 font-bold">Redes Sociais</span> (imagens que param o feed) ou <span className="text-blue-400">Profissional</span></p>
                            <div className="grid grid-cols-3 gap-2">
                                {POSES.map(pose => (<button key={pose.name} title={pose.name} onClick={() => handlePoseSelect(pose)} className={`p-2 border-2 rounded-lg flex flex-col items-center justify-center aspect-square ${selectedPose?.name === pose.name ? 'bg-orange-500/20 border-orange-500 text-orange-400' : 'border-slate-700 text-slate-300 hover:bg-slate-700'}`}> {pose.icon} <span className="text-xs font-semibold mt-1 text-center">{pose.name}</span> </button>))}
                            </div>
                        </div>

                        {selectedPose && (
                            <div className="space-y-4 animate-fade-in-fast">
                                <div>
                                    <h2 className="text-base font-bold text-white mb-2">Passo 2: Qual a Vibe?</h2>

                                    <div className="space-y-3">
                                        <div>
                                            <p className="text-xs text-slate-400 mb-2 uppercase tracking-wider font-bold">Ambiente</p>
                                            <div className="grid grid-cols-3 gap-2">
                                                {ENVIRONMENTS.map(env => (
                                                    <button key={env.id} onClick={() => setSelectedEnv(env.id)} className={`p-2 border rounded-lg flex flex-col items-center justify-center aspect-square transition-all ${selectedEnv === env.id ? 'bg-orange-600 border-orange-500 text-white shadow-lg shadow-orange-900/20' : 'bg-slate-900/50 border-slate-700 text-slate-400 hover:border-slate-500'}`}>
                                                        <span className="text-lg">{env.icon}</span>
                                                        <span className="text-[10px] mt-1 text-center leading-tight">{env.name}</span>
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        <div>
                                            <p className="text-xs text-slate-400 mb-2 uppercase tracking-wider font-bold">Expressão</p>
                                            <div className="grid grid-cols-3 gap-2">
                                                {EXPRESSIONS.map(exp => (
                                                    <button key={exp.id} onClick={() => setSelectedExp(exp.id)} className={`p-2 border rounded-lg flex flex-col items-center justify-center aspect-square transition-all ${selectedExp === exp.id ? 'bg-orange-600 border-orange-500 text-white shadow-lg shadow-orange-900/20' : 'bg-slate-900/50 border-slate-700 text-slate-400 hover:border-slate-500'}`}>
                                                        <span className="text-lg">{exp.icon}</span>
                                                        <span className="text-[10px] mt-1 text-center leading-tight">{exp.name}</span>
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        <div>
                                            <p className="text-xs text-slate-400 mb-2 uppercase tracking-wider font-bold">Toques Especiais</p>
                                            <div className="grid grid-cols-2 gap-2">
                                                <button onClick={() => setUseBokeh(!useBokeh)} className={`p-2 border rounded-lg flex items-center justify-center gap-2 transition-all ${useBokeh ? 'bg-orange-600/20 border-orange-500 text-orange-400' : 'bg-slate-900/50 border-slate-700 text-slate-500 hover:border-slate-600'}`}>
                                                    <span className="text-sm">💧</span>
                                                    <span className="text-xs font-bold">Bokeh (Fundo)</span>
                                                </button>
                                                <button onClick={() => setUseCinematic(!useCinematic)} className={`p-2 border rounded-lg flex items-center justify-center gap-2 transition-all ${useCinematic ? 'bg-orange-600/20 border-orange-500 text-orange-400' : 'bg-slate-900/50 border-slate-700 text-slate-500 hover:border-slate-600'}`}>
                                                    <span className="text-sm">🎬</span>
                                                    <span className="text-xs font-bold">Cinema</span>
                                                </button>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="mt-4 pt-4 border-t border-slate-700">
                                        <p className="text-xs text-slate-400 mb-2 uppercase tracking-wider font-bold">Personalização Extra</p>
                                        <textarea id="clothing-prompt" value={clothingPrompt} onChange={e => setClothingPrompt(e.target.value)} rows={2} placeholder="Ex: Vestindo blazer azul marinho..." className="w-full bg-slate-900 border-slate-600 rounded-lg p-2 text-sm focus:ring-2 focus:ring-orange-500 mb-2" />

                                        <div className="flex gap-2">
                                            <button onClick={handleRandomizeDetails} className="flex-1 text-xs bg-slate-700 hover:bg-slate-600 text-slate-300 py-1.5 rounded-lg flex items-center justify-center gap-2">
                                                <IconDice className="w-4 h-4" /> Variar IA
                                            </button>
                                            <button onClick={handleEnhance} disabled={isEnhancing} className="flex-1 text-xs bg-orange-600/50 hover:bg-orange-700/70 text-white py-1.5 rounded-lg flex items-center justify-center gap-2">
                                                {isEnhancing ? <Spinner className="w-4 h-4" /> : <IconSparkles className="w-4 h-4" />} Detalhar
                                            </button>
                                        </div>
                                    </div>
                                </div>
                                <div>
                                    <h2 className="text-base font-bold text-white mb-2">Passo 3: Qual o Formato?</h2>
                                    <div className="grid grid-cols-2 gap-2">
                                        {(['Retrato (9:16)', 'Quadrado (1:1)', 'Paisagem (16:9)', 'Documento (3:4)'] as ImageFormat[]).map(f => (
                                            <button key={f} onClick={() => setImageFormat(f)} className={`p-2 border-2 rounded-lg text-sm transition-all ${imageFormat === f ? 'bg-orange-600 border-orange-500 text-white shadow-lg shadow-orange-900/20' : 'bg-slate-900/50 border-slate-700 text-slate-400 hover:bg-slate-700'}`}>{f}</button>
                                        ))}
                                    </div>
                                </div>
                                <div>
                                    <h2 className="text-base font-bold text-white mb-2">Passo 4: Qual Modelo de IA? 🤖</h2>
                                    <p className="text-xs text-slate-400 mb-2">Escolha o modelo para gerar suas imagens</p>
                                    <div className="space-y-2">
                                        {AI_MODELS.map(model => (
                                            <button
                                                key={model.id}
                                                onClick={() => setSelectedModel(model.id)}
                                                className={`w-full p-3 border-2 rounded-lg text-left transition-all ${selectedModel === model.id ? 'bg-orange-600/20 border-orange-500' : 'bg-slate-900/50 border-slate-700 hover:border-slate-500'}`}
                                            >
                                                <div className="flex items-center justify-between">
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-2xl">{model.icon}</span>
                                                        <div>
                                                            <p className={`text-sm font-bold ${selectedModel === model.id ? 'text-orange-400' : 'text-white'}`}>{model.name}</p>
                                                            <p className="text-xs text-slate-400">{model.description}</p>
                                                        </div>
                                                    </div>
                                                    <div className="text-right">
                                                        <p className="text-xs text-slate-400">{model.cost}</p>
                                                        <p className="text-xs">{model.quality}</p>
                                                    </div>
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                    <button onClick={clearStudioState} className="w-full bg-red-600/20 text-red-300 py-2 rounded-lg flex items-center justify-center gap-2 mt-4 text-sm"><IconXCircle className="w-5 h-5" />Limpar Sessão</button>
                    {referenceImage && (
                        <button onClick={() => {
                            if (sessionGallery.length > 0 && !window.confirm("Trocar a foto limpará a galeria atual. Continuar?")) return;
                            setReferenceImage(null);
                            setSessionGallery([]);
                            setDetectedGender('indeterminado');
                            setZoomedImage(null);
                        }} className="w-full bg-slate-700 hover:bg-slate-600 text-slate-300 py-2 rounded-lg flex items-center justify-center gap-2 mt-2 text-sm">
                            <IconImage className="w-5 h-5" /> Trocar Foto
                        </button>
                    )}
                </aside>

                <main className="flex-1 bg-slate-800/50 border border-slate-700 rounded-xl p-4 min-h-[60vh] flex flex-col">
                    {!referenceImage ? (
                        <div className="h-full flex items-center justify-center text-center p-4" onClick={() => document.getElementById('file-upload-input')?.click()}>
                            <div className="cursor-pointer">
                                <input id="file-upload-input" type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
                                <IconArrowUpTray className="w-12 h-12 text-slate-500 mx-auto mb-4" />
                                <h3 className="text-xl font-bold">Comece com sua Foto de Rosto</h3>
                                <p className="text-slate-400 mt-2">Clique para carregar a imagem de referência.</p>
                            </div>
                        </div>
                    ) : (
                        <div className="flex flex-col h-full">
                            <div className="flex-1 flex flex-col items-center justify-center">
                                {isAnalyzing ? (
                                    <div className="text-center">
                                        <div className="relative w-40 h-40 mx-auto">
                                            <img src={referenceImage.preview} alt="Analisando" className="w-full h-full object-cover rounded-lg opacity-40" />
                                            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 rounded-lg">
                                                <Spinner className="h-8 w-8 border-orange-400" />
                                                <p className="text-sm font-semibold mt-2 text-white">Analisando...</p>
                                            </div>
                                        </div>
                                        <p className="text-slate-400 mt-4 text-sm">A IA está analisando sua foto para melhores sugestões.</p>
                                    </div>
                                ) : isLoading ? (
                                    <div className="flex items-center"><Spinner className="h-10 w-10 border-orange-500" /><p className="ml-4">Gerando retratos...</p></div>
                                ) : sessionGallery.length === 0 ? (
                                    <>
                                        <img src={referenceImage.preview} alt="Preview" className="w-40 h-40 object-cover rounded-lg mb-4" />
                                        <p className="text-slate-300 text-center">Sua foto está pronta! Ajuste os detalhes e clique em "Gerar Retratos".</p>
                                    </>
                                ) : (
                                    <div className="w-full h-full overflow-y-auto pr-2 grid grid-cols-2 md:grid-cols-4 gap-3">
                                        {sessionGallery.map(img => (
                                            <div key={img.id} className="group relative aspect-square cursor-pointer" onClick={() => setZoomedImage(img)}>
                                                <img src={img.imageUrl} alt="Generated" className="w-full h-full object-cover rounded-lg" />
                                                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg" />
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                            <button onClick={() => handleGenerate()} disabled={isLoading || isAnalyzing || !selectedPose} className="w-full mt-4 text-lg bg-orange-600 p-3 rounded-lg hover:bg-orange-700 disabled:opacity-50 font-bold flex items-center justify-center gap-2">
                                <IconSparkles className="w-6 h-6" /> {sessionGallery.length > 0 ? 'Gerar Mais' : 'Gerar Retratos'}
                            </button>
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
};

export default EnsaioFotograficoView;
