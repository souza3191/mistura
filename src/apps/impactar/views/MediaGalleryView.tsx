
import React, { useMemo, useState, useEffect } from 'react';
import { HistoryItem, ContentType } from '../types';
import { IconDownload, IconPencil, IconSparkles, IconWand, IconXMark, IconChevronLeft, IconChevronRight, IconCopy } from '../components/Icon';

interface MediaGalleryViewProps {
    history: HistoryItem[];
    onSetImageToEdit: (imageUrl: string) => void;
    onStartPhotoshootFromGalleryImage: (imageUrl: string, prompt: string | undefined) => void;
    companyName: string;
}

interface ImageItem {
    id: string;
    imageUrl: string;
    title: string;
    prompt?: string;
    timestamp: number;
    cost?: number;
}

const MediaGalleryView: React.FC<MediaGalleryViewProps> = ({ history, onSetImageToEdit, onStartPhotoshootFromGalleryImage }) => {
    const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
    const [copySuccess, setCopySuccess] = useState(false);

    const handleCopyPrompt = (prompt: string | undefined) => {
        if (!prompt) return;
        navigator.clipboard.writeText(prompt).then(() => {
            setCopySuccess(true);
            setTimeout(() => setCopySuccess(false), 2000);
        });
    };

    const allImages = useMemo(() => {
        const images: ImageItem[] = [];
        history.forEach(item => {
            const content = item.result.content;
            if (!content) return;

            switch (content.type) {
                case ContentType.Instagram:
                    if (content.imageUrl) {
                        images.push({
                            id: `${item.id}-0`,
                            imageUrl: content.imageUrl,
                            title: content.content.legenda?.substring(0, 50) + '...' || 'Post do Instagram',
                            prompt: content.content.image_prompt || item.request.imageStylePrompt,
                            timestamp: item.timestamp,
                            cost: item.result.estimatedCost
                        });
                    }
                    break;
                case ContentType.Carousel:
                    content.imageUrls.forEach((url, index) => {
                        if (url) {
                            const slide = content.content.slides[index];
                            images.push({
                                id: `${item.id}-${index}`,
                                imageUrl: url,
                                title: slide?.title || `Slide de Carrossel ${index + 1}`,
                                prompt: slide?.image_prompt || item.request.imageStylePrompt,
                                timestamp: item.timestamp,
                                cost: item.result.estimatedCost
                            });
                        }
                    });
                    break;
                case ContentType.Blog:
                    if (content.bannerImageUrl) {
                        images.push({
                            id: `${item.id}-banner`,
                            imageUrl: content.bannerImageUrl,
                            title: `${content.content.title} (Banner)`,
                            prompt: item.request.imageStylePrompt,
                            timestamp: item.timestamp,
                            cost: item.result.estimatedCost
                        });
                    }
                    content.bodyImageUrls.forEach((url, index) => {
                        if (url) {
                            images.push({
                                id: `${item.id}-body-${index}`,
                                imageUrl: url,
                                title: `${content.content.title} (Imagem ${index + 1})`,
                                prompt: item.request.imageStylePrompt,
                                timestamp: item.timestamp,
                                cost: item.result.estimatedCost
                            });
                        }
                    });
                    break;
                case ContentType.VisualAsset:
                    if (content.imageUrl) {
                        images.push({
                            id: `${item.id}-asset`,
                            imageUrl: content.imageUrl,
                            title: content.options.texts.title || 'Arte Visual',
                            prompt: content.prompt,
                            timestamp: item.timestamp,
                            cost: item.result.estimatedCost
                        });
                    }
                    break;
            }
        });
        return images.sort((a, b) => b.timestamp - a.timestamp);
    }, [history]);

    const handleDownload = (imageUrl: string, title: string) => {
        const link = document.createElement('a');
        link.href = imageUrl;
        link.download = `${title.toLowerCase().replace(/\s+/g, '-')}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    const openLightbox = (index: number) => {
        setLightboxIndex(index);
    };

    const closeLightbox = () => {
        setLightboxIndex(null);
    };

    const nextImage = (e?: React.MouseEvent) => {
        e?.stopPropagation();
        if (lightboxIndex !== null) {
            setLightboxIndex((prev) => (prev !== null ? (prev + 1) % allImages.length : null));
        }
    };

    const prevImage = (e?: React.MouseEvent) => {
        e?.stopPropagation();
        if (lightboxIndex !== null) {
            setLightboxIndex((prev) => (prev !== null ? (prev - 1 + allImages.length) % allImages.length : null));
        }
    };

    // Keyboard navigation
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (lightboxIndex === null) return;
            if (e.key === 'ArrowRight') nextImage();
            if (e.key === 'ArrowLeft') prevImage();
            if (e.key === 'Escape') closeLightbox();
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [lightboxIndex]);


    return (
        <div className="max-w-7xl mx-auto">
            <header className="text-center mb-8">
                <h1 className="text-4xl font-bold text-slate-100 mb-2">Minhas Criações</h1>
                <p className="text-slate-400 text-lg">Visualize, baixe e edite todas as imagens que você já criou.</p>
            </header>

            {allImages.length === 0 ? (
                <div className="text-center text-slate-500 p-10 border-2 border-dashed border-slate-700 rounded-xl">
                    <IconSparkles className="w-16 h-16 text-slate-700 mx-auto mb-4" />
                    <p className="text-lg font-semibold">Nenhuma imagem encontrada.</p>
                    <p className="text-sm">As imagens de seus posts, carrosséis e artigos aparecerão aqui.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                    {allImages.map((image, index) => (
                        <div key={image.id} className="bg-[#162233] rounded-lg overflow-hidden border border-slate-700 flex flex-col group cursor-pointer" onClick={() => openLightbox(index)}>
                            <div className="relative aspect-square bg-slate-800">
                                <img src={image.imageUrl} alt={image.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                                <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                    <p className="text-white font-semibold bg-black/50 px-3 py-1 rounded-full text-sm">Ver em Tela Cheia</p>
                                </div>
                            </div>
                            <div className="p-3 flex-grow flex flex-col">
                                <div className="flex justify-between items-start">
                                    <p className="text-sm font-semibold text-slate-200 flex-grow truncate mr-2" title={image.title}>{image.title}</p>
                                    {image.cost !== undefined && (
                                        <span className="text-[10px] font-mono text-green-400 bg-green-900/20 px-1.5 py-0.5 rounded border border-green-900/30 whitespace-nowrap">
                                            R$ {(image.cost * 6.0).toFixed(2)}
                                        </span>
                                    )}
                                </div>
                                <p className="text-xs text-slate-500 mt-1">{new Date(image.timestamp).toLocaleDateString('pt-BR')}</p>
                                {image.prompt && (
                                    <p className="text-[10px] text-slate-600 mt-1 truncate" title={image.prompt}>
                                        💡 {image.prompt.substring(0, 60)}...
                                    </p>
                                )}
                            </div>
                            <div className="p-2 bg-slate-900/50 border-t border-slate-700 grid grid-cols-4 gap-1">
                                <button
                                    onClick={(e) => { e.stopPropagation(); handleDownload(image.imageUrl, image.title); }}
                                    className="flex items-center justify-center gap-1.5 text-xs bg-slate-700 hover:bg-slate-600 text-slate-200 font-semibold py-1.5 px-2 rounded-md transition-colors"
                                    title="Baixar Imagem"
                                >
                                    <IconDownload className="w-4 h-4" />
                                </button>
                                <button
                                    onClick={(e) => { e.stopPropagation(); onSetImageToEdit(image.imageUrl); }}
                                    className="flex items-center justify-center gap-1.5 text-xs bg-slate-700 hover:bg-slate-600 text-slate-200 font-semibold py-1.5 px-2 rounded-md transition-colors"
                                    title="Editar no Estúdio"
                                >
                                    <IconPencil className="w-4 h-4" />
                                </button>
                                <button
                                    onClick={(e) => { e.stopPropagation(); onStartPhotoshootFromGalleryImage(image.imageUrl, image.prompt); }}
                                    className="flex items-center justify-center gap-1.5 text-xs bg-slate-700 hover:bg-slate-600 text-slate-200 font-semibold py-1.5 px-2 rounded-md transition-colors"
                                    title="Variar (Retrato)"
                                >
                                    <IconWand className="w-4 h-4" />
                                </button>
                                {image.prompt && (
                                    <button
                                        onClick={(e) => { e.stopPropagation(); handleCopyPrompt(image.prompt); }}
                                        className="flex items-center justify-center gap-1.5 text-xs bg-teal-700 hover:bg-teal-600 text-white font-semibold py-1.5 px-2 rounded-md transition-colors"
                                        title="Copiar Prompt"
                                    >
                                        <IconCopy className="w-4 h-4" />
                                    </button>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* LIGHTBOX */}
            {lightboxIndex !== null && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md animate-fade-in-fast" onClick={closeLightbox}>
                    <button
                        className="absolute top-4 right-4 p-2 bg-white/10 hover:bg-white/20 rounded-full text-white transition-colors z-50"
                        onClick={(e) => { e.stopPropagation(); closeLightbox(); }}
                    >
                        <IconXMark className="w-6 h-6" />
                    </button>

                    <button
                        className="absolute left-4 top-1/2 -translate-y-1/2 p-3 bg-white/10 hover:bg-white/20 rounded-full text-white transition-colors z-50"
                        onClick={prevImage}
                    >
                        <IconChevronLeft className="w-8 h-8" />
                    </button>

                    <div className="relative max-w-[90vw] max-h-[90vh] flex flex-col items-center" onClick={(e) => e.stopPropagation()}>
                        <img
                            src={allImages[lightboxIndex].imageUrl}
                            alt={allImages[lightboxIndex].title}
                            className="max-w-full max-h-[80vh] object-contain rounded-lg shadow-2xl"
                        />

                        {/* Info e ações */}
                        <div className="mt-4 bg-slate-900/80 backdrop-blur-sm border border-white/10 rounded-xl p-4 w-full max-w-4xl">
                            <div className="flex items-center gap-4 mb-3">
                                <div className="flex-grow">
                                    <p className="text-white font-semibold text-sm">{allImages[lightboxIndex].title}</p>
                                    <p className="text-slate-400 text-xs">{new Date(allImages[lightboxIndex].timestamp).toLocaleDateString('pt-BR')} - {lightboxIndex + 1}/{allImages.length}</p>
                                </div>
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => handleDownload(allImages[lightboxIndex].imageUrl, allImages[lightboxIndex].title)}
                                        className="flex items-center gap-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg text-white text-sm font-semibold transition-colors"
                                    >
                                        <IconDownload className="w-4 h-4" /> Baixar
                                    </button>
                                    <button
                                        onClick={() => { closeLightbox(); onSetImageToEdit(allImages[lightboxIndex].imageUrl); }}
                                        className="flex items-center gap-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg text-white text-sm font-semibold transition-colors"
                                    >
                                        <IconPencil className="w-4 h-4" /> Editar
                                    </button>
                                    <button
                                        onClick={() => { closeLightbox(); onStartPhotoshootFromGalleryImage(allImages[lightboxIndex].imageUrl, allImages[lightboxIndex].prompt); }}
                                        className="flex items-center gap-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg text-white text-sm font-semibold transition-colors"
                                    >
                                        <IconWand className="w-4 h-4" /> Variar
                                    </button>
                                </div>
                            </div>

                            {/* Prompt Display */}
                            {allImages[lightboxIndex].prompt && (
                                <div className="border-t border-white/10 pt-3">
                                    <div className="flex items-start gap-2">
                                        <div className="flex-grow bg-slate-800/50 rounded-lg p-3">
                                            <p className="text-xs text-slate-400 font-semibold mb-1">💡 Prompt da Imagem:</p>
                                            <p className="text-xs text-slate-300 font-mono leading-relaxed">
                                                {allImages[lightboxIndex].prompt}
                                            </p>
                                        </div>
                                        <button
                                            onClick={() => handleCopyPrompt(allImages[lightboxIndex].prompt)}
                                            className="flex items-center gap-2 px-3 py-2 bg-teal-600 hover:bg-teal-700 rounded-lg text-white text-xs font-semibold transition-colors whitespace-nowrap"
                                            title="Copiar Prompt"
                                        >
                                            <IconCopy className="w-4 h-4" />
                                            {copySuccess ? '✓ Copiado!' : 'Copiar'}
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    <button
                        className="absolute right-4 top-1/2 -translate-y-1/2 p-3 bg-white/10 hover:bg-white/20 rounded-full text-white transition-colors z-50"
                        onClick={nextImage}
                    >
                        <IconChevronRight className="w-8 h-8" />
                    </button>
                </div>
            )}
        </div>
    );
};

export default MediaGalleryView;
