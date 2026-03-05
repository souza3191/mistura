import React, { useEffect, useState, useRef } from 'react';
import {
    PortraitState,
    PortraitAction,
    PortraitPreset,
    PortraitAspectRatio,
    PortraitReferenceImage
} from '../types/portraitTypes';
import { portraitCategories, portraitPoses, portraitEnvironments, portraitExpressions } from '../data/portraitPresets';
import { generatePortrait, generatePortraitWithReplicateModel } from '../services/portraitService';
import { savePortrait, getAllPortraits } from '../services/portraitStorageService';

// Modelos de IA disponíveis para geração de retratos
const portraitModels = [
    {
        id: 'gemini-flash-image',
        name: 'Google Gemini 2.5 Flash',
        provider: 'Google',
        icon: '🤖',
        description: 'Modelo multimodal rápido e eficiente',
        cost: 'R$ 0,01/imagem',
        supportsReference: true
    },
    {
        id: 'realvisxl-ip-adapter',
        name: 'RealVisXL v4 IP-Adapter',
        provider: 'Replicate',
        icon: '🎨',
        description: 'Melhor fidelidade ao rosto - Mantém identidade',
        cost: 'R$ 0,11/imagem',
        supportsReference: true,
        requiresReference: true
    },
    {
        id: 'juggernaut-xl-v9',
        name: 'Juggernaut XL v9',
        provider: 'Replicate',
        icon: '👑',
        description: 'O "Coringa" da alta qualidade. Versátil e fotorrealista.',
        cost: 'R$ 0,04/img',
        supportsReference: true
    },
    {
        id: 'juggernaut-controlnet',
        name: 'Juggernaut XL ControlNet',
        provider: 'Replicate',
        icon: '🎭',
        description: 'Mantém pose e expressão facial exatas',
        cost: 'R$ 0,11/imagem',
        supportsReference: true,
        requiresReference: true
    },
    {
        id: 'flux-schnell',
        name: 'Flux Schnell',
        provider: 'Replicate',
        icon: '🥈',
        description: 'Velocidade e aderência a texto insana.',
        cost: 'R$ 0,02/img',
        supportsReference: true
    },
    {
        id: 'sdxl-turbo',
        name: 'SDXL Turbo',
        provider: 'Replicate',
        icon: '🚀',
        description: 'Velocidade em tempo real (1-2s). Custo mínimo.',
        cost: 'R$ 0,01/img',
        supportsReference: true
    },
    {
        id: 'playground-v2-5',
        name: 'Playground v2.5',
        provider: 'Replicate',
        icon: '🎨',
        description: 'Estética agradável e cores vibrantes.',
        cost: 'R$ 0,05/img',
        supportsReference: true
    },
    {
        id: 'juggernaut-img2img',
        name: 'Juggernaut XL img2img',
        provider: 'Replicate',
        icon: '🖼️',
        description: 'Reinterpretação artística - Custo menor',
        cost: 'R$ 0,06/imagem',
        supportsReference: true
    },
    {
        id: 'custom-replicate-model',
        name: 'Custom Replicate Model',
        provider: 'Replicate',
        icon: '🛠️',
        description: 'Use qualquer modelo do Replicate. Insira o ID.',
        cost: 'Variável',
        supportsReference: true
    }
];

// Initial state
const initialState: PortraitState = {
    step: 'select',
    selectedCategoryId: null,
    selectedPreset: null,
    selectedPose: null,
    selectedEnvironment: null,
    selectedExpression: null,
    aspectRatio: '1:1',
    useBokeh: false,
    useCinematic: false,
    useReferencePhoto: false,
    referencePhoto: null,
    prompt: '',
    isGenerating: false,
    generatedPortraits: [],
    error: null,
    history: [],
    selectedModel: 'realvisxl-ip-adapter' // Default: Melhor modelo para retratos
};

