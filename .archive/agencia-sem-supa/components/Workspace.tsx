import React, { useState, useEffect, useCallback } from 'react';
import SettingsModal from './SettingsModal';
import type { Session } from '@supabase/supabase-js';
import Sidebar, { View } from './Sidebar';
import ContentCreationView from '../views/ContentCreationView';
import LogoGeneratorView from '../views/LogoGeneratorView';
import ContentStrategistView from '../views/ContentStrategistView';
import VisualStudioView from '../views/VisualStudioView';
import GalleryView from '../views/GalleryView';
import PhotoStudioView from '../views/PhotoStudioView';
import LoadingSpinner from './LoadingSpinner';
import { Company, PostingFrequency, GeneratedLogo, GeneratedContent, FullGenerationResult } from '../types';
import { getCompanyForUser, updateCompany } from '../services/databaseService';
// import { supabase } from '../services/supabase'; // Supabase desativado
import { generateVisualAsset, generateProfessionalPhotos } from '../services/apiService';

interface WorkspaceProps {
  session: Session | null; // Tornando a sessão opcional para modo desativado
}

const Workspace: React.FC<WorkspaceProps> = ({ session }) => {
  const [activeView, setActiveView] = useState<View>('content');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [activeCompany, setActiveCompany] = useState<Company | null>(null);
  const [brandImagePreview, setBrandImagePreview] = useState<string | null>(null);
  const [shouldApplyLogo, setShouldApplyLogo] = useState(false);

  // State for Strategist
  const [frequency, setFrequency] = useState<PostingFrequency>({
    instagramPostsPerWeek: 2,
    carouselPostsPerWeek: 1,
    blogPostsPerWeek: 1,
    reelsPerWeek: 1,
  });

  // State for Visual Studio
  const [vsIsLoading, setVsIsLoading] = useState(false);
  const [vsGeneratedContent, setVsGeneratedContent] = useState<GeneratedContent>(null);
  const [vsError, setVsError] = useState<string | null>(null);

  // State for Photo Studio
  const [psIsLoading, setPsIsLoading] = useState(false);
  const [psGeneratedPhotos, setPsGeneratedPhotos] = useState<(string | null)[]>([]);
  const [psError, setPsError] = useState<string | null>(null);


  const loadCompany = useCallback(async () => {
    const userId = session?.user?.id || 'mock-user-id';
    const company = await getCompanyForUser(userId);
    setActiveCompany(company);
    if (company?.brand_image) {
      setBrandImagePreview(`data:${company.brand_image.mimeType};base64,${company.brand_image.data}`);
    } else {
      setBrandImagePreview(null);
    }
    if (company?.settings?.postingFrequency) {
      setFrequency(company.settings.postingFrequency);
    }
    setShouldApplyLogo(!!company?.settings?.addImageText);
  }, [session]);

  useEffect(() => {
    loadCompany();
  }, [loadCompany]);

  const handleUpdateCompany = async (updates: Partial<Company>) => {
    if (activeCompany) {
      const updatedCompany = await updateCompany(activeCompany.id, updates);
      setActiveCompany(updatedCompany);
    }
  };

  const handleImageChange = (file: File | null) => {
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = (reader.result as string).split(',')[1];
        const mimeType = file.type;
        setBrandImagePreview(`data:${mimeType};base64,${base64String}`);
        handleUpdateCompany({ brand_image: { data: base64String, mimeType } });
      };
      reader.readAsDataURL(file);
    } else {
      setBrandImagePreview(null);
      setShouldApplyLogo(false);
      handleUpdateCompany({ brand_image: null });
    }
  };

  const handleSignOut = async () => {
    // await supabase.auth.signOut(); // Supabase desativado
    alert("Supabase está desativado. O logout não está funcional.");
  };

  const handleSelectLogo = async (logo: GeneratedLogo) => {
    try {
      const response = await fetch(logo.url);
      const blob = await response.blob();
      const reader = new FileReader();
      reader.readAsDataURL(blob);
      reader.onloadend = () => {
        const base64data = (reader.result as string).split(',')[1];
        const mimeType = blob.type;
        const brand_image = { data: base64data, mimeType };
        handleUpdateCompany({ brand_image });
        setBrandImagePreview(`data:${mimeType};base64,${base64data}`);
        setShouldApplyLogo(true);
        setActiveView('content');
        alert('Logo definido como a imagem da marca!');
      };
    } catch (error) {
      console.error("Failed to set logo as brand image:", error);
      alert("Falha ao selecionar o logo.");
    }
  };

  const handleFrequencyChange = (newFrequency: PostingFrequency) => {
    setFrequency(newFrequency);
    if (activeCompany) {
      const currentSettings = activeCompany.settings || {};
      const newSettings = { ...currentSettings, postingFrequency: newFrequency };
      handleUpdateCompany({ settings: newSettings });
    }
  };

  const handleGenerateFromStrategist = (contentType: any, options: { topic: string }) => {
    localStorage.setItem('strategistTopic', options.topic);
    localStorage.setItem('strategistContentType', contentType);
    setActiveView('content');
  };

  const handleLoadCreationFromGallery = (creationId: string) => {
    localStorage.setItem('creationToLoadId', creationId);
    setActiveView('content');
  };

  const handleGenerateVisualStudio = async (imageFile: File | null, options: any) => {
    setVsIsLoading(true);
    setVsError(null);
    setVsGeneratedContent(null);
    try {
      let baseImage = null;
      if (imageFile) {
        baseImage = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.readAsDataURL(imageFile);
          reader.onload = () => resolve({ data: (reader.result as string).split(',')[1], mimeType: imageFile.type });
          reader.onerror = error => reject(error);
        });
      }
      const result: FullGenerationResult = await generateVisualAsset(baseImage, options);
      setVsGeneratedContent(result.content);
    } catch (err) {
      setVsError(err instanceof Error ? err.message : 'An unknown error occurred');
    } finally {
      setVsIsLoading(false);
    }
  };

  const handleGeneratePhotos = async (referenceImageFile: File, profession: string, clothing: string, prompt: string) => {
    setPsIsLoading(true);
    setPsError(null);
    setPsGeneratedPhotos([]);
    try {
      const referenceImage = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(referenceImageFile);
        reader.onload = () => resolve({ data: (reader.result as string).split(',')[1], mimeType: referenceImageFile.type });
        reader.onerror = error => reject(error);
      });
      const photos = await generateProfessionalPhotos(referenceImage as any, profession, clothing, prompt);
      setPsGeneratedPhotos(photos);
    } catch (err) {
      setPsError(err instanceof Error ? err.message : 'An unknown error occurred');
    } finally {
      setPsIsLoading(false);
    }
  };

  const renderView = () => {
    if (!activeCompany) {
      return <div className="flex items-center justify-center h-full"><LoadingSpinner message="Carregando perfil da empresa..." progress={100} /></div>;
    }

    switch (activeView) {
      case 'logo':
        return <LogoGeneratorView activeCompany={activeCompany} onSelectLogo={handleSelectLogo} />;
      case 'strategist':
        return <ContentStrategistView
          activeCompany={activeCompany}
          frequency={frequency}
          onFrequencyChange={handleFrequencyChange}
          onGenerate={handleGenerateFromStrategist}
          isLoading={false}
        />;
      case 'visual_studio':
        return <VisualStudioView
          companyDescription={activeCompany.description}
          onGenerate={handleGenerateVisualStudio}
          isLoading={vsIsLoading}
          generatedContent={vsGeneratedContent}
          error={vsError}
        />;
      case 'gallery':
        return <GalleryView activeCompany={activeCompany} onLoad={handleLoadCreationFromGallery} />;
      case 'photo_studio':
        return <PhotoStudioView
          onGeneratePhotos={handleGeneratePhotos}
          generatedPhotos={psGeneratedPhotos}
          isLoading={psIsLoading}
          error={psError}
        />;
      case 'content':
      default:
        return (
          <ContentCreationView
            activeCompany={activeCompany}
            onUpdateCompany={handleUpdateCompany}
            onImageChange={handleImageChange}
            brandImagePreview={brandImagePreview}
            shouldApplyLogo={shouldApplyLogo}
            onShouldApplyLogoChange={setShouldApplyLogo}
          />
        );
    }
  };

  return (
    <div className="flex h-screen bg-slate-800 text-white font-sora relative">
      <Sidebar
        activeView={activeView}
        setActiveView={setActiveView}
        onSignOut={handleSignOut}
        onOpenSettings={() => setIsSettingsOpen(true)}
      />
      <main className="flex-1 overflow-y-auto p-4 sm:p-8">
        {renderView()}
      </main>

      <SettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
    </div>
  );
};

export default Workspace;