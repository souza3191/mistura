import React, { useState } from 'react';
import { portraitCategories } from '../data/portraitPresets';
import { PortraitPreset } from '../types/portraitTypes';

interface CategorySelectionStepProps {
    onSelectCategory: (preset: PortraitPreset) => void;
}

export const CategorySelectionStep: React.FC<CategorySelectionStepProps> = ({ onSelectCategory }) => {
    const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

    const handleCategoryClick = (categoryId: string) => {
        setSelectedCategory(categoryId);
    };

    const handlePresetSelect = (preset: PortraitPreset) => {
        onSelectCategory(preset);
    };

    return (
        <div className="space-y-6">
            <div className="text-center">
                <h2 className="text-2xl font-bold text-gray-900">Escolha o Estilo do Retrato</h2>
                <p className="mt-2 text-gray-600">Selecione uma categoria para ver os estilos disponíveis</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {portraitCategories.map((category) => (
                    <div
                        key={category.id}
                        className={`p-4 rounded-lg cursor-pointer transition-all ${selectedCategory === category.id
                            ? 'bg-blue-100 border-2 border-blue-500'
                            : 'bg-white border border-gray-200 hover:bg-gray-50'
                            }`}
                        onClick={() => handleCategoryClick(category.id)}
                    >
                        <div className="text-center">
                            <div className="text-3xl mb-2">{category.icon}</div>
                            <h3 className="font-semibold text-gray-900">{category.title}</h3>
                            <p className="text-sm text-gray-600 mt-1">{category.description}</p>
                        </div>
                    </div>
                ))}
            </div>

            {selectedCategory && (
                <div className="mt-8">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Estilos Disponíveis</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {portraitCategories
                            .find((cat) => cat.id === selectedCategory)
                            ?.presets.map((preset) => (
                                <div
                                    key={preset.id}
                                    className="bg-white border border-gray-200 rounded-lg p-4 cursor-pointer hover:shadow-md transition-shadow"
                                    onClick={() => handlePresetSelect(preset)}
                                >
                                    <div className="flex items-center">
                                        <div className="text-2xl mr-3">{preset.icon}</div>
                                        <div>
                                            <h4 className="font-medium text-gray-900">{preset.title}</h4>
                                        </div>
                                    </div>
                                </div>
                            ))}
                    </div>
                </div>
            )}
        </div>
    );
};