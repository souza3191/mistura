import React, { useState, useRef } from 'react';
import type { CarouselContent } from '../types';
import { IconCopy, IconDownload, IconArrowPath, IconImage, IconShare, IconPencil, IconSparkles, IconArrowUpTray, IconSquares2x2, IconCollection } from './Icon';
import PromptDisplay from './PromptDisplay';
import { downloadCarouselPackage } from '../utils/downloadHelper';

const showToast = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    alert(`${type === 'success' ? '✅' : type === 'error' ? '❌' : 'ℹ️'} ${message}`);
};

interface CarouselPreviewProps {
    post: CarouselContent;
    imageUrls: string[];
    imageErrors?: (string | null)[];
    onRegenerateImage: (prompt: string, index: number) => void;
    isRegenerating: { index: number | null; status: boolean };
    onReplaceImageWithUpload: (file: File, index: number) => void;
    isReplacingImage: { index: number | null; status: boolean };
    isUserUploaded?: boolean;
    companyDescription: string;
    onEditInStudio: (imageUrl: string, text?: string, index?: number) => void;
    onEditCarouselInStudio?: (imageUrls: string[], texts: string[]) => void;
    textRenderedInImage?: boolean;
    /** Array de flags: se true no índice i, o slide i foi editado no Studio */
    isEditedSlides?: boolean[];
}

const IconChevronLeft: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" />
    </svg>
);

const IconChevronRight: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" />
    </svg>
);


