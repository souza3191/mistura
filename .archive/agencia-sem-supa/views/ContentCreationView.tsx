import React, { useState, useEffect, useCallback } from 'react';
// FIX: Import `GeneratedVisualAsset` type to resolve TypeScript error.
import { Company, ContentType, FullGenerationResult, GeneratedContent, LastRequest, Persona, TrendingTopic, VideoScriptContent, ViralVideoPrompt, GeneratedInstagramContent, GeneratedCarouselContent, GeneratedBlogPostContent, GeneratedViralVideo, GeneratedReelContent, HistoryItem, GeneratedVisualAsset, TextBlock } from '../types';
// FIX: Import `fetchTrendingTopics` to resolve 'Cannot find name' error.
import { generateContentAndImage, generateReelVideo, generateVideoFromPrompt, correctTextOnImage, fetchTrendingTopics } from '../services/apiService';
import { addHistory, getHistory, deleteHistory, getPersonas, addPersona, deletePersona, addCreation, getHistoryItem } from '../services/databaseService';

import CompanyProfile from '../components/CompanyProfile';
import StrategyStep from '../components/StrategyStep';
import FormatStep from '../components/FormatStep';
import EditorStep from '../components/EditorStep';
import LoadingSpinner from '../components/LoadingSpinner';
import HistoryPanel from '../components/HistoryPanel';
import TextCorrectionModal from '../components/TextCorrectionModal';
import { IconArchiveBox, IconSparkles } from '../components/Icon';

interface ContentCreationViewProps {
  activeCompany: Company;
  onUpdateCompany: (updates: Partial<Company>) => void;
  onImageChange: (file: File | null) => void;
  brandImagePreview: string | null;
  shouldApplyLogo: boolean;
  onShouldApplyLogoChange: (shouldApply: boolean) => void;
}

type Step = 'profile' | 'strategy' | 'format' | 'editor';

// Helper to extract a title from a generation result for quick display.
const getTitleFromResult = (result: FullGenerationResult): string => {
    const content = result.content;
    if (!content) return "Conteúdo sem título";

    switch (content.type) {
        case ContentType.Instagram:
            return (content as GeneratedInstagramContent).content.headline?.text || (content as GeneratedInstagramContent).content.legenda.substring(0, 50) + '...';
        case ContentType.Carousel:
            const carousel = content as GeneratedCarouselContent;
            return carousel.content.slides[0]?.title || carousel.content.legenda_final.substring(0, 50) + '...';
        case ContentType.Blog:
            return (content as GeneratedBlogPostContent).content.title;
        case ContentType.Reel:
            return (content as GeneratedReelContent).script.title;
        case ContentType.ViralVideo:
            return (content as GeneratedViralVideo).content.concept;
        case ContentType.VisualAsset:
            return (content as GeneratedVisualAsset).options.texts.title || 'Arte Visual Sem Título';
        default:
            return "Conteúdo Gerado";
    }
};

