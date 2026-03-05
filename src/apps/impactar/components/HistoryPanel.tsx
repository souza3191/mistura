import React from 'react';
import { HistoryItem, ContentType } from '../types';
import { IconXMark, IconImage, IconCollection, IconNewspaper, IconFilm, IconSparkles, IconTrash, IconSwatch } from './Icon';

interface HistoryPanelProps {
    isOpen: boolean;
    onClose: () => void;
    history: HistoryItem[];
    onLoad: (id: string) => void;
    onDelete: (id: string) => void;
}

const getContentTypeInfo = (contentType: ContentType) => {
    switch (contentType) {
        case ContentType.Instagram:
            return { label: 'Post Único', Icon: IconImage, color: 'text-pink-400' };
        case ContentType.Carousel:
            return { label: 'Carrossel', Icon: IconCollection, color: 'text-teal-400' };
        case ContentType.Blog:
            return { label: 'Artigo', Icon: IconNewspaper, color: 'text-blue-400' };
        case ContentType.Reel:
            return { label: 'Roteiro (Reels)', Icon: IconFilm, color: 'text-red-400' };
        case ContentType.VisualAsset:
            return { label: 'Arte Visual', Icon: IconSwatch, color: 'text-teal-400' };
        default:
            return { label: 'Conteúdo', Icon: IconSparkles, color: 'text-gray-400' };
    }
};


const HistoryPanel: React.FC<HistoryPanelProps> = ({ isOpen, onClose, history, onLoad, onDelete }) => {
    if (!isOpen) return null;

    const formatDate = (timestamp: number) => {
        return new Date(timestamp).toLocaleDateString('pt-BR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    const getHistoryItemTitle = (item: HistoryItem) => {
        if (item.request.topic) return item.request.topic;
        const content = item.result.content;
        if (!content) return "Conteúdo sem título";

        switch (content.type) {
            case ContentType.Instagram:
                return content.content.headline?.text || content.content.legenda.substring(0, 40) + '...';
            case ContentType.Carousel:
                return content.content.slides[0]?.title || content.content.legenda_final.substring(0, 40) + '...';
            case ContentType.Blog:
                return content.content.title;
            case ContentType.Reel:
                return content.content.title;
            case ContentType.VisualAsset:
                return content.options.texts.title || 'Arte Visual Sem Título';
            default:
                return "Conteúdo Gerado";
        }
    }

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40" onClick={onClose}>
            <div
                className={`fixed top-0 right-0 h-full w-full max-w-md bg-slate-800/90 backdrop-blur-lg border-l border-white/10 shadow-2xl transform transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}
                onClick={(e) => e.stopPropagation()}
            >
                <div className="p-6 flex flex-col h-full">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-2xl font-bold text-slate-100">Histórico de Conteúdo</h3>
                        <button onClick={onClose} className="p-2 rounded-full hover:bg-white/10">
                            <IconXMark className="w-6 h-6 text-slate-400" />
                        </button>
                    </div>

                    <div className="flex-grow overflow-y-auto pr-2">
                        {history.length > 0 ? (
                            <ul className="space-y-3">
                                {history.map(item => {
                                    const { Icon, color } = getContentTypeInfo(item.request.contentType);
                                    const title = getHistoryItemTitle(item);
                                    return (
                                        <li key={item.id} className="bg-black/20 p-4 rounded-lg border border-white/10">
                                            <div className="flex items-start gap-3">
                                                <Icon className={`w-6 h-6 mt-1 flex-shrink-0 ${color}`} />
                                                <div className="flex-grow">
                                                    <p className="font-semibold text-slate-200 break-words">{title}</p>
                                                    <p className="text-xs text-slate-400">{formatDate(item.timestamp)}</p>
                                                </div>
                                            </div>
                                            <div className="flex gap-2 mt-3">
                                                <button
                                                    onClick={() => onLoad(item.id)}
                                                    className="flex-1 text-xs bg-white/10 hover:bg-white/20 text-slate-200 font-semibold py-1.5 px-3 rounded-md transition-colors"
                                                >
                                                    Carregar
                                                </button>
                                                <button
                                                    onClick={() => onDelete(item.id)}
                                                    className="flex-shrink-0 p-2 rounded-md bg-[#8B1E3F]/30 hover:bg-[#8B1E3F]/60 text-red-400 transition-colors"
                                                    aria-label="Excluir item do histórico"
                                                >
                                                    <IconTrash className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </li>
                                    );
                                })}
                            </ul>
                        ) : (
                            <div className="text-center text-slate-500 py-10">
                                <p>Nenhum conteúdo gerado ainda.</p>
                                <p className="text-sm">Seu histórico aparecerá aqui.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default HistoryPanel;