import React, { useState } from 'react';
import { PortraitPreset, PortraitReferenceImage } from '../types/portraitTypes';

interface GenerationStepProps {
    selectedPreset: PortraitPreset;
    referenceImage: PortraitReferenceImage | null;
    prompt: string;
    aspectRatio: string;
    onBack: () => void;
    onGenerate: (count: number) => void;
    isGenerating: boolean;
}

export const GenerationStep: React.FC<GenerationStepProps> = ({
    selectedPreset,
    referenceImage,
    prompt,
    aspectRatio,
    onBack,
    onGenerate,
    isGenerating
}) => {
    const [generationCount, setGenerationCount] = useState<number>(2);

    const handleGenerate = () => {
        onGenerate(generationCount);
    };

    return (
        <div className="space-y-6">
            <div className="text-center">
                <h2 className="text-2xl font-bold text-gray-900">Gerar Retrato</h2>
                <p className="mt-2 text-gray-600">Revise as configurações e inicie a geração</p>
            </div>

            <div className="bg-white rounded-lg p-6 shadow-sm">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <h3 className="text-lg font-medium text-gray-900 mb-2">Configurações</h3>

                        <div className="space-y-4">
                            <div>
                                <p className="text-sm font-medium text-gray-500">Estilo</p>
                                <p className="text-base text-gray-900">{selectedPreset.title}</p>
                            </div>

                            <div>
                                <p className="text-sm font-medium text-gray-500">Proporção</p>
                                <p className="text-base text-gray-900">{aspectRatio}</p>
                            </div>

                            <div>
                                <p className="text-sm font-medium text-gray-500">Imagem de Referência</p>
                                <p className="text-base text-gray-900">
                                    {referenceImage ? referenceImage.name || 'Imagem carregada' : 'Não utilizada'}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div>
                        <h3 className="text-lg font-medium text-gray-900 mb-2">Prompt</h3>
                        <div className="bg-gray-50 p-4 rounded-md">
                            <p className="text-sm text-gray-700 whitespace-pre-wrap">{prompt}</p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-lg p-6 shadow-sm">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Opções de Geração</h3>

                <div className="flex items-center space-x-4">
                    <div>
                        <label htmlFor="generation-count" className="block text-sm font-medium text-gray-700 mb-1">
                            Quantidade de imagens
                        </label>
                        <select
                            id="generation-count"
                            value={generationCount}
                            onChange={(e) => setGenerationCount(parseInt(e.target.value))}
                            className="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
                            disabled={isGenerating}
                        >
                            <option value={1}>1 imagem</option>
                            <option value={2}>2 imagens</option>
                            <option value={3}>3 imagens</option>
                            <option value={4}>4 imagens</option>
                        </select>
                    </div>

                    <div className="flex-1">
                        <div className="bg-blue-50 p-4 rounded-md">
                            <p className="text-sm text-blue-700">
                                <span className="font-medium">Dica:</span> Gerar múltiplas imagens aumenta a variedade e oferece mais opções para escolher.
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-lg p-6 shadow-sm">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Informações de Geração</h3>

                <div className="space-y-3">
                    <div className="flex items-center">
                        <div className="flex-shrink-0 h-5 w-5 text-blue-400">
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                            </svg>
                        </div>
                        <p className="ml-3 text-sm text-gray-700">
                            A geração de imagens pode levar de 30 segundos a 2 minutos, dependendo da complexidade.
                        </p>
                    </div>

                    <div className="flex items-center">
                        <div className="flex-shrink-0 h-5 w-5 text-blue-400">
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                            </svg>
                        </div>
                        <p className="ml-3 text-sm text-gray-700">
                            Todas as imagens geradas são salvas automaticamente na sua galeria.
                        </p>
                    </div>

                    <div className="flex items-center">
                        <div className="flex-shrink-0 h-5 w-5 text-blue-400">
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                            </svg>
                        </div>
                        <p className="ml-3 text-sm text-gray-700">
                            Você pode gerar novas variações a qualquer momento.
                        </p>
                    </div>
                </div>
            </div>

            <div className="flex justify-between">
                <button
                    onClick={onBack}
                    disabled={isGenerating}
                    className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
                >
                    Voltar
                </button>
                <button
                    onClick={handleGenerate}
                    disabled={isGenerating}
                    className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 flex items-center"
                >
                    {isGenerating ? (
                        <>
                            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            Gerando...
                        </>
                    ) : (
                        'Gerar Retratos'
                    )}
                </button>
            </div>
        </div>
    );
};