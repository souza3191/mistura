import React, { useState, useEffect, useCallback } from 'react';
import { CreationItem, ContentType, GeneratedInstagramContent, GeneratedCarouselContent, GeneratedBlogPostContent, GeneratedVisualAsset, GeneratedReelContent, GeneratedViralVideo, Company } from '../types';
import { IconTrash, IconArchiveBox, IconImage, IconCollection, IconNewspaper, IconFilm, IconSwatch, IconPencilSquare, IconArrowPath } from '../components/Icon';
import { getCreations, deleteCreation } from '../services/databaseService';
import LoadingSpinner from '../components/LoadingSpinner';

interface GalleryViewProps {
    activeCompany: Company | null;
    onLoad: (creationId: string) => void;
}

const formatBytes = (bytes: number, decimals = 2) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
};

const getCreationInfo = (item: CreationItem) => {
    const content = item.content.content;
    let title = "Conteúdo sem título";
    let previewUrl: string | null = null;
    let Icon = IconArchiveBox;

    if (!content) {
        return { title, previewUrl, Icon };
    }

    switch (content.type) {
        case ContentType.Instagram:
            const ig = content as GeneratedInstagramContent;
            title = ig.content.headline?.text || ig.content.legenda.substring(0, 50) + '...';
            previewUrl = ig.imageUrl;
            Icon = IconImage;
            break;
        case ContentType.Carousel:
            const carousel = content as GeneratedCarouselContent;
            title = carousel.content.slides[0]?.title || carousel.content.legenda_final.substring(0, 50) + '...';
            previewUrl = carousel.imageUrls[0];
            Icon = IconCollection;
            break;
        case ContentType.Blog:
            const blog = content as GeneratedBlogPostContent;
            title = blog.content.title;
            previewUrl = blog.bannerImageUrl;
            Icon = IconNewspaper;
            break;
        case ContentType.VisualAsset:
            const visual = content as GeneratedVisualAsset;
            title = visual.options.texts.title;
            previewUrl = visual.imageUrl;
            Icon = IconSwatch;
            break;
        case ContentType.Reel:
            title = (content as GeneratedReelContent).script.title;
            Icon = IconFilm;
            break;
        case ContentType.ViralVideo:
            title = (content as GeneratedViralVideo).content.concept;
            Icon = IconFilm;
            break;
    }
    return { title, previewUrl, Icon };
};

const CreationCard: React.FC<{ item: CreationItem; onDelete: (id: string) => void; onLoad: (id: string) => void; }> = ({ item, onDelete, onLoad }) => {
    const { title, previewUrl, Icon } = getCreationInfo(item);
    const creationDate = new Date(item.created_at).toLocaleDateString('pt-BR');

    return (
        <div className="bg-black/20 rounded-lg overflow-hidden border border-white/10 flex flex-col group">
            <div className="relative aspect-square w-full bg-slate-800">
                {previewUrl ? (
                    <img src={previewUrl} alt={title} className="w-full h-full object-cover" />
                ) : (
                    <div className="w-full h-full flex items-center justify-center">
                        <Icon className="w-16 h-16 text-slate-600" />
                    </div>
                )}
                <div className="absolute inset-0 bg-black/70 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col items-center justify-center gap-3 p-4 text-center">
                    <button 
                        onClick={() => onLoad(item.id)}
                        className="w-full bg-teal-600 hover:bg-teal-700 text-white font-semibold py-2 px-3 rounded-lg transition-colors text-sm flex items-center justify-center gap-2"
                        aria-label="Abrir e Editar"
                    >
                       <IconPencilSquare className="w-4 h-4" />
                        Abrir & Editar
                    </button>
                    <button 
                        onClick={() => onDelete(item.id)}
                        className="w-full bg-red-800/70 hover:bg-red-700 text-white font-semibold py-2 px-3 rounded-lg transition-colors text-sm flex items-center justify-center gap-2"
                        aria-label="Excluir"
                    >
                        <IconTrash className="w-4 h-4" />
                        Excluir
                    </button>
                </div>
            </div>
            <div className="p-3 flex-grow flex flex-col justify-between">
                <div>
                    <h3 className="font-semibold text-slate-200 text-sm truncate" title={title}>{title}</h3>
                </div>
                <div className="flex justify-between items-center mt-2">
                    <p className="text-xs text-slate-400">{creationDate}</p>
                    <p className="text-xs font-mono bg-slate-700/50 text-slate-300 px-1.5 py-0.5 rounded-md">{formatBytes(item.size_bytes)}</p>
                </div>
            </div>
        </div>
    );
};