const CarouselPreview: React.FC<CarouselPreviewProps> = ({ post, imageUrls, imageErrors, onRegenerateImage, isRegenerating, onReplaceImageWithUpload, isReplacingImage, isUserUploaded, companyDescription, onEditInStudio, onEditCarouselInStudio, textRenderedInImage, isEditedSlides }) => {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [viewMode, setViewMode] = useState<'slider' | 'grid'>('grid'); // Default to grid to show all images as requested
    const [isEditingPrompt, setIsEditingPrompt] = useState(false);
    const [editedPrompt, setEditedPrompt] = useState('');
    const fileInputRef = useRef<HTMLInputElement>(null);
    const totalSlides = post.slides.length;

    const handleEditCarousel = () => {
        if (onEditCarouselInStudio) {
            // Passa as URLs (vazias onde não houver imagem) e TODOS os textos
            // O editor lidará com a falta de imagem de fundo
            const allImageUrls = post.slides.map((_, i) => imageUrls[i] || '');
            const texts = post.slides.map(slide => slide.title || '');
            onEditCarouselInStudio(allImageUrls, texts);
        }
    };

    const handleEditSingleSlide = (index: number) => {
        const imageUrl = imageUrls[index];
        const text = post.slides[index]?.title;
        onEditInStudio(imageUrl || '', text, index);
    };

    const changeSlide = (newIndex: number) => {
        setCurrentIndex(newIndex);
        setIsEditingPrompt(false); // Reset editing state on slide change
    };

    const goToPrevious = () => {
        const isFirstSlide = currentIndex === 0;
        const newIndex = isFirstSlide ? totalSlides - 1 : currentIndex - 1;
        changeSlide(newIndex);
    };

    const goToNext = () => {
        const isLastSlide = currentIndex === totalSlides - 1;
        const newIndex = isLastSlide ? 0 : currentIndex + 1;
        changeSlide(newIndex);
    };

    const handleCopy = () => {
        const hashtagsText = Array.isArray(post.hashtags) ? post.hashtags.join(' ') : post.hashtags;
        const textToCopy = `${post.legenda_final}\n\n${hashtagsText}`;
        navigator.clipboard.writeText(textToCopy).then(() => {
            alert('Legenda e hashtags copiadas para a área de transferência!');
        }, (err) => {
            console.error('Falha ao copiar texto: ', err);
        });
    };

    const handleDownloadAll = () => {
        downloadCarouselPackage(post, imageUrls, companyDescription);
    };

    const handlePostGuide = async () => {
        const hashtagsText = Array.isArray(post.hashtags) ? post.hashtags.join(' ') : post.hashtags;
        const fullText = `${post.legenda_final}\n\n${hashtagsText}`;

        try {
            await navigator.clipboard.writeText(fullText);
            showToast('✅ Legenda copiada!\n\n📱 Próximos passos:\n1. Abra o Instagram\n2. Crie novo carrossel com as ' + totalSlides + ' imagens\n3. Cole a legenda no final\n4. Publique!', 'success');
        } catch (err) {
            console.error('Erro ao copiar:', err);
            showToast('Erro ao copiar legenda', 'error');
        }
    };

    const currentImagePrompt = post.slides[currentIndex]?.image_prompt;

    const handleRegenerateClick = () => {
        setEditedPrompt(currentImagePrompt || '');
        setIsEditingPrompt(true);
    };

    const handleCancelEdit = () => {
        setIsEditingPrompt(false);
    };

    const handleConfirmRegenerate = () => {
        if (editedPrompt.trim()) {
            onRegenerateImage(editedPrompt, currentIndex);
            setIsEditingPrompt(false);
        }
    };

    const handleUploadClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            onReplaceImageWithUpload(e.target.files[0], currentIndex);
        }
        e.target.value = '';
    };

    const isCurrentSlideRegenerating = isRegenerating.status && isRegenerating.index === currentIndex;
    const isCurrentSlideReplacing = isReplacingImage.status && isReplacingImage.index === currentIndex;
    const isLoading = isRegenerating.status || isReplacingImage.status;
    const currentImageUrl = imageUrls[currentIndex];
    const currentImageError = imageErrors ? imageErrors[currentIndex] : null;

    return (
        <div className="bg-slate-900/50 rounded-lg overflow-hidden animate-fade-in border border-slate-700">
            {/* Header com Toggle de View */}
            <div className="p-3 bg-slate-800/50 border-b border-slate-700 flex justify-between items-center">
                <div className="flex items-center gap-2">
                    <IconCollection className="w-5 h-5 text-teal-400" />
                    <span className="text-sm font-bold text-slate-200">Estrutura do Carrossel ({totalSlides} slides)</span>
                </div>
                <div className="flex bg-slate-900 rounded-lg p-1 border border-slate-700">
                    <button
                        onClick={() => setViewMode('grid')}
                        className={`p-1.5 rounded-md transition-all ${viewMode === 'grid' ? 'bg-teal-600 text-white shadow-lg shadow-teal-500/20' : 'text-slate-400 hover:text-slate-200'}`}
                        title="Ver em Grade"
                        aria-label="Ver em Grade"
                    >
                        <IconSquares2x2 className="w-4 h-4" />
                    </button>
                    <button
                        onClick={() => setViewMode('slider')}
                        className={`p-1.5 rounded-md transition-all ${viewMode === 'slider' ? 'bg-teal-600 text-white shadow-lg shadow-teal-500/20' : 'text-slate-400 hover:text-slate-200'}`}
                        title="Ver Slider"
                        aria-label="Ver Slider"
                    >
                        <IconImage className="w-4 h-4" />
                    </button>
                </div>
            </div>

            {viewMode === 'slider' ? (
                <div className="relative group">
                    <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/png, image/jpeg, image/webp" className="hidden" />
                    {currentImageUrl ? (
                        <>
                            <img src={currentImageUrl} alt={`Generated carousel slide ${currentIndex + 1}`} className="w-full aspect-square object-cover bg-slate-700" />
                            {post.slides[currentIndex]?.title && !textRenderedInImage && !isEditedSlides?.[currentIndex] && (
                                <div className="absolute inset-0 flex items-center justify-center p-8 text-center z-10 pointer-events-none">
                                    <h2
                                        className="text-red-600 font-black text-5xl uppercase leading-none"
                                        style={{
                                            fontFamily: 'Inter, sans-serif',
                                            textShadow: '2px 2px 0px rgba(0,0,0,0.5), 0 0 15px rgba(255,255,255,0.3)',
                                            letterSpacing: '-2px',
                                            wordBreak: 'break-word',
                                        }}
                                    >
                                        {post.slides[currentIndex].title}
                                    </h2>
                                </div>
                            )}
                        </>
                    ) : (
                        <div className="w-full aspect-square bg-slate-800 flex flex-col items-center justify-center text-center p-6 space-y-4">
                            {!currentImageError && currentImagePrompt ? (
                                <>
                                    <div className="p-4 bg-green-500/20 rounded-full animate-pulse relative">
                                        <IconSparkles className="w-8 h-8 text-green-400" />
                                    </div>
                                    {/* Overlay de texto para modo gratuito/placeholder */}
                                    {post.slides[currentIndex]?.title && (
                                        <div className="absolute inset-0 flex items-center justify-center p-8 text-center z-10 pointer-events-none">
                                            <h2
                                                className="text-red-600/80 font-black text-5xl uppercase leading-none select-none"
                                                style={{
                                                    fontFamily: 'Inter, sans-serif',
                                                    textShadow: '2px 2px 0px rgba(115, 11, 218, 0.2)',
                                                    letterSpacing: '-2px',
                                                    wordBreak: 'break-word',
                                                }}
                                            >
                                                {post.slides[currentIndex].title}
                                            </h2>
                                        </div>
                                    )}
                                    <div>
                                        <h3 className="text-xl font-bold text-white">Modo Gratuito Ativo</h3>
                                        <p className="text-slate-400 text-sm mt-1 max-w-xs mx-auto">
                                            Imagem não gerada para economizar. Copie o prompt e use no LM Arena.
                                        </p>
                                    </div>
                                    <div className="flex flex-col gap-2 w-full max-w-xs">
                                        <button
                                            onClick={() => {
                                                navigator.clipboard.writeText(currentImagePrompt || '');
                                                alert('Prompt copiado!');
                                            }}
                                            className="w-full py-2 px-4 bg-slate-700 hover:bg-slate-600 text-white text-sm font-semibold rounded-lg flex items-center justify-center gap-2 transition-colors"
                                        >
                                            <IconCopy className="w-4 h-4" /> Copiar Prompt do Slide {currentIndex + 1}
                                        </button>
                                        <a
                                            href="https://lmarena.ai/pt/c/new?mode=direct&chat-modality=image"
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="w-full py-2 px-4 bg-gradient-to-r from-green-600 to-teal-600 hover:from-green-500 hover:to-teal-500 text-white text-sm font-bold rounded-lg flex items-center justify-center gap-2 transition-all shadow-lg hover:shadow-green-500/25"
                                        >
                                            Abrir LM Arena ↗
                                        </a>
                                    </div>
                                </>
                            ) : (
                                <>
                                    {/* Overlay de texto para erros no slider */}
                                    {post.slides[currentIndex]?.title && (
                                        <div className="absolute inset-0 flex items-center justify-center p-8 text-center z-10 pointer-events-none">
                                            <h2
                                                className="text-red-600/80 font-black text-5xl uppercase leading-none select-none"
                                                style={{
                                                    fontFamily: 'Inter, sans-serif',
                                                    textShadow: '2px 2px 0px rgba(0,0,0,0.2)',
                                                    letterSpacing: '-2px',
                                                    wordBreak: 'break-word',
                                                }}
                                            >
                                                {post.slides[currentIndex].title}
                                            </h2>
                                        </div>
                                    )}
                                    <IconImage className="w-12 h-12 text-slate-500 mb-2" />
                                    <p className="text-slate-400 font-semibold">Falha ao gerar a imagem</p>
                                    {currentImageError && <p className="text-xs text-red-400 mt-1 max-w-xs">{currentImageError}</p>}
                                    <p className="text-xs text-slate-500 mt-2">{currentImagePrompt ? "O prompt de imagem ainda está disponível abaixo." : "A imagem foi fornecida pelo usuário."}</p>
                                </>
                            )}
                        </div>
                    )}

                    <div className="absolute top-3 right-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        {currentImagePrompt && !isUserUploaded && !isEditingPrompt && (
                            <button
                                onClick={handleRegenerateClick}
                                disabled={isLoading}
                                className="flex items-center justify-center gap-2 text-xs bg-black/60 hover:bg-black/80 backdrop-blur-sm text-white font-semibold py-1.5 px-3 rounded-full transition-all disabled:opacity-70 disabled:cursor-wait"
                                aria-label="Editar prompt e gerar outra imagem"
                            >
                                {isCurrentSlideRegenerating ? (
                                    <IconArrowPath className="w-4 h-4 animate-spin" />
                                ) : (
                                    <>
                                        <IconPencil className="w-4 h-4" />
                                        <span>Editar & Gerar</span>
                                    </>
                                )}
                            </button>
                        )}
                        {!isEditingPrompt && (
                            <button
                                onClick={handleUploadClick}
                                disabled={isLoading}
                                className="flex items-center justify-center gap-2 text-xs bg-black/60 hover:bg-black/80 backdrop-blur-sm text-white font-semibold py-1.5 px-3 rounded-full transition-all disabled:opacity-70 disabled:cursor-wait"
                                aria-label="Substituir imagem com upload"
                            >
                                {isCurrentSlideReplacing ? <IconArrowPath className="w-4 h-4 animate-spin" /> : <IconArrowUpTray className="w-4 h-4" />}
                                {!isCurrentSlideReplacing && <span>Substituir</span>}
                            </button>
                        )}
                    </div>

                    <button onClick={goToPrevious} className="absolute top-1/2 left-2 -translate-y-1/2 bg-black/50 hover:bg-black/80 text-white rounded-full p-1.5 transition">
                        <IconChevronLeft className="w-5 h-5" />
                    </button>
                    <button onClick={goToNext} className="absolute top-1/2 right-2 -translate-y-1/2 bg-black/50 hover:bg-black/80 text-white rounded-full p-1.5 transition">
                        <IconChevronRight className="w-5 h-5" />
                    </button>
                    <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1.5">
                        {post.slides.map((_, slideIndex) => (
                            <div key={slideIndex} className={`w-2 h-2 rounded-full ${currentIndex === slideIndex ? 'bg-white' : 'bg-white/50'}`}></div>
                        ))}
                    </div>
                </div>
            ) : (
                <div className="p-4 bg-slate-900">
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                        {post.slides.map((slide, idx) => (
                            <div key={idx} className="relative group rounded-lg overflow-hidden border border-slate-700 bg-slate-800 flex flex-col shadow-lg animate-fade-in aspect-[4/5]">
                                {imageUrls[idx] ? (
                                    <>
                                        <img src={imageUrls[idx]} alt={`Slide ${idx + 1}`} className="w-full h-full object-cover" />
                                        {post.slides[idx]?.title && !textRenderedInImage && !isEditedSlides?.[idx] && (
                                            <div className="absolute inset-0 flex items-center justify-center p-4 text-center z-10 pointer-events-none">
                                                <h2
                                                    className="text-red-600 font-black text-3xl uppercase leading-none"
                                                    style={{
                                                        fontFamily: 'Inter, sans-serif',
                                                        textShadow: '2px 2px 0px rgba(0,0,0,0.5)',
                                                        letterSpacing: '-1px',
                                                        wordBreak: 'break-word',
                                                    }}
                                                >
                                                    {post.slides[idx].title}
                                                </h2>
                                            </div>
                                        )}
                                    </>
                                ) : (
                                    <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center relative">
                                        {post.slides[idx]?.title && (
                                            <div className="absolute inset-0 flex items-center justify-center p-4 text-center z-10 pointer-events-none">
                                                <h2
                                                    className="text-red-600/80 font-black text-3xl uppercase leading-none select-none"
                                                    style={{
                                                        fontFamily: 'Inter, sans-serif',
                                                        textShadow: '2px 2px 0px rgba(0,0,0,0.2)',
                                                        letterSpacing: '-1px',
                                                        wordBreak: 'break-word',
                                                    }}
                                                >
                                                    {post.slides[idx].title}
                                                </h2>
                                            </div>
                                        )}
                                        <IconImage className="w-8 h-8 text-slate-600 mb-2" />
                                        <span className="text-[10px] text-slate-500 uppercase tracking-tight">Slide {idx + 1}</span>
                                        {imageErrors && imageErrors[idx] && <span className="text-[8px] text-red-400 mt-1">Erro</span>}
                                    </div>
                                )}

                                {/* Overlay com botão de editar */}
                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                                    <button
                                        onClick={() => handleEditSingleSlide(idx)}
                                        className="p-2 bg-teal-600 rounded-full text-white shadow-xl hover:bg-teal-500 transition-colors"
                                        title="Editar este slide no Studio"
                                    >
                                        <IconPencil className="w-5 h-5" />
                                    </button>
                                    <button
                                        onClick={() => {
                                            setCurrentIndex(idx);
                                            setViewMode('slider');
                                        }}
                                        className="p-2 bg-slate-700 rounded-full text-white shadow-xl hover:bg-slate-600 transition-colors"
                                        title="Ver detalhes"
                                    >
                                        <IconImage className="w-5 h-5" />
                                    </button>
                                </div>

                                {/* Bagde do número do slide */}
                                <div className="absolute top-2 left-2 bg-black/60 backdrop-blur-md text-white text-[10px] font-bold px-2 py-0.5 rounded-full border border-white/20">
                                    {idx + 1}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            <div className="p-4">
                {/* Legenda formatada com melhor layout */}
                <div className="mb-4 p-3 bg-slate-800/30 rounded-lg border border-slate-700">
                    <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2">📝 Legenda</p>
                    <p className="whitespace-pre-wrap text-slate-200 leading-relaxed text-sm">{post.legenda_final}</p>
                </div>
                {/* Hashtags em estilo melhorado */}
                <div className="p-3 bg-gradient-to-r from-teal-900/20 to-slate-900/20 rounded-lg border border-teal-700/30 mb-4">
                    <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2">🏷️ Hashtags</p>
                    <p className="text-teal-300 text-sm break-words font-mono">{Array.isArray(post.hashtags) ? post.hashtags.join(' ') : post.hashtags}</p>
                </div>

                <div className="flex justify-between items-center mb-4">
                    <p className="text-slate-400 text-xs break-words">{`Slide ${currentIndex + 1} / ${totalSlides}`}</p>
                </div>
                {/* Badge de texto que será usado no editor (slide atual) */}
                {post.slides[currentIndex]?.title && (
                    <div className="mb-4 flex items-start gap-2 p-2 bg-slate-800 border border-slate-600 rounded-lg">
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider whitespace-nowrap mt-0.5">📝 Texto:</span>
                        <span className="text-sm font-semibold text-white leading-snug">{post.slides[currentIndex].title}</span>
                    </div>
                )}

                {isEditingPrompt ? (
                    <div className="mt-4 p-3 bg-slate-800 rounded-lg border border-blue-500/50 animate-fade-in">
                        <label className="block mb-2">
                            <span className="text-sm font-semibold text-slate-400">Editar Prompt Visual (Slide {currentIndex + 1})</span>
                            <textarea
                                value={editedPrompt}
                                onChange={(e) => setEditedPrompt(e.target.value)}
                                className="w-full mt-2 bg-slate-900/70 border border-slate-700 rounded-lg shadow-sm focus:ring-1 focus:ring-blue-500 focus:border-blue-500 text-white p-2 text-xs font-mono"
                                rows={4}
                            />
                        </label>
                        <div className="flex gap-2 mt-2">
                            <button
                                onClick={handleConfirmRegenerate}
                                disabled={isLoading || !editedPrompt.trim()}
                                className="flex-1 flex items-center justify-center gap-2 text-xs bg-[#3A7CA5] hover:bg-[#2f6184] text-white font-semibold py-1.5 px-3 rounded-md transition-all duration-300 disabled:opacity-70"
                            >
                                {isCurrentSlideRegenerating ? <IconArrowPath className="w-4 h-4 animate-spin" /> : <IconSparkles className="w-4 h-4" />}
                                Gerar
                            </button>
                            <button
                                onClick={handleCancelEdit}
                                disabled={isLoading}
                                className="flex-1 bg-slate-700 hover:bg-slate-600 text-slate-300 font-semibold py-1.5 px-3 rounded-md transition-colors text-xs"
                            >
                                Cancelar
                            </button>
                        </div>
                    </div>
                ) : (
                    <>
                        {currentImagePrompt && <PromptDisplay prompt={currentImagePrompt} />}
                        {/* Botão para copiar todos os prompts do carrossel */}
                        <button
                            onClick={() => {
                                const allPrompts = post.slides
                                    .map((slide, idx) => `Slide ${idx + 1}:\n${slide.image_prompt || '(sem prompt)'}`)
                                    .join('\n\n---\n\n');
                                navigator.clipboard.writeText(allPrompts).then(() => {
                                    alert('Todos os prompts copiados para a área de transferência!');
                                });
                            }}
                            className="mt-2 w-full flex items-center justify-center gap-2 text-xs bg-teal-600 hover:bg-teal-700 text-white font-semibold py-2 px-3 rounded-md transition-colors"
                        >
                            <IconCopy className="w-4 h-4" />
                            Copiar Todos os Prompts ({totalSlides} slides)
                        </button>
                    </>
                )}
            </div>
            <div className="p-4 bg-slate-900/50 border-t border-slate-700">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <button onClick={handleCopy} className="bg-slate-700 hover:bg-slate-600 text-white font-semibold py-2 px-3 rounded-lg transition-colors duration-300 flex items-center justify-center gap-1 text-sm">
                        <IconCopy className="w-4 h-4" />
                        <span className="hidden sm:inline">Copiar texto</span>
                        <span className="sm:hidden">Copiar</span>
                    </button>
                    <button
                        onClick={handlePostGuide}
                        disabled={imageUrls.filter(url => !!url).length === 0}
                        className="bg-gradient-to-r from-orange-500 to-pink-500 hover:from-orange-600 hover:to-pink-600 text-white font-semibold py-2 px-3 rounded-lg transition-colors duration-300 flex items-center justify-center gap-1 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <IconArrowUpTray className="w-4 h-4" />
                        <span>Postar</span>
                    </button>
                    <button
                        onClick={onEditCarouselInStudio ? handleEditCarousel : () => handleEditSingleSlide(currentIndex)}
                        disabled={isRegenerating.status}
                        className="bg-[#3A7CA5] hover:bg-[#2f6184] text-white font-semibold py-2 px-3 rounded-lg transition-colors duration-300 flex items-center justify-center gap-1 text-sm disabled:opacity-50"
                        title={onEditCarouselInStudio ? "Editar todas as imagens do carrossel" : "Editar slide atual"}
                    >
                        <IconPencil className="w-4 h-4" />
                        <span className="hidden sm:inline">Editar Tudo</span>
                        <span className="sm:hidden">Edit Todos</span>
                    </button>
                    <button
                        onClick={handleDownloadAll}
                        disabled={imageUrls.filter(url => !!url).length === 0}
                        className="bg-[#F37A1D] hover:bg-[#d96815] text-white font-semibold py-2 px-3 rounded-lg transition-colors duration-300 flex items-center justify-center gap-1 text-sm disabled:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <IconDownload className="w-4 h-4" />
                        <span className="hidden sm:inline">Baixar Zip</span>
                        <span className="sm:hidden">Baixar</span>
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CarouselPreview;