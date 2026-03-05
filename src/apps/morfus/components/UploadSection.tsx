
import React, { useRef, useState, useEffect } from 'react';
import { Upload, X, Loader2, Scan, Camera, ArrowRight, Video, Image as ImageIcon, Sparkles, Info } from 'lucide-react';
import WebcamCapture from './WebcamCapture';

import { SessionData, TRGAnalysisResult, Model, MODELS, VISION_MODELS, PatientRecord } from '../types';

interface UploadSectionProps {
    onImagesSelected: (images: { base64: string; mimeType: string }[]) => void;
    isLoading: boolean;
    initialImages?: string[]; // Pre-loaded images from patient anamnesis
    modelId?: string;
    onModelSelect?: (id: string) => void;
}

const UploadSection: React.FC<UploadSectionProps> = ({ onImagesSelected, isLoading, initialImages, modelId = 'gemini-2.0-flash', onModelSelect }) => {
    const [images, setImages] = useState<{
        face: { src: string, mime: string, name: string } | null,
        front: { src: string, mime: string, name: string } | null,
        side: { src: string, mime: string, name: string } | null,
        back: { src: string, mime: string, name: string } | null
    }>({ face: null, front: null, side: null, back: null });

    const [scanText, setScanText] = useState("Iniciando varredura...");
    const [webcamTarget, setWebcamTarget] = useState<'face' | 'front' | 'side' | 'back' | null>(null);
    const [showTips, setShowTips] = useState(false);

    // Pre-load images from initialImages prop (patient photos from anamnesis)
    useEffect(() => {
        console.log('UploadSection received initialImages:', initialImages?.length);

        if (initialImages && initialImages.length > 0) {
            const newImages: typeof images = { face: null, front: null, side: null, back: null };

            const processImage = (src: string, label: string) => {
                if (!src) return null;
                // Try to extract mime type, default to jpeg if not found
                const mimeMatch = src.match(/^data:(.+);base64,/);
                const mime = mimeMatch ? mimeMatch[1] : 'image/jpeg';
                // If src doesn't start with data:, assume it might be raw base64 (though unlikely for this app flow)
                // Ideally we just keep the src as is for the <img> tag
                return { src, mime, name: label };
            };

            // Distribute initial images to slots based on index
            // New order: 0=Face, 1=Front, 2=Side, 3=Back
            if (initialImages[0]) newImages.face = processImage(initialImages[0], 'Foto do Paciente (Rosto)');
            if (initialImages[1]) newImages.front = processImage(initialImages[1], 'Foto do Paciente (Frente)');
            if (initialImages[2]) newImages.side = processImage(initialImages[2], 'Foto do Paciente (Perfil)');
            if (initialImages[3]) newImages.back = processImage(initialImages[3], 'Foto do Paciente (Costas)');

            console.log('Processed images for display:', newImages);
            setImages(newImages);
        }
    }, [initialImages]);

    // Scanning animation text
    useEffect(() => {
        if (!isLoading) return;
        const messages = [
            "Processando simetria frontal...",
            "Calculando lordose e cifose no perfil...",
            "Identificando bloqueios oculares...",
            "Analisando distribuição de massa...",
            "Mapeando couraças musculares...",
            "Cruzando dados multiperspectiva...",
            "Gerando perguntas clínicas..."
        ];
        let i = 0;
        const interval = setInterval(() => {
            setScanText(messages[i % messages.length]);
            i++;
        }, 2500);
        return () => clearInterval(interval);
    }, [isLoading]);

    const resizeImage = (base64: string, maxWidth: number = 800, maxHeight: number = 800): Promise<string> => {
        return new Promise((resolve) => {
            const img = new Image();
            img.src = base64;
            img.onload = () => {
                const canvas = document.createElement('canvas');
                let width = img.width;
                let height = img.height;

                if (width > height) {
                    if (width > maxWidth) {
                        height *= maxWidth / width;
                        width = maxWidth;
                    }
                } else {
                    if (height > maxHeight) {
                        width *= maxHeight / height;
                        height = maxHeight;
                    }
                }

                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext('2d');
                ctx?.drawImage(img, 0, 0, width, height);
                resolve(canvas.toDataURL('image/jpeg', 0.8));
            };
        });
    };

    const processFile = async (file: File, type: 'face' | 'front' | 'side' | 'back') => {
        if (!file.type.startsWith('image/')) return;
        const reader = new FileReader();
        reader.onloadend = async () => {
            const rawResult = reader.result as string;
            // Redimensionar para economizar tokens no Groq (limite 6000 TPM)
            const resizedResult = await resizeImage(rawResult, 800, 800);

            const matches = resizedResult.match(/^data:(.+);base64,(.+)$/);
            if (matches) {
                setImages(prev => ({
                    ...prev,
                    [type]: { src: resizedResult, mime: 'image/jpeg', name: file.name }
                }));
            }
        };
        reader.readAsDataURL(file);
    };

    const handleSlotClick = (type: 'face' | 'front' | 'side' | 'back') => {
        const input = document.getElementById(`file-input-${type}`) as HTMLInputElement;
        if (input) input.click();
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'face' | 'front' | 'side' | 'back') => {
        if (e.target.files && e.target.files.length > 0) {
            processFile(e.target.files[0], type);
        }
    };

    const handleWebcamCapture = async (imageData: { src: string; mime: string; name: string }) => {
        if (webcamTarget) {
            // Também redimensiona captura da webcam
            const resizedSrc = await resizeImage(imageData.src, 800, 800);
            setImages(prev => ({
                ...prev,
                [webcamTarget]: { ...imageData, src: resizedSrc, mime: 'image/jpeg' }
            }));
        }
        setWebcamTarget(null);
    };

    const handleStartAnalysis = () => {
        const payload = [];

        // Nova ordem: Face primeiro (mais importante para segmentos ocular/oral)
        if (images.face) payload.push({ mimeType: images.face.mime, base64: images.face.src.split(',')[1] });
        if (images.front) payload.push({ mimeType: images.front.mime, base64: images.front.src.split(',')[1] });
        if (images.side) payload.push({ mimeType: images.side.mime, base64: images.side.src.split(',')[1] });
        if (images.back) payload.push({ mimeType: images.back.mime, base64: images.back.src.split(',')[1] });

        if (payload.length === 0) return;
        onImagesSelected(payload);
    };

    const uploadedCount = [images.face, images.front, images.side, images.back].filter(Boolean).length;

    // Loading State
    if (isLoading) {
        return (
            <div className="w-full max-w-4xl mx-auto relative animate-fade-in">
                {/* Futuristic Loading Container */}
                <div className="relative h-[450px] rounded-3xl overflow-hidden bg-gradient-to-b from-slate-900 to-slate-950 border border-slate-700">

                    {/* Animated Background Grid */}
                    <div className="absolute inset-0 opacity-20">
                        <div className="absolute inset-0" style={{
                            backgroundImage: `
                  linear-gradient(rgba(16, 185, 129, 0.1) 1px, transparent 1px),
                  linear-gradient(90deg, rgba(16, 185, 129, 0.1) 1px, transparent 1px)
                `,
                            backgroundSize: '40px 40px'
                        }} />
                    </div>

                    {/* Scanning Line */}
                    <div className="absolute w-full h-1 bg-gradient-to-r from-transparent via-emerald-400 to-transparent shadow-[0_0_30px_rgba(52,211,153,0.8)] animate-scan opacity-80 z-20" />

                    {/* Center Content */}
                    <div className="absolute inset-0 flex flex-col items-center justify-center z-10">
                        {/* Pulsing Ring */}
                        <div className="relative mb-8">
                            <div className="absolute inset-0 rounded-full bg-emerald-500/20 animate-ping" style={{ animationDuration: '2s' }} />
                            <div className="relative w-24 h-24 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-2xl shadow-emerald-900/50">
                                <Loader2 className="w-12 h-12 text-white animate-spin" />
                            </div>
                        </div>

                        <h3 className="text-2xl font-bold text-white mb-3 tracking-tight">
                            Análise Multidimensional
                        </h3>

                        <div className="flex items-center gap-2 px-4 py-2 bg-slate-800/50 rounded-full border border-slate-700">
                            <span className="relative flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                            </span>
                            <p className="text-emerald-400 font-mono text-sm">{scanText} <span className="text-slate-500 text-xs">({modelId})</span></p>
                        </div>

                        {/* Progress dots */}
                        <div className="flex gap-2 mt-8">
                            {[1, 2, 3, 4, 5].map((_, i) => (
                                <div
                                    key={i}
                                    className="w-2 h-2 rounded-full bg-emerald-500/30"
                                    style={{
                                        animation: 'pulse 1.5s ease-in-out infinite',
                                        animationDelay: `${i * 0.2}s`
                                    }}
                                />
                            ))}
                        </div>
                    </div>

                    {/* Corner decorations */}
                    <div className="absolute top-4 left-4 w-8 h-8 border-l-2 border-t-2 border-emerald-500/30 rounded-tl-lg" />
                    <div className="absolute top-4 right-4 w-8 h-8 border-r-2 border-t-2 border-emerald-500/30 rounded-tr-lg" />
                    <div className="absolute bottom-4 left-4 w-8 h-8 border-l-2 border-b-2 border-emerald-500/30 rounded-bl-lg" />
                    <div className="absolute bottom-4 right-4 w-8 h-8 border-r-2 border-b-2 border-emerald-500/30 rounded-br-lg" />
                </div>
            </div>
        )
    }

    const SLOT_CONFIG = [
        {
            type: 'face' as const,
            label: 'ROSTO',
            sublabel: 'Close-up do rosto: olhar, expressão e mandíbula',
            color: 'amber',
            gradient: 'from-amber-500 to-orange-500',
            icon: '1',
            priority: true
        },
        {
            type: 'front' as const,
            label: 'CORPO FRENTE',
            sublabel: '⚡ CORPO INTEIRO de frente, dos pés à cabeça',
            color: 'emerald',
            gradient: 'from-emerald-500 to-teal-500',
            icon: '2',
            priority: true
        },
        {
            type: 'side' as const,
            label: 'CORPO PERFIL',
            sublabel: 'Corpo inteiro de lado (90° de perfil)',
            color: 'cyan',
            gradient: 'from-cyan-500 to-teal-500',
            icon: '3',
            priority: false
        },
        {
            type: 'back' as const,
            label: 'CORPO COSTAS',
            sublabel: 'Corpo inteiro de costas, escápulas e pelve',
            color: 'purple',
            gradient: 'from-teal-500 to-pink-500',
            icon: '4',
            priority: false
        }
    ];

    return (
        <div className="w-full max-w-5xl mx-auto space-y-8 animate-fade-in">

            {/* Header with Tips Toggle */}
            <div className="text-center space-y-4">
                <div className="flex items-center justify-center gap-3">
                    <div className="p-3 rounded-2xl bg-gradient-to-br from-emerald-500/20 to-cyan-500/20 border border-emerald-500/30">
                        <Scan className="w-7 h-7 text-emerald-400" />
                    </div>
                    <h3 className="text-2xl font-bold text-white tracking-tight">
                        Protocolo de Fotos
                    </h3>
                </div>

                <p className="text-slate-400 text-sm max-w-2xl mx-auto leading-relaxed">
                    Para uma análise precisa dos traços de caráter, a IA precisa "ver" o corpo em <strong className="text-white">múltiplas perspectivas</strong>.
                </p>

                {/* Model Selector removed - Global Config is used */}

                {/* Tips Button */}
                <button
                    onClick={() => setShowTips(!showTips)}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-slate-800/50 hover:bg-slate-800 rounded-full border border-slate-700 text-xs font-medium text-slate-300 transition-all"
                >
                    <Info className="w-4 h-4" />
                    {showTips ? 'Ocultar dicas' : 'Ver dicas para melhores resultados'}
                </button>

                {/* Tips Panel */}
                {showTips && (
                    <div className="bg-gradient-to-r from-teal-900/30 to-teal-900/30 border border-teal-500/20 rounded-2xl p-6 text-left max-w-2xl mx-auto animate-fade-in">
                        <h4 className="font-bold text-white mb-3 flex items-center gap-2">
                            <Sparkles className="w-4 h-4 text-amber-400" />
                            Dicas para Fotos de Alta Qualidade
                        </h4>
                        <ul className="space-y-2 text-sm text-slate-300">
                            <li className="flex items-start gap-2">
                                <span className="text-amber-400 mt-1">⚡</span>
                                <strong>Foto CORPO FRENTE deve mostrar da cabeça aos pés (corpo inteiro!)</strong>
                            </li>
                            <li className="flex items-start gap-2">
                                <span className="text-emerald-400 mt-1">✓</span>
                                Use roupas justas (fitness) ou roupa de banho para melhor visualização
                            </li>
                            <li className="flex items-start gap-2">
                                <span className="text-emerald-400 mt-1">✓</span>
                                Boa iluminação frontal, evite contraluz ou sombras fortes
                            </li>
                            <li className="flex items-start gap-2">
                                <span className="text-emerald-400 mt-1">✓</span>
                                Postura natural e relaxada, braços ao lado do corpo
                            </li>
                            <li className="flex items-start gap-2">
                                <span className="text-emerald-400 mt-1">✓</span>
                                Fundo neutro e limpo, enquadrar todo o corpo (não cortar pés!)
                            </li>
                        </ul>
                    </div>
                )}
            </div>

            {/* Slots Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">

                {SLOT_CONFIG.map((slot) => {
                    const image = images[slot.type];

                    return (
                        <div key={slot.type} className="space-y-3 group">
                            <div
                                className={`
                       relative h-80 rounded-2xl border-2 border-dashed flex flex-col cursor-pointer transition-all overflow-hidden
                       ${image
                                        ? `border-${slot.color}-500/50 bg-slate-900`
                                        : `border-slate-700 bg-slate-900/30 hover:bg-slate-800/50 hover:border-${slot.color}-500/30`
                                    }
                   `}
                            >
                                <input
                                    id={`file-input-${slot.type}`}
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={(e) => handleFileChange(e, slot.type)}
                                />

                                {image ? (
                                    <>
                                        <img
                                            src={image.src}
                                            className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-all group-hover:scale-[1.02]"
                                            alt={slot.label}
                                        />
                                        <button
                                            className="absolute top-3 right-3 p-2 bg-black/60 backdrop-blur-sm hover:bg-red-500 rounded-full transition-all z-10 group/btn"
                                            onClick={(e) => { e.stopPropagation(); setImages(prev => ({ ...prev, [slot.type]: null })) }}
                                        >
                                            <X className="w-4 h-4 text-white group-hover/btn:rotate-90 transition-transform" />
                                        </button>
                                        <div className={`absolute bottom-0 w-full bg-gradient-to-t from-${slot.color}-900 to-transparent py-4 px-4`}>
                                            <div className="flex items-center justify-between">
                                                <span className="text-xs font-bold text-white uppercase tracking-wider">
                                                    {slot.label}
                                                </span>
                                                <span className="text-[10px] bg-white/20 backdrop-blur px-2 py-1 rounded text-white">
                                                    ✓ Carregada
                                                </span>
                                            </div>
                                        </div>
                                    </>
                                ) : (
                                    <div className="flex-1 flex flex-col items-center justify-center p-6" onClick={() => handleSlotClick(slot.type)}>
                                        {/* Number Badge */}
                                        <div className={`
                             relative w-16 h-16 rounded-2xl flex items-center justify-center mb-4 transition-all
                             bg-gradient-to-br ${slot.gradient} opacity-20 group-hover:opacity-100
                           `}>
                                            <span className="text-3xl font-black text-white opacity-50 group-hover:opacity-100">
                                                {slot.icon}
                                            </span>
                                        </div>

                                        <h4 className="text-white font-bold text-lg mb-1">{slot.label}</h4>
                                        <p className="text-slate-500 text-xs text-center mb-6 leading-relaxed">
                                            {slot.sublabel}
                                        </p>

                                        {/* Action Buttons */}
                                        <div className="flex gap-3 opacity-0 group-hover:opacity-100 transition-all">
                                            <button
                                                onClick={(e) => { e.stopPropagation(); handleSlotClick(slot.type); }}
                                                className={`flex items-center gap-2 px-4 py-2 bg-${slot.color}-600/20 hover:bg-${slot.color}-600/40 rounded-lg text-${slot.color}-400 text-xs font-medium border border-${slot.color}-500/30 transition-all`}
                                            >
                                                <ImageIcon className="w-4 h-4" />
                                                Arquivo
                                            </button>
                                            <button
                                                onClick={(e) => { e.stopPropagation(); setWebcamTarget(slot.type); }}
                                                className={`flex items-center gap-2 px-4 py-2 bg-${slot.color}-600/20 hover:bg-${slot.color}-600/40 rounded-lg text-${slot.color}-400 text-xs font-medium border border-${slot.color}-500/30 transition-all`}
                                            >
                                                <Video className="w-4 h-4" />
                                                Câmera
                                            </button>
                                        </div>
                                    </div>
                                )}

                                {/* Priority Badge */}
                                {slot.priority && !image && (
                                    <div className="absolute top-3 left-3">
                                        <span className="px-2 py-1 bg-amber-500/20 border border-amber-500/30 rounded-full text-[10px] font-bold text-amber-400 uppercase">
                                            Importante
                                        </span>
                                    </div>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Progress Indicator */}
            <div className="flex items-center justify-center gap-4">
                <div className="flex gap-2">
                    {[images.face, images.front, images.side, images.back].map((img, i) => (
                        <div
                            key={i}
                            className={`w-3 h-3 rounded-full transition-all ${img ? 'bg-emerald-500 shadow-lg shadow-emerald-500/50' : 'bg-slate-700'
                                }`}
                        />
                    ))}
                </div>
                <span className="text-xs text-slate-500">
                    {uploadedCount}/4 fotos carregadas
                </span>
            </div>

            {/* Submit Button */}
            <button
                onClick={handleStartAnalysis}
                disabled={uploadedCount === 0}
                className={`
            w-full py-5 rounded-2xl font-bold text-sm uppercase tracking-wider flex items-center justify-center gap-3 transition-all relative overflow-hidden group
            ${uploadedCount === 0
                        ? 'bg-slate-800/50 text-slate-500 cursor-not-allowed border border-slate-700'
                        : 'bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 text-white hover:shadow-2xl hover:shadow-emerald-500/30 hover:scale-[1.01] border border-transparent'
                    }
         `}
            >
                {uploadedCount > 0 && (
                    <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/10 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
                )}
                <Scan className="w-5 h-5" />
                <span className="relative z-10">
                    {uploadedCount === 0
                        ? 'Adicione pelo menos uma foto para continuar'
                        : `Realizar Leitura Corporal (${uploadedCount} ${uploadedCount === 1 ? 'foto' : 'fotos'})`
                    }
                </span>
                {uploadedCount > 0 && <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />}
            </button>

            {/* Webcam Modal */}
            {webcamTarget && (
                <WebcamCapture
                    photoType={webcamTarget}
                    onCapture={handleWebcamCapture}
                    onClose={() => setWebcamTarget(null)}
                />
            )}
        </div>
    );
};

export default UploadSection;