// Reducer
const portraitReducer = (state: PortraitState, action: PortraitAction): PortraitState => {
    switch (action.type) {
        case 'SET_STEP':
            return { ...state, step: action.payload };
        case 'SET_SELECTED_CATEGORY':
            return { ...state, selectedCategoryId: action.payload, selectedPreset: null };
        case 'SET_SELECTED_PRESET':
            return {
                ...state,
                selectedPreset: action.payload,
                prompt: action.payload.prompt,
                step: 'customize'
            };
        case 'SET_SELECTED_POSE':
            return { ...state, selectedPose: action.payload };
        case 'SET_SELECTED_ENVIRONMENT':
            return { ...state, selectedEnvironment: action.payload };
        case 'SET_SELECTED_EXPRESSION':
            return { ...state, selectedExpression: action.payload };
        case 'SET_ASPECT_RATIO':
            return { ...state, aspectRatio: action.payload };
        case 'SET_BOKEH':
            return { ...state, useBokeh: action.payload };
        case 'SET_CINEMATIC':
            return { ...state, useCinematic: action.payload };
        case 'SET_USE_REFERENCE_PHOTO':
            return { ...state, useReferencePhoto: action.payload };
        case 'SET_REFERENCE_PHOTO':
            return { ...state, referencePhoto: action.payload };
        case 'REMOVE_REFERENCE_PHOTO':
            return { ...state, referencePhoto: null };
        case 'SET_SELECTED_MODEL':
            return { ...state, selectedModel: action.payload };
        case 'SET_CUSTOM_MODEL_ID':
            return { ...state, customModelId: action.payload };
        case 'SET_PROMPT':
            return { ...state, prompt: action.payload };
        case 'START_GENERATION':
            return { ...state, isGenerating: true, error: null };
        case 'GENERATION_COMPLETE':
            return {
                ...state,
                isGenerating: false,
                generatedPortraits: action.payload,
                step: 'results'
            };
        case 'GENERATION_ERROR':
            return { ...state, isGenerating: false, error: action.payload };
        case 'RESET_STATE':
            return initialState;
        case 'ADD_TO_HISTORY':
            return { ...state, history: [action.payload, ...state.history] };
        case 'CLEAR_HISTORY':
            return { ...state, history: [] };
        default:
            return state;
    }
};

// Context for the portrait creation flow
export const PortraitCreationContext = React.createContext<{
    state: PortraitState;
    dispatch: React.Dispatch<PortraitAction>;
    handleGenerate: () => Promise<void>;
    handleFileUpload: (file: File) => void;
} | null>(null);

// Hook to use the portrait creation context
export const usePortraitCreation = () => {
    const context = React.useContext(PortraitCreationContext);
    if (!context) {
        throw new Error('usePortraitCreation must be used within a PortraitCreationProvider');
    }
    return context;
};

