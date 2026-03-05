import React, { useState } from 'react';
import { ContentType } from '../types';
import { IconImage, IconXMark } from './Icon';
import { FLUX_VISUAL_PRESETS, getPresetsByCategory } from '../constants/fluxPresets';

interface FormatStepProps {
  contentType: ContentType;
  onContentTypeChange: (type: ContentType) => void;
  addImageText: boolean;
  onAddImageTextChange: (addText: boolean) => void;
  imageStylePrompt: string;
  onImageStylePromptChange: (style: string) => void;
  userImages: File[];
  onUserImagesChange: (files: File[]) => void;
  userImagePreviews: string[];
  videoDuration: number;
  onVideoDurationChange: (duration: number) => void;
  videoAspectRatio: '9:16' | '16:9';
  onVideoAspectRatioChange: (ratio: '9:16' | '16:9') => void;
  videoBackgroundMusic: string;
  onVideoBackgroundMusicChange: (music: string) => void;
}

const FormatStep: React.FC<FormatStepProps> = ({
  contentType,
  onContentTypeChange,
  addImageText,
  onAddImageTextChange,
  imageStylePrompt,
  onImageStylePromptChange,
  userImages,
  onUserImagesChange,
  userImagePreviews,
  videoDuration,
  onVideoDurationChange,
  videoAspectRatio,
  onVideoAspectRatioChange,
  videoBackgroundMusic,
  onVideoBackgroundMusicChange,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'photography' | '3d' | 'art' | 'design'>('all');

  const handleContentTypeChange = (type: ContentType) => {
    onContentTypeChange(type);
    if (type !== ContentType.Instagram && type !== ContentType.Carousel) {
      onUserImagesChange([]);
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      onUserImagesChange(Array.from(e.target.files));
    }
    e.target.value = '';
  };

  const handleRemoveImage = (indexToRemove: number) => {
    const newFiles = userImages.filter((_, index) => index !== indexToRemove);
    onUserImagesChange(newFiles);
  };

  const contentTypes = [
    { id: ContentType.Instagram, label: "Post Único" },
    { id: ContentType.Carousel, label: "Carrossel" },
    { id: ContentType.Blog, label: "Artigo Blog" },
    { id: ContentType.Reel, label: "Reels (Roteiro)" },
    { id: ContentType.ViralVideo, label: "Vídeo Viral (VEO)" },
  ];

  const videoDurations = [3, 5, 8, 10, 15];
  const videoAspectRatios = [
    { id: '9:16', label: '9:16 (Vertical)' },
    { id: '16:9', label: '16:9 (Horizontal)' },
  ] as const;

  const musicStyles = [
    { id: 'Uplifting Corporate', label: 'Corporativo Inspirador' },
    { id: 'Cinematic Epic', label: 'Épico Cinematográfico' },
    { id: 'Lo-fi Chill', label: 'Lo-fi Relaxante' },
    { id: 'Upbeat Pop', label: 'Pop Animado' },
    { id: 'Acoustic Folk', label: 'Acústico Folk' },
    { id: 'Energetic Hip-hop', label: 'Hip-hop Energético' }
  ];

  // Get presets filtered by category
  const filteredPresets = selectedCategory === 'all'
    ? FLUX_VISUAL_PRESETS
    : getPresetsByCategory(selectedCategory);

  const showImageOptions = contentType === ContentType.Instagram || contentType === ContentType.Carousel || contentType === ContentType.Blog;

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <label className="block text-sm font-medium text-slate-300 mb-2">Selecione o Formato do Conteúdo</label>
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
          {contentTypes.map((type) => (
            <button
              key={type.id}
              type="button"
              onClick={() => handleContentTypeChange(type.id)}
              className={`p-3 rounded-lg text-center transition-all duration-300 text-sm font-semibold ${contentType === type.id
                ? 'bg-gradient-to-r from-teal-500 to-cyan-500 text-white shadow-lg'
                : 'bg-black/20 hover:bg-black/40 text-slate-300'
                }`}
            >
              {type.label}
            </button>
          ))}
        </div>
      </div>

      {showImageOptions && (
        <div className="pt-2 animate-fade-in">
          <div className="bg-black/20 p-4 rounded-lg border border-white/10">
            <label htmlFor="image-style-prompt" className="font-semibold text-slate-200">🎨 Estilo Visual (Otimizado para Flux)</label>
            <p className="text-xs text-slate-400 mt-1 mb-3">
              Selecione um preset otimizado ou escreva seu próprio prompt. Os presets foram calibrados para máxima qualidade com modelos Flux.
            </p>

            {/* Category Filter */}
            <div className="flex flex-wrap gap-2 mb-4">
              {[
                { id: 'all', label: '🌟 Todos', emoji: '' },
                { id: 'photography', label: '📸 Fotografia', emoji: '' },
                { id: '3d', label: '🎨 3D/Render', emoji: '' },
                { id: 'art', label: '🖼️ Arte', emoji: '' },
                { id: 'design', label: '✨ Design', emoji: '' },
              ].map(cat => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id as any)}
                  className={`text-xs font-semibold py-1.5 px-3 rounded-md transition-all ${selectedCategory === cat.id
                    ? 'bg-teal-600 text-white shadow-md'
                    : 'bg-black/30 hover:bg-black/50 text-slate-300'
                    }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {/* Style Presets Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 mb-4">
              {filteredPresets.map(preset => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onImageStylePromptChange(preset.prompt)}
                  className={`bg-black/30 hover:bg-teal-600/50 text-left text-slate-300 text-xs font-medium py-2 px-3 rounded-lg transition-colors border ${imageStylePrompt === preset.prompt
                    ? 'border-teal-500 bg-teal-600/30'
                    : 'border-white/10'
                    }`}
                  title={preset.description}
                >
                  <div className="font-semibold">{preset.label}</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">{preset.description}</div>
                  <div className="text-[9px] text-teal-400 mt-1">
                    {preset.bestFor === 'both' ? '⚡ Universal' : preset.bestFor === 'schnell' ? '🚀 Schnell' : '💎 Dev'}
                  </div>
                </button>
              ))}
            </div>

            {/* Custom Input */}
            <input
              id="image-style-prompt"
              type="text"
              value={imageStylePrompt}
              onChange={(e) => onImageStylePromptChange(e.target.value)}
              placeholder="Ou escreva seu próprio prompt personalizado..."
              className="w-full bg-black/30 border border-white/20 rounded-lg p-2 text-sm text-white focus:ring-1 focus:ring-teal-500 focus:border-teal-500"
            />
          </div>
        </div>
      )}

      {contentType === ContentType.Reel && (
        <div className="pt-2 animate-fade-in space-y-4">
          <div className="bg-black/20 p-4 rounded-lg border border-white/10">
            <label className="block text-sm font-medium text-slate-300 mb-3">Duração do Vídeo</label>
            <div className="flex flex-wrap gap-2">
              {videoDurations.map(duration => (
                <button
                  key={duration}
                  type="button"
                  onClick={() => onVideoDurationChange(duration)}
                  className={`flex-1 text-sm font-semibold p-2 rounded-md transition-all duration-200 ${videoDuration === duration
                    ? 'bg-teal-600 text-white shadow-md'
                    : 'bg-black/20 hover:bg-black/40 text-slate-300'
                    }`}
                >
                  {duration}s
                </button>
              ))}
            </div>
          </div>
          <div className="bg-black/20 p-4 rounded-lg border border-white/10">
            <label className="block text-sm font-medium text-slate-300 mb-3">Formato do Vídeo</label>
            <div className="flex flex-wrap gap-2">
              {videoAspectRatios.map(ratio => (
                <button
                  key={ratio.id}
                  type="button"
                  onClick={() => onVideoAspectRatioChange(ratio.id)}
                  className={`flex-1 text-sm font-semibold p-2 rounded-md transition-all duration-200 ${videoAspectRatio === ratio.id
                    ? 'bg-teal-600 text-white shadow-md'
                    : 'bg-black/20 hover:bg-black/40 text-slate-300'
                    }`}
                >
                  {ratio.label}
                </button>
              ))}
            </div>
          </div>
          <div className="bg-black/20 p-4 rounded-lg border border-white/10">
            <label htmlFor="music-style" className="block text-sm font-medium text-slate-300 mb-2">
              Estilo da Música de Fundo
            </label>
            <select
              id="music-style"
              value={videoBackgroundMusic}
              onChange={(e) => onVideoBackgroundMusicChange(e.target.value)}
              className="w-full bg-black/30 border border-white/20 rounded-lg p-2 text-sm text-white focus:ring-1 focus:ring-teal-500 focus:border-teal-500"
            >
              {musicStyles.map(style => (
                <option key={style.id} value={style.id}>{style.label}</option>
              ))}
            </select>
          </div>
        </div>
      )}

      {(contentType === ContentType.Instagram || contentType === ContentType.Carousel) && (
        <div className="space-y-4 animate-fade-in">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Usar suas imagens (Opcional)
            </label>
            <div className="mt-2 flex justify-center rounded-lg border border-dashed border-white/25 px-6 py-10 bg-black/20">
              <div className="text-center">
                <IconImage className="mx-auto h-12 w-12 text-gray-500" />
                <div className="mt-4 flex text-sm leading-6 text-gray-400">
                  <label
                    htmlFor="file-upload"
                    className="relative cursor-pointer rounded-md font-semibold text-teal-400 focus-within:outline-none focus-within:ring-2 focus-within:ring-teal-600 focus-within:ring-offset-2 focus-within:ring-offset-gray-900 hover:text-teal-300"
                  >
                    <span>Carregue seus arquivos</span>
                    <input id="file-upload" name="file-upload" type="file" className="sr-only" multiple accept="image/png, image/jpeg, image/webp" onChange={handleFileChange} />
                  </label>
                  <p className="pl-1">ou arraste e solte</p>
                </div>
                <p className="text-xs leading-5 text-gray-400">PNG, JPG, WEBP até 10MB</p>
              </div>
            </div>
            {userImagePreviews.length > 0 && (
              <div className="mt-4">
                <p className="text-xs text-slate-400 mb-2">{contentType === ContentType.Carousel ? `Isso criará um carrossel de ${userImagePreviews.length} slides.` : 'A IA irá gerar uma legenda para esta imagem.'}</p>
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
                  {userImagePreviews.map((preview, index) => (
                    <div key={index} className="relative group">
                      <img src={preview} alt={`Preview ${index}`} className="w-full aspect-square object-cover rounded-md" />
                      <button
                        type="button"
                        onClick={() => handleRemoveImage(index)}
                        className="absolute top-1 right-1 bg-black/60 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <IconXMark className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Art Direction is now automatic - text is always included in prompts */}
    </div>
  );
};

export default FormatStep;