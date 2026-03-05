import React, { useState } from 'react';
import { PortraitGeneratedItem } from '../types/portraitTypes';

interface ResultsStepProps {
    generatedPortraits: PortraitGeneratedItem[];
    onBack: () => void;
    onNewGeneration: () => void;
    onSave: (portrait: PortraitGeneratedItem) => void;
}

export const ResultsStep: React.FC<ResultsStepProps> = ({
    generatedPortraits,
    onBack,
    onNewGeneration,
    onSave
}) => {
    const [selectedPortrait, setSelectedPortrait] = useState<PortraitGeneratedItem | null>(
        generatedPortraits.length > 0 ? generatedPortraits[0] : null
    );
    const [isSaving, setIsSaving] = useState<{ [key: string]: boolean }>({});

    const handleSave = async (portrait: PortraitGeneratedItem) => {
        setIsSaving(prev => ({ ...prev, [portrait.id]: true }));
        try {
            await onSave(portrait);
            // Aqui poderíamos mostrar uma notificação de sucesso
        } catch (error) {
            console.error('Erro ao salvar retrato:', error);
            // Aqui poderíamos mostrar uma notificação de erro
        } finally {
            setIsSaving(prev => ({ ...prev, [portrait.id]: false }));
        }
    };

    const handleDownload = (portrait: PortraitGeneratedItem) => {
        const link = document.createElement('a');
        link.href = portrait.image;
        link.download = `retrato-${portrait.id}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="space-y-6">
            <div className="text-center">
                <h2 className="text-2xl font-bold text-gray-900">Seus Retratos</h2>
                <p className="mt-2 text-gray-600">
                    {generatedPortraits.length > 0
                        ? `${generatedPortraits.length} retrato${generatedPortraits.length > 1 ? 's' : ''} gerado${generatedPortraits.length > 1 ? 's' : ''}`
                        : 'Nenhum retrato gerado ainda'
                    }
                </p>
            </div>

            {generatedPortraits.length > 0 ? (
                <>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <h3 className="text-lg font-medium text-gray-900 mb-3">Miniaturas</h3>
                            <div className="grid grid-cols-2 gap-3">
                                {generatedPortraits.map((portrait) => (
                                    <div
                                        key={portrait.id}
                                        className={`relative rounded-lg overflow-hidden cursor-pointer border-2 ${selectedPortrait?.id === portrait.id
                                                ? 'border-blue-500'
                                                : 'border-gray-200 hover:border-gray-300'
                                            }`}
                                        onClick={() => setSelectedPortrait(portrait)}
                                    >
                                        <img
                                            src={portrait.image}
                                            alt="Retrato gerado"
                                            className="w-full h-32 object-cover"
                                        />
                                        <div className="absolute inset-0 bg-black bg-opacity-0 hover:bg-opacity-20 transition-all flex items-center justify-center">
                                            <span className="text-white text-sm opacity-0 hover:opacity-100 transition-opacity">
                                                Visualizar
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div>
                            <h3 className="text-lg font-medium text-gray-900 mb-3">Visualização</h3>
                            {selectedPortrait && (
                                <div className="bg-gray-50 rounded-lg p-4">
                                    <div className="aspect-square bg-white border border-gray-200 rounded-lg overflow-hidden">
                                        <img
                                            src={selectedPortrait.image}
                                            alt="Retrato selecionado"
                                            className="w-full h-full object-contain"
                                        />
                                    </div>

                                    <div className="mt-4 space-y-3">
                                        <div>
                                            <p className="text-sm font-medium text-gray-500">Prompt</p>
                                            <p className="text-sm text-gray-700">{selectedPortrait.prompt}</p>
                                        </div>

                                        {selectedPortrait.model && (
                                            <div>
                                                <p className="text-sm font-medium text-gray-500">Modelo</p>
                                                <p className="text-sm text-gray-700">{selectedPortrait.model}</p>
                                            </div>
                                        )}
                                    </div>

                                    <div className="mt-4 flex space-x-3">
                                        <button
                                            onClick={() => handleSave(selectedPortrait)}
                                            disabled={isSaving[selectedPortrait.id]}
                                            className="flex-1 px-3 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
                                        >
                                            {isSaving[selectedPortrait.id] ? 'Salvando...' : 'Salvar'}
                                        </button>
                                        <button
                                            onClick={() => handleDownload(selectedPortrait)}
                                            className="flex-1 px-3 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                                        >
                                            Baixar
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </>
            ) : (
                <div className="bg-white rounded-lg p-12 text-center">
                    <div className="flex justify-center">
                        <svg
                            className="h-12 w-12 text-gray-400"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            aria-hidden="true"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                            />
                        </svg>
                    </div>
                    <h3 className="mt-2 text-sm font-medium text-gray-900">Nenhum retrato gerado</h3>
                    <p className="mt-1 text-sm text-gray-500">
                        Comece o processo de geração para criar seus retratos.
                    </p>
                </div>
            )}

            <div className="flex justify-between">
                <button
                    onClick={onBack}
                    className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                    Voltar
                </button>
                <button
                    onClick={onNewGeneration}
                    className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                    Gerar Novos Retratos
                </button>
            </div>
        </div>
    );
};