// Provider component
export const PortraitCreationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [state, dispatch] = React.useReducer(portraitReducer, initialState);

    // Load history on mount
    useEffect(() => {
        const loadHistory = async () => {
            try {
                const history = await getAllPortraits();
                dispatch({ type: 'ADD_TO_HISTORY', payload: history[0] }); // Just add the first one for now
            } catch (error) {
                console.error('Failed to load portrait history:', error);
            }
        };
        loadHistory();
    }, []);

    // Handle file upload for reference photo
    const handleFileUpload = (file: File) => {
        if (file && file.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onload = (event) => {
                if (event.target?.result) {
                    const referencePhoto: PortraitReferenceImage = {
                        id: `ref-${Date.now()}`,
                        base64: event.target.result as string,
                        name: file.name
                    };
                    dispatch({ type: 'SET_REFERENCE_PHOTO', payload: referencePhoto });
                }
            };
            reader.readAsDataURL(file);
        }
    };

    // Handle image generation
    const handleGenerate = async () => {
        if (!state.prompt.trim()) {
            dispatch({ type: 'GENERATION_ERROR', payload: 'Por favor, defina um prompt para geração' });
            return;
        }

        // Check if model requires reference photo
        const selectedModelData = portraitModels.find(m => m.id === state.selectedModel);
        if (selectedModelData?.requiresReference && !state.referencePhoto) {
            dispatch({ type: 'GENERATION_ERROR', payload: `O modelo ${selectedModelData.name} requer uma foto de referência. Por favor, carregue uma foto de referência.` });
            return;
        }

        dispatch({ type: 'START_GENERATION' });

        try {
            let results;
            // Use Replicate models (default) or custom model
            if (state.selectedModel === 'gemini-flash-image') {
                // Use Google Gemini (experimental image generation)
                results = await generatePortrait(state);
            } else {
                // Use Replicate models
                let replicateModelType = state.selectedModel;
                if (state.selectedModel === 'custom-replicate-model') {
                    if (!state.customModelId?.trim()) {
                        throw new Error('Por favor, insira o ID do modelo do Replicate.');
                    }
                    replicateModelType = state.customModelId;
                }
                results = await generatePortraitWithReplicateModel(state, replicateModelType, 2);
            }

            // Save to storage
            for (const portrait of results) {
                await savePortrait(portrait);
            }

            dispatch({ type: 'GENERATION_COMPLETE', payload: results });
        } catch (error: any) {
            dispatch({ type: 'GENERATION_ERROR', payload: error.message || 'Erro ao gerar retrato' });
        }
    };

    // Update prompt when customization options change
    useEffect(() => {
        if (state.step === 'customize' && !state.selectedPreset) {
            const pose = portraitPoses.find(p => p.id === state.selectedPose);
            const environment = portraitEnvironments.find(e => e.id === state.selectedEnvironment);
            const expression = portraitExpressions.find(e => e.id === state.selectedExpression);

            if (pose && environment && expression) {
                const prompt = `Foto profissional de alta qualidade. **Cena:** Um(a) terapeuta ${environment.prompt}. **Ação:** O/A terapeuta está ${pose.prompt}. **Expressão:** Ele/Ela tem ${expression.prompt}. A imagem deve transmitir profissionalismo e confiança, com foco nítido nos olhos.`;
                dispatch({ type: 'SET_PROMPT', payload: prompt });
            }
        }
    }, [state.selectedPose, state.selectedEnvironment, state.selectedExpression, state.step, state.selectedPreset]);

    // Update prompt when effects change
    useEffect(() => {
        if (state.step === 'generate') {
            const effects = [];
            if (state.useBokeh) effects.push("O fundo tem um belo desfoque (bokeh).");
            if (state.useCinematic) effects.push("A imagem tem qualidade cinematográfica, com iluminação e composição dramáticas.");

            if (effects.length > 0) {
                const basePrompt = state.prompt.replace(/O fundo tem um belo desfoque \(bokeh\)\. /g, '').replace(/A imagem tem qualidade cinematográfica, com iluminação e composição dramáticas\. /g, '');
                const newPrompt = `${basePrompt} ${effects.join(' ')}`;
                dispatch({ type: 'SET_PROMPT', payload: newPrompt });
            }
        }
    }, [state.useBokeh, state.useCinematic, state.step]);

    const value = {
        state,
        dispatch,
        handleGenerate,
        handleFileUpload
    };

    return (
        <PortraitCreationContext.Provider value={value}>
            {children}
        </PortraitCreationContext.Provider>
    );
};

// Category selection step
const CategorySelectionStep: React.FC = () => {
    const { state, dispatch } = usePortraitCreation();

    return (
        <div className="portrait-step">
            <h2 className="text-2xl font-bold mb-6 text-center">Selecione um Tipo de Ensaio</h2>
            <p className="text-gray-300 mb-8 text-center">Comece escolhendo o estilo que melhor representa sua abordagem profissional.</p>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {portraitCategories.map(category => (
                    <div
                        key={category.id}
                        onClick={() => dispatch({ type: 'SET_SELECTED_CATEGORY', payload: category.id })}
                        className={`p-6 rounded-lg border-2 cursor-pointer transition-all ${state.selectedCategoryId === category.id
                            ? 'border-primary bg-primary/10 shadow-lg'
                            : 'border-gray-700 hover:border-gray-600 bg-gray-800/50'
                            }`}
                    >
                        <div className="text-4xl mb-4">{category.icon}</div>
                        <h3 className="text-xl font-semibold mb-2">{category.title}</h3>
                        <p className="text-gray-400 text-sm">{category.description}</p>
                    </div>
                ))}
            </div>
        </div>
    );
};