const GalleryView: React.FC<GalleryViewProps> = ({ activeCompany, onLoad }) => {
    const [creations, setCreations] = useState<CreationItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const storageLimit = 200 * 1024 * 1024; // 200MB

    const loadCreations = useCallback(() => {
        if (activeCompany) {
            setIsLoading(true);
            getCreations(activeCompany.id)
                .then(setCreations)
                .catch(err => setError("Falha ao carregar a galeria."))
                .finally(() => setIsLoading(false));
        }
    }, [activeCompany]);
    
    useEffect(() => {
        loadCreations();
    }, [loadCreations]);
    
    const handleDelete = async (creationId: string) => {
        await deleteCreation(creationId);
        setCreations(prev => prev.filter(c => c.id !== creationId));
    };

    const totalStorage = creations.reduce((sum, item) => sum + item.size_bytes, 0);
    const usedPercentage = Math.min((totalStorage / storageLimit) * 100, 100);

    return (
        <div className="max-w-7xl mx-auto space-y-8">
            <header>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-teal-400 to-cyan-500 text-transparent bg-clip-text mb-2">Galeria de Criações</h1>
                <p className="text-slate-400 text-lg">Aqui ficam salvos todos os seus conteúdos gerados. O armazenamento é limitado a 200MB.</p>
            </header>

            <div className="bg-white/5 backdrop-blur-xl p-6 rounded-2xl shadow-2xl border border-white/10">
                <h2 className="text-xl font-bold text-teal-300 mb-2">Uso do Armazenamento</h2>
                <div className="flex items-center gap-4">
                    <div className="w-full bg-slate-700 rounded-full h-2.5 overflow-hidden">
                        <div 
                            className="bg-gradient-to-r from-teal-500 to-cyan-500 h-2.5 rounded-full transition-all duration-500"
                            style={{ width: `${usedPercentage}%` }}
                        ></div>
                    </div>
                    <div className="text-sm font-semibold text-slate-300 whitespace-nowrap">
                        {formatBytes(totalStorage)} / {formatBytes(storageLimit)}
                    </div>
                </div>
                <p className="text-xs text-slate-500 mt-2">Quando o limite for atingido, a criação mais antiga será removida automaticamente para dar espaço a uma nova.</p>
            </div>

            {isLoading ? (
                <LoadingSpinner message="Carregando galeria..." progress={100} />
            ) : error ? (
                <div className="text-center p-8 bg-red-900/20 text-red-300 rounded-lg border border-red-500">{error}</div>
            ) : creations.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                    {creations.map(item => (
                        <CreationCard key={item.id} item={item} onDelete={handleDelete} onLoad={onLoad} />
                    ))}
                </div>
            ) : (
                <div className="text-center text-slate-400 p-10 border-2 border-dashed border-white/10 rounded-xl h-full flex flex-col justify-center items-center">
                    <IconArchiveBox className="w-16 h-16 text-slate-600 mb-4" />
                    <p className="text-lg font-semibold">Sua galeria está vazia.</p>
                    <p className="text-sm">Os conteúdos que você gerar aparecerão aqui.</p>
                </div>
            )}
        </div>
    );
};

export default GalleryView;