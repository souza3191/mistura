import React from 'react';

// Extended types for portrait generation
export type PortraitStep = 'select' | 'customize' | 'generate' | 'results';

export type PortraitAspectRatio = '1:1' | '9:16' | '16:9' | '4:3' | '3:4';

export interface PortraitReferenceImage {
    id: string;
    base64: string;
    name?: string;
}

export interface PortraitGeneratedItem {
    id: string;
    image: string;
    prompt: string;
    negativePrompt?: string;
    cost?: number;
    model?: string;
    timestamp: number;
}

export interface PortraitPose {
    id: string;
    name: string;
    icon: string | React.ReactNode;
    prompt: string;
    description?: string;
}

export interface PortraitEnvironment {
    id: string;
    name: string;
    icon: string | React.ReactNode;
    prompt: string;
}

export interface PortraitExpression {
    id: string;
    name: string;
    icon: string | React.ReactNode;
    prompt: string;
}

export interface PortraitPreset {
    id: string;
    title: string;
    icon: string | React.ReactNode;
    prompt: string;
    category: 'professional' | 'casual' | 'conceptual' | 'editorial';
}

export interface PortraitCategory {
    id: string;
    title: string;
    icon: string | React.ReactNode;
    description: string;
    presets: PortraitPreset[];
}

export interface PortraitState {
    // Step management
    step: PortraitStep;

    // Selection
    selectedCategoryId: string | null;
    selectedPreset: PortraitPreset | null;

    // Customization
    selectedPose: string | null;
    selectedEnvironment: string | null;
    selectedExpression: string | null;

    // Settings
    aspectRatio: PortraitAspectRatio;
    useBokeh: boolean;
    useCinematic: boolean;
    useReferencePhoto: boolean;
    referencePhoto: PortraitReferenceImage | null;

    // Model selection
    selectedModel: string;
    customModelId?: string;

    // Generation
    prompt: string;
    isGenerating: boolean;
    generatedPortraits: PortraitGeneratedItem[];
    error: string | null;

    // History
    history: PortraitGeneratedItem[];
}

export interface PortraitWizardState {
    step: 'category' | 'preset' | 'customize' | 'generate' | 'results';
    selectedCategory: PortraitCategory | null;
    selectedPreset: PortraitPreset | null;
    prompt: string;
    isGenerating: boolean;
    generatedResults: PortraitGeneratedItem[];
    error: string | null;
}

// Actions for portrait reducer
export type PortraitAction =
    | { type: 'SET_STEP'; payload: PortraitStep }
    | { type: 'SET_SELECTED_CATEGORY'; payload: string }
    | { type: 'SET_SELECTED_PRESET'; payload: PortraitPreset }
    | { type: 'SET_SELECTED_POSE'; payload: string }
    | { type: 'SET_SELECTED_ENVIRONMENT'; payload: string }
    | { type: 'SET_SELECTED_EXPRESSION'; payload: string }
    | { type: 'SET_ASPECT_RATIO'; payload: PortraitAspectRatio }
    | { type: 'SET_BOKEH'; payload: boolean }
    | { type: 'SET_CINEMATIC'; payload: boolean }
    | { type: 'SET_USE_REFERENCE_PHOTO'; payload: boolean }
    | { type: 'SET_REFERENCE_PHOTO'; payload: PortraitReferenceImage }
    | { type: 'REMOVE_REFERENCE_PHOTO' }
    | { type: 'SET_SELECTED_MODEL'; payload: string }
    | { type: 'SET_CUSTOM_MODEL_ID'; payload: string }
    | { type: 'SET_PROMPT'; payload: string }
    | { type: 'START_GENERATION' }
    | { type: 'GENERATION_COMPLETE'; payload: PortraitGeneratedItem[] }
    | { type: 'GENERATION_ERROR'; payload: string }
    | { type: 'RESET_STATE' }
    | { type: 'ADD_TO_HISTORY'; payload: PortraitGeneratedItem }
    | { type: 'CLEAR_HISTORY' };

// Edit functions for portrait editing
export type PortraitEditFunction =
    | 'crop'
    | 'resize'
    | 'brightness'
    | 'contrast'
    | 'saturation'
    | 'generative-expand'
    | 'style-transfer'
    | 'upscale-hd';

export interface PortraitEditState {
    activeFunction: PortraitEditFunction;
    originalImage: string | null;
    editedImage: string | null;
    brightness: number;
    contrast: number;
    saturation: number;
    editHistory: PortraitEditStep[];
    editHistoryIndex: number;
}

export interface PortraitEditStep {
    image: string;
    brightness: number;
    contrast: number;
    saturation: number;
    timestamp: number;
}