// Preset selection step
const PresetSelectionStep: React.FC = () => {
    const { state, dispatch } = usePortraitCreation();

    if (!state.selectedCategoryId) return null;

    const category = portraitCategories.find(c => c.id === state.selectedCategoryId);
    if (!category) return null;

    return (
        <div className="portrait-step">
            <div className="flex items-center mb-6">
                <button
                    onClick={() => dispatch({ type: 'SET_STEP', payload: 'select' })}
                    className="mr-4 text-gray-400 hover:text-white"
                >
                    ← Voltar
                </button>
                <div>
                    <h2 className="text-2xl font-bold">{category.title}</h2>
                    <p className="text-gray-400">Selecione um preset para começar</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {category.presets.map(preset => (
                    <div
                        key={preset.id}
                        onClick={() => dispatch({ type: 'SET_SELECTED_PRESET', payload: preset })}
                        className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${state.selectedPreset?.id === preset.id
                            ? 'border-primary bg-primary/10 shadow-lg'
                            : 'border-gray-700 hover:border-gray-600 bg-gray-800/50'
                            }`}
                    >
                        <div className="flex items-center mb-2">
                            <span className="text-2xl mr-3">{preset.icon}</span>
                            <h3 className="font-semibold">{preset.title}</h3>
                        </div>
                        <p className="text-gray-400 text-sm">{preset.prompt.substring(0, 80)}...</p>
                    </div>
                ))}
            </div>
        </div>
    );
};

// Customization step
const CustomizationStep: React.FC = () => {
    const { state, dispatch } = usePortraitCreation();

    const OptionGrid: React.FC<{
        title: string;
        options: any[];
        selectedId: string | null;
        onSelect: (id: string) => void;
    }> = ({ title, options, selectedId, onSelect }) => (
        <div className="mb-6">
            <h3 className="text-lg font-semibold mb-3">{title}</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
                {options.map(option => (
                    <div
                        key={option.id}
                        onClick={() => onSelect(option.id)}
                        className={`p-3 rounded-lg border-2 cursor-pointer text-center transition-all ${selectedId === option.id
                            ? 'border-primary bg-primary/10'
                            : 'border-gray-700 hover:border-gray-600 bg-gray-800/50'
                            }`}
                    >
                        <div className="text-2xl mb-1">{option.icon}</div>
                        <span className="text-sm">{option.name}</span>
                    </div>
                ))}
            </div>
        </div>
    );

    return (
        <div className="portrait-step">
            <div className="flex items-center mb-6">
                <button
                    onClick={() => dispatch({
                        type: 'SET_STEP',
                        payload: state.selectedPreset ? 'select' : 'customize'
                    })}
                    className="mr-4 text-gray-400 hover:text-white"
                >
                    ← Voltar
                </button>
                <div>
                    <h2 className="text-2xl font-bold">Personalize seu Retrato</h2>
                    <p className="text-gray-400">Combine elementos para criar o prompt perfeito</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div>
                    <OptionGrid
                        title="Poses Profissionais"
                        options={portraitPoses}
                        selectedId={state.selectedPose}
                        onSelect={(id) => dispatch({ type: 'SET_SELECTED_POSE', payload: id })}
                    />

                    <OptionGrid
                        title="Ambientes"
                        options={portraitEnvironments}
                        selectedId={state.selectedEnvironment}
                        onSelect={(id) => dispatch({ type: 'SET_SELECTED_ENVIRONMENT', payload: id })}
                    />

                    <OptionGrid
                        title="Expressões"
                        options={portraitExpressions}
                        selectedId={state.selectedExpression}
                        onSelect={(id) => dispatch({ type: 'SET_SELECTED_EXPRESSION', payload: id })}
                    />
                </div>

                <div>
                    <h3 className="text-lg font-semibold mb-3">Prévia do Prompt</h3>
                    <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-4 mb-6 min-h-[120px]">
                        {state.prompt || "Selecione as opções acima para montar seu prompt..."}
                    </div>

                    <h3 className="text-lg font-semibold mb-3">Modelo de IA</h3>
                    <div className="bg-gradient-to-r from-blue-900/30 to-teal-900/30 border border-blue-700 rounded-lg p-4 mb-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {portraitModels.map((model) => {
                                const isSelected = state.selectedModel === model.id;
                                return (
                                    <button
                                        key={model.id}
                                        onClick={() => dispatch({ type: 'SET_SELECTED_MODEL', payload: model.id as any })}
                                        className={`p-3 rounded-lg text-left transition-all ${isSelected
                                            ? 'bg-blue-600 border-2 border-blue-400 shadow-md'
                                            : 'bg-gray-800/50 border border-gray-600 hover:border-blue-500 hover:bg-gray-700/50'
                                            }`}
                                    >
                                        <div className="flex items-start gap-3">
                                            <span className="text-2xl">{model.icon}</span>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center gap-2 mb-1">
                                                    <span className="font-medium text-white text-sm">{model.name}</span>
                                                    <span className={`text-xs px-2 py-0.5 rounded-full ${model.provider === 'Google' ? 'bg-green-600 text-green-100' : 'bg-teal-600 text-teal-100'
                                                        }`}>
                                                        {model.provider}
                                                    </span>
                                                </div>
                                                <p className="text-xs text-gray-300 mb-2">{model.description}</p>
                                                <div className="flex items-center gap-2">
                                                    <span className="text-xs font-semibold text-blue-300">{model.cost}</span>
                                                    {model.requiresReference && (
                                                        <span className="text-xs text-orange-400">*Requer foto</span>
                                                    )}
                                                </div>
                                            </div>
                                            {isSelected && (
                                                <span className="text-blue-300">✓</span>
                                            )}
                                        </div>
                                    </button>
                                );
                            })}
                        </div>

                        {state.selectedModel === 'custom-replicate-model' && (
                            <div className="mt-4 p-3 bg-gray-900/50 rounded-lg border border-gray-600">
                                <label className="block text-xs font-semibold text-gray-400 mb-1">Replicate Model ID</label>
                                <input
                                    type="text"
                                    value={state.customModelId || ''}
                                    onChange={(e) => dispatch({ type: 'SET_CUSTOM_MODEL_ID', payload: e.target.value })}
                                    placeholder="ex: stability-ai/sdxl"
                                    className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-white text-sm"
                                />
                                <p className="text-xs text-blue-400 mt-1">Insira o ID do modelo (ex: 'metavoiceio/metavoice-1B-v0.1' ou 'stability-ai/sdxl').</p>
                            </div>
                        )}

                        <p className="text-xs text-gray-400 mt-3">
                            💡 <strong>RealVisXL IP-Adapter</strong> é recomendado para melhor fidelidade ao rosto.
                            <strong>Juggernaut ControlNet</strong> mantém a pose exata.
                            <strong>Gemini</strong> é o mais rápido e econômico.
                        </p>
                    </div>

                    <h3 className="text-lg font-semibold mb-3">Formato da Imagem</h3>
                    <div className="grid grid-cols-3 gap-3 mb-6">
                        {['1:1', '9:16', '16:9'].map(ratio => (
                            <button
                                key={ratio}
                                onClick={() => dispatch({ type: 'SET_ASPECT_RATIO', payload: ratio as PortraitAspectRatio })}
                                className={`p-3 rounded-lg border-2 ${state.aspectRatio === ratio
                                    ? 'border-primary bg-primary/10'
                                    : 'border-gray-700 hover:border-gray-600 bg-gray-800/50'
                                    }`}
                            >
                                {ratio}
                            </button>
                        ))}
                    </div>

                    <h3 className="text-lg font-semibold mb-3">Efeitos Especiais</h3>
                    <div className="grid grid-cols-2 gap-3">
                        <label className={`p-3 rounded-lg border-2 cursor-pointer flex items-center ${state.useBokeh
                            ? 'border-primary bg-primary/10'
                            : 'border-gray-700 hover:border-gray-600 bg-gray-800/50'
                            }`}>
                            <input
                                type="checkbox"
                                checked={state.useBokeh}
                                onChange={(e) => dispatch({ type: 'SET_BOKEH', payload: e.target.checked })}
                                className="mr-2"
                            />
                            <span>💧 Fundo Desfocado</span>
                        </label>

                        <label className={`p-3 rounded-lg border-2 cursor-pointer flex items-center ${state.useCinematic
                            ? 'border-primary bg-primary/10'
                            : 'border-gray-700 hover:border-gray-600 bg-gray-800/50'
                            }`}>
                            <input
                                type="checkbox"
                                checked={state.useCinematic}
                                onChange={(e) => dispatch({ type: 'SET_CINEMATIC', payload: e.target.checked })}
                                className="mr-2"
                            />
                            <span>🎬 Qual. Cinematográfica</span>
                        </label>
                    </div>

                    <div className="mt-6">
                        <button
                            onClick={() => dispatch({ type: 'SET_STEP', payload: 'generate' })}
                            className="w-full py-3 bg-primary hover:bg-primary/90 rounded-lg font-semibold transition-colors"
                            disabled={!state.prompt.trim()}
                        >
                            Avançar
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

// Generation step
const GenerationStep: React.FC = () => {
    const { state, dispatch, handleFileUpload, handleGenerate } = usePortraitCreation();

    return (
        <div className="portrait-step">
            <div className="flex items-center mb-6">
                <button
                    onClick={() => dispatch({ type: 'SET_STEP', payload: 'customize' })}
                    className="mr-4 text-gray-400 hover:text-white"
                >
                    ← Voltar
                </button>
                <div>
                    <h2 className="text-2xl font-bold">Toques Finais</h2>
                    <p className="text-gray-400">Adicione sua referência facial e personalize os detalhes</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div>
                    <h3 className="text-lg font-semibold mb-3">Sua Referência (Opcional)</h3>
                    <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-6 mb-6">
                        {state.referencePhoto ? (
                            <div>
                                <img
                                    src={state.referencePhoto.base64}
                                    alt="Referência"
                                    className="w-full h-64 object-cover rounded-lg mb-4"
                                />
                                <button
                                    onClick={() => dispatch({ type: 'REMOVE_REFERENCE_PHOTO' })}
                                    className="w-full py-2 bg-red-600 hover:bg-red-700 rounded-lg text-white transition-colors"
                                >
                                    Remover Imagem
                                </button>
                            </div>
                        ) : (
                            <label className="block w-full py-8 border-2 border-dashed border-gray-600 rounded-lg text-center cursor-pointer hover:border-gray-500 transition-colors">
                                <input
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={(e) => {
                                        if (e.target.files?.[0]) {
                                            handleFileUpload(e.target.files[0]);
                                        }
                                    }}
                                />
                                <div className="text-gray-400">
                                    <div className="text-4xl mb-2">📷</div>
                                    <p>Clique para adicionar uma foto de referência</p>
                                    <p className="text-sm mt-1">A IA usará suas características faciais</p>
                                </div>
                            </label>
                        )}
                    </div>

                    <h3 className="text-lg font-semibold mb-3">Prompt Final (Editável)</h3>
                    <textarea
                        value={state.prompt}
                        onChange={(e) => dispatch({ type: 'SET_PROMPT', payload: e.target.value })}
                        className="w-full bg-gray-800/50 border border-gray-700 rounded-lg p-4 text-white min-h-[120px] mb-6"
                        placeholder="Digite seu prompt aqui..."
                    />
                </div>

                <div>
                    <h3 className="text-lg font-semibold mb-3">Opções de Geração</h3>

                    <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-6 mb-6">
                        <h4 className="font-semibold mb-3">Formato da Imagem</h4>
                        <div className="grid grid-cols-3 gap-3 mb-6">
                            {['1:1', '9:16', '16:9'].map(ratio => (
                                <button
                                    key={ratio}
                                    onClick={() => dispatch({ type: 'SET_ASPECT_RATIO', payload: ratio as PortraitAspectRatio })}
                                    className={`p-3 rounded-lg border-2 ${state.aspectRatio === ratio
                                        ? 'border-primary bg-primary/10'
                                        : 'border-gray-700 hover:border-gray-600 bg-gray-800/50'
                                        }`}
                                >
                                    {ratio}
                                </button>
                            ))}
                        </div>

                        <h4 className="font-semibold mb-3">Efeitos Especiais</h4>
                        <div className="grid grid-cols-2 gap-3">
                            <label className={`p-3 rounded-lg border-2 cursor-pointer flex items-center ${state.useBokeh
                                ? 'border-primary bg-primary/10'
                                : 'border-gray-700 hover:border-gray-600 bg-gray-800/50'
                                }`}>
                                <input
                                    type="checkbox"
                                    checked={state.useBokeh}
                                    onChange={(e) => dispatch({ type: 'SET_BOKEH', payload: e.target.checked })}
                                    className="mr-2"
                                />
                                <span>💧 Fundo Desfocado</span>
                            </label>

                            <label className={`p-3 rounded-lg border-2 cursor-pointer flex items-center ${state.useCinematic
                                ? 'border-primary bg-primary/10'
                                : 'border-gray-700 hover:border-gray-600 bg-gray-800/50'
                                }`}>
                                <input
                                    type="checkbox"
                                    checked={state.useCinematic}
                                    onChange={(e) => dispatch({ type: 'SET_CINEMATIC', payload: e.target.checked })}
                                    className="mr-2"
                                />
                                <span>🎬 Qual. Cinematográfica</span>
                            </label>
                        </div>
                    </div>

                    {state.error && (
                        <div className="bg-red-900/30 border border-red-700 rounded-lg p-4 mb-6">
                            <p className="text-red-400">{state.error}</p>
                        </div>
                    )}

                    <button
                        onClick={handleGenerate}
                        disabled={state.isGenerating || !state.prompt.trim()}
                        className="w-full py-3 bg-primary hover:bg-primary/90 rounded-lg font-semibold transition-colors flex items-center justify-center"
                    >
                        {state.isGenerating ? (
                            <>
                                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                Gerando...
                            </>
                        ) : 'Gerar Imagens'}
                    </button>
                </div>
            </div>
        </div>
    );
};

// Results step
const ResultsStep: React.FC = () => {
    const { state, dispatch } = usePortraitCreation();

    return (
        <div className="portrait-step">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h2 className="text-2xl font-bold">Resultados</h2>
                    <p className="text-gray-400">Seus retratos gerados</p>
                </div>
                <button
                    onClick={() => dispatch({ type: 'RESET_STATE' })}
                    className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors"
                >
                    Novo Retrato
                </button>
            </div>

            {state.generatedPortraits.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {state.generatedPortraits.map((portrait, index) => (
                        <div key={portrait.id} className="bg-gray-800/50 border border-gray-700 rounded-lg overflow-hidden">
                            <img
                                src={portrait.image}
                                alt={`Retrato ${index + 1}`}
                                className="w-full h-64 object-cover"
                            />
                            <div className="p-4">
                                <p className="text-gray-400 text-sm mb-2">{portrait.prompt.substring(0, 60)}...</p>
                                <div className="flex justify-between items-center">
                                    <span className="text-xs text-gray-500">
                                        {portrait.model} • R${portrait.cost?.toFixed(2) || '0.00'}
                                    </span>
                                    <button className="text-primary hover:text-primary/80 text-sm">
                                        Baixar
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="text-center py-12">
                    <div className="text-6xl mb-4">🖼️</div>
                    <h3 className="text-xl font-semibold mb-2">Nenhum retrato gerado</h3>
                    <p className="text-gray-400">Volte e tente gerar um novo retrato</p>
                </div>
            )}
        </div>
    );
};

// Main creation flow component
export const PortraitCreationFlow: React.FC = () => {
    const { state } = usePortraitCreation();

    const renderStep = () => {
        switch (state.step) {
            case 'select':
                return <CategorySelectionStep />;
            case 'customize':
                return <CustomizationStep />;
            case 'generate':
                return <GenerationStep />;
            case 'results':
                return <ResultsStep />;
            default:
                return <CategorySelectionStep />;
        }
    };

    return (
        <div className="max-w-6xl mx-auto p-6">
            {renderStep()}
        </div>
    );
};