const ContentCreationView: React.FC<ContentCreationViewProps> = ({
  activeCompany, onUpdateCompany, onImageChange, brandImagePreview, shouldApplyLogo, onShouldApplyLogoChange
}) => {
  const [activeTab, setActiveTab] = useState<Step>('profile');
  const [isLoading, setIsLoading] = useState(false);

  // Strategy Step State
  const [topic, setTopic] = useState('');
  const [trendingTopics, setTrendingTopics] = useState<TrendingTopic[]>([]);
  const [isFetchingTopics, setIsFetchingTopics] = useState(false);
  const [topicsError, setTopicsError] = useState<string | null>(null);
  const [personas, setPersonas] = useState<Persona[]>([]);
  const [selectedPersonaId, setSelectedPersonaId] = useState('default');

  // Format Step State
  const [contentType, setContentType] = useState<ContentType>(ContentType.Instagram);
  const [addImageText, setAddImageText] = useState(false);
  const [imageStylePrompt, setImageStylePrompt] = useState('');
  const [userImages, setUserImages] = useState<File[]>([]);
  const [userImagePreviews, setUserImagePreviews] = useState<string[]>([]);
  const [videoDuration, setVideoDuration] = useState(10);
  const [videoAspectRatio, setVideoAspectRatio] = useState<'9:16' | '16:9'>('9:16');
  const [videoBackgroundMusic, setVideoBackgroundMusic] = useState('Uplifting Corporate');

  // Result State
  const [result, setResult] = useState<FullGenerationResult | null>(null);
  const [generationError, setGenerationError] = useState<string | null>(null);
  const [lastRequest, setLastRequest] = useState<LastRequest | null>(null);

  // Child Component Loading States
  const [isReplacingImage, setIsReplacingImage] = useState<{ index: number | null, status: boolean }>({ index: null, status: false });
  const [isGeneratingVideo, setIsGeneratingVideo] = useState(false);
  const [isGeneratingViralVideoPart, setIsGeneratingViralVideoPart] = useState<{ index: number | null, status: boolean }>({ index: null, status: false });
  
  // History State
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  
  useEffect(() => {
    const previews = userImages.map(file => URL.createObjectURL(file));
    setUserImagePreviews(previews);
    return () => {
      previews.forEach(url => URL.revokeObjectURL(url));
    };
  }, [userImages]);
  
  const loadPersonasAndHistory = useCallback(async () => {
      if(activeCompany) {
          const [fetchedPersonas, fetchedHistory] = await Promise.all([
            getPersonas(activeCompany.id),
            getHistory(activeCompany.id),
          ]);
          setPersonas(fetchedPersonas);
          setHistory(fetchedHistory);
      }
  }, [activeCompany]);

  useEffect(() => {
    loadPersonasAndHistory();
  }, [loadPersonasAndHistory]);

  const handleAddPersona = async (name: string, description: string) => {
    if(activeCompany){
        await addPersona({ company_id: activeCompany.id, name, description });
        await loadPersonasAndHistory();
    }
  };

  const handleDeletePersona = async (id: string) => {
      await deletePersona(id);
      await loadPersonasAndHistory();
  };

  const handleFetchTrendingTopics = async () => {
    setIsFetchingTopics(true);
    setTopicsError(null);
    try {
      const topics = await fetchTrendingTopics(activeCompany.description);
      setTrendingTopics(topics);
    } catch (err) {
      setTopicsError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsFetchingTopics(false);
    }
  };
  
  const handleGenerate = async (regenerate = false) => {
    setIsLoading(true);
    setActiveTab('profile'); // Visually reset to show loading screen
    setGenerationError(null);

    const request: LastRequest = regenerate && lastRequest ? lastRequest : {
        contentType, topic, addImageText, imageStylePrompt, userImagesCount: userImages.length, videoDuration, videoAspectRatio, videoBackgroundMusic
    };
    setLastRequest(request);

    try {
        const userImagesBase64 = await Promise.all(
            userImages.map(file => new Promise<{ data: string; mimeType: string }>((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = () => resolve({ data: (reader.result as string).split(',')[1], mimeType: file.type });
                reader.onerror = error => reject(error);
                reader.readAsDataURL(file);
            }))
        );

        const selectedPersona = personas.find(p => p.id === selectedPersonaId);
        
        const { result: genResult, totalSize } = await generateContentAndImage(
            request.contentType, activeCompany.description, request.videoDuration!, request.videoAspectRatio!, request.videoBackgroundMusic!,
            activeCompany.brand_image, shouldApplyLogo, request.topic, request.addImageText,
            userImagesBase64, request.imageStylePrompt!, selectedPersona?.description, activeCompany.knowledge_base
        );
        
        // 1. Save full result to creations (gallery) to get an ID
        const newCreation = await addCreation(activeCompany.id, genResult, totalSize);

        // 2. Generate a title for the history entry
        const title = getTitleFromResult(genResult);
        
        // 3. Save a lightweight, referenced entry to the history
        const newHistoryItemSummary = await addHistory({
            company_id: activeCompany.id,
            timestamp: new Date().toISOString(),
            request,
            creation_id: newCreation.id, // Link to the full content in the gallery
            title,
        });
        
        setHistory(prev => [newHistoryItemSummary, ...prev]);
        setResult(genResult);
        setActiveTab('editor');

    } catch (err) {
      setGenerationError(err instanceof Error ? err.message : 'An unknown error occurred');
      setActiveTab('format'); // Go back to format step on error
    } finally {
        setIsLoading(false);
    }
  };

  const handleStartOver = () => {
    setTopic('');
    setResult(null);
    setLastRequest(null);
    setUserImages([]);
    setActiveTab('profile');
  };
  
  const handleContentChange = (updatedContent: GeneratedContent) => {
      if (result) {
          setResult({ ...result, content: updatedContent });
      }
  };

  const handleDeleteHistory = async (id: string) => {
      await deleteHistory(id);
      setHistory(prev => prev.filter(item => item.id !== id));
  };
  
  const handleLoadHistory = async (id: string) => {
      try {
          setIsHistoryOpen(false);
          setIsLoading(true);
          setActiveTab('profile'); // Show loading screen

          const item = await getHistoryItem(id);

          if (item.result) {
              setResult(item.result);
              setLastRequest(item.request);
              setTopic(item.request.topic || '');
              setContentType(item.request.contentType || ContentType.Instagram);
              setActiveTab('editor');
          } else {
              throw new Error("Item de histórico carregado está incompleto ou corrompido.");
          }
      } catch(err) {
          setGenerationError((err as Error).message);
          setActiveTab('profile');
      } finally {
          setIsLoading(false);
      }
  };
  
  const handleImageUpdate = (newImageUrl: string, index?: number) => {
      if (!result?.content) return;
      
      const newResult = JSON.parse(JSON.stringify(result)); // Deep clone to avoid mutation issues
      
      if (newResult.content.type === ContentType.Instagram && index === undefined) {
          (newResult.content as GeneratedInstagramContent).imageUrl = newImageUrl;
      } else if (newResult.content.type === ContentType.Carousel && index !== undefined) {
          (newResult.content as GeneratedCarouselContent).imageUrls[index] = newImageUrl;
      } else if (newResult.content.type === ContentType.Blog && index !== undefined) {
          if (index === 0) {
              (newResult.content as GeneratedBlogPostContent).bannerImageUrl = newImageUrl;
          } else {
              (newResult.content as GeneratedBlogPostContent).bodyImageUrls[index - 1] = newImageUrl;
          }
      } else if (newResult.content.type === ContentType.VisualAsset) {
          (newResult.content as GeneratedVisualAsset).imageUrl = newImageUrl;
      }
      setResult(newResult);
  };

  const handleReplaceImageWithUpload = async (file: File, index?: number) => {
    if (!result?.content) return;
    setIsReplacingImage({ index: index ?? 0, status: true });
    
    const reader = new FileReader();
    reader.onloadend = () => {
        const newImageUrl = reader.result as string;
        handleImageUpdate(newImageUrl, index);
        setIsReplacingImage({ index: null, status: false });
    };
    reader.onerror = () => {
        alert("Falha ao ler o arquivo de imagem.");
        setIsReplacingImage({ index: null, status: false });
    };
    reader.readAsDataURL(file);
  };
  
  const handleGenerateReelVideo = async (script: VideoScriptContent) => {
      setIsGeneratingVideo(true);
      try {
          const videoUrl = await generateReelVideo(script);
          setResult(prev => prev ? ({ ...prev, content: { ...(prev.content as GeneratedReelContent), videoUrl } }) : prev);
      } catch (e) {
          alert(`Erro ao gerar o vídeo: ${(e as Error).message}`);
      } finally {
          setIsGeneratingVideo(false);
      }
  };

  const handleGenerateViralVideoPart = async (prompt: string, index: number) => {
      setIsGeneratingViralVideoPart({ index, status: true });
      try {
          const videoUrl = await generateVideoFromPrompt(prompt);
          setResult(prev => {
              if (prev && prev.content?.type === ContentType.ViralVideo) {
                  const newContent = JSON.parse(JSON.stringify(prev.content)) as GeneratedViralVideo;
                  newContent.videos[index] = { url: videoUrl, status: 'done', error: null };
                  return { ...prev, content: newContent };
              }
              return prev;
          });
      } catch (e) {
          setResult(prev => {
              if (prev && prev.content?.type === ContentType.ViralVideo) {
                  const newContent = JSON.parse(JSON.stringify(prev.content)) as GeneratedViralVideo;
                  newContent.videos[index] = { url: null, status: 'error', error: (e as Error).message };
                  return { ...prev, content: newContent };
              }
              return prev;
          });
      } finally {
          setIsGeneratingViralVideoPart({ index: null, status: false });
      }
  };

  const renderContent = () => {
    if (isLoading) {
      return <div className="min-h-[50vh] flex items-center justify-center"><LoadingSpinner message="Sua agência de IA está trabalhando..." progress={50} /></div>;
    }
    
    switch(activeTab) {
      case 'profile':
        return <CompanyProfile 
                activeCompany={activeCompany}
                onUpdateCompany={onUpdateCompany}
                onImageChange={onImageChange}
                brandImagePreview={brandImagePreview}
                shouldApplyLogo={shouldApplyLogo}
                onShouldApplyLogoChange={onShouldApplyLogoChange}
                showSaveButton={true}
                personas={personas}
                onAddPersona={handleAddPersona}
                onDeletePersona={handleDeletePersona}
               />;
      case 'strategy':
        return <StrategyStep 
                    activeCompany={activeCompany}
                    topic={topic} 
                    onTopicChange={setTopic}
                    trendingTopics={trendingTopics}
                    isFetchingTopics={isFetchingTopics}
                    topicsError={topicsError}
                    onFetchTrendingTopics={handleFetchTrendingTopics}
                    personas={personas}
                    selectedPersonaId={selectedPersonaId}
                    onSelectedPersonaIdChange={setSelectedPersonaId}
                    contentType={contentType}
                />;
      case 'format':
        return <FormatStep
                    contentType={contentType} onContentTypeChange={setContentType}
                    addImageText={addImageText} onAddImageTextChange={setAddImageText}
                    imageStylePrompt={imageStylePrompt} onImageStylePromptChange={setImageStylePrompt}
                    userImages={userImages} onUserImagesChange={setUserImages}
                    userImagePreviews={userImagePreviews}
                    videoDuration={videoDuration} onVideoDurationChange={setVideoDuration}
                    videoAspectRatio={videoAspectRatio} onVideoAspectRatioChange={setVideoAspectRatio}
                    videoBackgroundMusic={videoBackgroundMusic} onVideoBackgroundMusicChange={setVideoBackgroundMusic}
                />;
      case 'editor':
        return result ? <EditorStep 
                            result={result} 
                            onRegenerate={() => handleGenerate(true)}
                            onStartOver={handleStartOver}
                            companyDescription={activeCompany.description}
                            socialHandle={activeCompany.social_handle}
                            onImageUpdate={handleImageUpdate}
                            // FIX: Pass the correct function to the onReplaceImageWithUpload prop.
                            onReplaceImageWithUpload={handleReplaceImageWithUpload}
                            isReplacingImage={isReplacingImage}
                            onContentChange={handleContentChange}
                            onGenerateVideo={handleGenerateReelVideo}
                            isGeneratingVideo={isGeneratingVideo}
                            isGeneratingViralVideoPart={isGeneratingViralVideoPart}
                        /> : <div className="text-center p-8">Nenhum conteúdo para editar. Volte para a aba 'Formato' para começar.</div>;
      default: return null;
    }
  };
  
  const TABS = [
    { id: 'profile', label: 'Briefing' },
    { id: 'strategy', label: 'Estratégia' },
    { id: 'format', label: 'Formato' },
    { id: 'editor', label: 'Editor' },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      <header className="flex justify-between items-center">
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-teal-400 to-cyan-500 text-transparent bg-clip-text mb-2">Geração de Conteúdo</h1>
          <p className="text-slate-400 text-lg">Crie posts, artigos e vídeos para suas redes sociais.</p>
        </div>
        <button onClick={() => setIsHistoryOpen(true)} className="flex items-center gap-2 text-sm bg-white/10 hover:bg-white/20 text-slate-200 font-semibold py-2 px-4 rounded-lg transition-colors">
            <IconArchiveBox className="w-4 h-4" />
            Histórico
        </button>
      </header>
      
      <div className="border-b border-white/10 mb-6">
        <nav className="-mb-px flex space-x-6" aria-label="Tabs">
          {TABS.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as Step)}
              disabled={tab.id === 'editor' && !result}
              className={`
                whitespace-nowrap py-4 px-1 border-b-2 font-semibold text-base transition-colors
                ${activeTab === tab.id 
                  ? 'border-teal-500 text-teal-400' 
                  : 'border-transparent text-slate-400 hover:border-slate-300 hover:text-slate-300'
                }
                ${tab.id === 'editor' && !result ? 'cursor-not-allowed opacity-50' : ''}
              `}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      <div className="bg-white/5 backdrop-blur-xl p-6 rounded-2xl shadow-2xl border border-white/10">
        {renderContent()}
      </div>

      {generationError && (
          <div className="p-4 bg-red-900/30 text-red-300 border border-red-700 rounded-lg">
              <strong>Erro na Geração:</strong> {generationError}
          </div>
      )}

      {activeTab === 'format' && !isLoading && (
        <div className="flex justify-end items-center mt-6">
          <button onClick={() => handleGenerate(false)} disabled={isLoading} className="bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700 text-white font-bold py-3 px-8 rounded-lg text-lg flex items-center gap-2 disabled:opacity-50">
              <IconSparkles className="w-5 h-5"/>
              Gerar Conteúdo com IA
          </button>
        </div>
      )}
      <HistoryPanel 
        isOpen={isHistoryOpen} 
        onClose={() => setIsHistoryOpen(false)} 
        history={history} 
        onLoad={handleLoadHistory} 
        onDelete={handleDeleteHistory}
      />
    </div>
  );
};

export default ContentCreationView;
