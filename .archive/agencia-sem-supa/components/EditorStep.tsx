import React from 'react';
import { FullGenerationResult, GeneratedContent, ContentType, TextBlock } from '../types';
import InstagramPreview from './InstagramPreview';
import CarouselPreview from './CarouselPreview';
import BlogPostPreview from './BlogPostPreview';
import VideoScriptPreview from './VideoScriptPreview';
import ViralVideoPreview from './ViralVideoPreview';
import VisualAssetPreview from './VisualAssetPreview';
import { IconArrowPath, IconArchiveBox, IconExternalLink, IconSparkles } from './Icon';

// Sub-componente para exibir o aviso de configuração necessária.
const ConfigurationRequired: React.FC<{ message: string }> = ({ message }) => {
  const mainMessage = message.replace('CONFIGURAÇÃO NECESSÁRIA: ', '');

  return (
    <div className="bg-yellow-900/20 border-2 border-dashed border-yellow-500/50 rounded-lg p-6 text-center animate-fade-in">
      <div className="flex justify-center mb-4">
        <div className="w-12 h-12 bg-yellow-500/20 rounded-full flex items-center justify-center">
            <IconSparkles className="w-6 h-6 text-yellow-400" />
        </div>
      </div>
      <h3 className="text-xl font-bold text-yellow-300 mb-2">Configuração Necessária</h3>
      <p className="text-yellow-200 text-sm max-w-md mx-auto mb-6">
        {mainMessage}
      </p>
      <a
        href="https://supabase.com/dashboard/project/_/storage/buckets"
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center justify-center gap-2 bg-yellow-500 hover:bg-yellow-600 text-slate-900 font-bold py-2 px-5 rounded-lg transition-colors text-sm"
      >
        <IconExternalLink className="w-4 h-4" />
        Abrir Painel do Supabase
      </a>
      <p className="text-xs text-yellow-400/70 mt-4">
        Você precisará fazer login na sua conta Supabase para acessar a página de configuração.
      </p>
    </div>
  );
};


interface EditorStepProps {
  result: FullGenerationResult;
  onRegenerate: () => void;
  onStartOver: () => void;
  companyDescription: string;
  socialHandle: string;
  // Props for image update/replacement
  onImageUpdate: (newImageUrl: string, index?: number) => void;
  onReplaceImageWithUpload: (file: File, index?: number) => void;
  isReplacingImage: { index: number | null, status: boolean };
  onContentChange: (updatedContent: GeneratedContent) => void;
  // Props for video generation
  onGenerateVideo: (script: any, index?: number) => void;
  isGeneratingVideo: boolean;
  isGeneratingViralVideoPart: { index: number | null; status: boolean };
}

const EditorStep: React.FC<EditorStepProps> = ({
  result,
  onRegenerate,
  onStartOver,
  companyDescription,
  socialHandle,
  onImageUpdate,
  onReplaceImageWithUpload,
  isReplacingImage,
  onContentChange,
  onGenerateVideo,
  isGeneratingVideo,
  isGeneratingViralVideoPart,
}) => {
  const { content } = result;

  // Verifica se existe um erro de configuração de bucket.
  let configError: string | null = null;
  if (content) {
      if ('imageError' in content && typeof content.imageError === 'string' && content.imageError.includes("CONFIGURAÇÃO NECESSÁRIA")) {
          configError = content.imageError;
      } else if ('bannerImageError' in content && typeof content.bannerImageError === 'string' && content.bannerImageError.includes("CONFIGURAÇÃO NECESSÁRIA")) {
          configError = content.bannerImageError;
      } else if ('imageErrors' in content && Array.isArray(content.imageErrors)) {
          const foundError = content.imageErrors.find(e => typeof e === 'string' && e.includes("CONFIGURAÇÃO NECESSÁRIA"));
          if (foundError) {
              configError = foundError;
          }
      }
  }


  const renderPreview = () => {
    if (!content) {
      return <p className="text-center text-slate-400">Nenhum conteúdo foi gerado.</p>;
    }
    switch (content.type) {
      case ContentType.Instagram:
        return <InstagramPreview 
                    post={content.content} 
                    imageUrl={content.imageUrl}
                    imageError={content.imageError}
                    companyDescription={companyDescription}
                    onImageUpdate={(newImageUrl) => onImageUpdate(newImageUrl, undefined)}
                    onReplaceImageWithUpload={(file) => onReplaceImageWithUpload(file, undefined)}
                    isReplacingImage={isReplacingImage.status}
                    onContentChange={(newContent) => onContentChange({ ...content, content: newContent})}
                />;
      case ContentType.Carousel:
        return <CarouselPreview
                    post={content.content}
                    imageUrls={content.imageUrls}
                    imageErrors={content.imageErrors}
                    companyDescription={companyDescription}
                    onImageUpdate={onImageUpdate}
                    onReplaceImageWithUpload={onReplaceImageWithUpload}
                    isReplacingImage={isReplacingImage}
                    onContentChange={(newContent) => onContentChange({ ...content, content: newContent})}
                />;
      case ContentType.Blog:
        return <BlogPostPreview
                    post={content.content}
                    bannerImageUrl={content.bannerImageUrl}
                    bannerImageError={content.bannerImageError}
                    bodyImageUrls={content.bodyImageUrls}
                    bodyImageErrors={content.bodyImageErrors}
                    companyDescription={companyDescription}
                    onImageUpdate={onImageUpdate}
                    onReplaceImageWithUpload={onReplaceImageWithUpload}
                    isReplacingImage={isReplacingImage}
                    onContentChange={(newContent) => onContentChange({ ...content, content: newContent})}
                />;
      case ContentType.Reel:
        return <VideoScriptPreview
                    script={content.script}
                    onGenerateVideo={onGenerateVideo}
                    onRegenerateScript={onRegenerate}
                    isGeneratingVideo={isGeneratingVideo}
                />;
      case ContentType.ViralVideo:
        return <ViralVideoPreview
                    content={content}
                    onGenerateVideo={(prompt, index) => onGenerateVideo(prompt, index)}
                    isGeneratingForIndex={isGeneratingViralVideoPart}
                    onRegenerate={onRegenerate}
                    companyDescription={companyDescription}
                />;

      case ContentType.VisualAsset:
          return <VisualAssetPreview asset={content} companyDescription={companyDescription} onImageUpdate={(newImageUrl) => onImageUpdate(newImageUrl, undefined)} />;
      default:
        return <p>Tipo de conteúdo não suportado para pré-visualização.</p>;
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            <div className="lg:col-span-2">
                {configError ? (
                    <ConfigurationRequired message={configError} />
                ) : (
                    renderPreview()
                )}
            </div>
            <div className="lg:col-span-1 space-y-6">
              <div className="p-4 bg-black/20 rounded-lg border border-white/10 space-y-3">
                  <p className="text-xs text-center text-slate-400">
                    Seu conteúdo foi salvo automaticamente na Galeria.
                  </p>
                  <button
                    onClick={onRegenerate}
                    className="w-full flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 text-slate-200 font-semibold py-2 px-4 rounded-lg transition-colors"
                  >
                      <IconArrowPath className="w-4 h-4" />
                      Gerar Novamente (com mesmas opções)
                  </button>
                  <button
                    onClick={onStartOver}
                    className="w-full text-center text-sm text-slate-400 hover:text-slate-200 py-2"
                  >
                      Começar do Zero
                  </button>
              </div>
            </div>
        </div>
    </div>
  );
};

export default EditorStep;