import React from 'react';
import CreationWizardView from '../views/CreationWizardView';
import MediaGalleryView from '../views/MediaGalleryView';
import BrandKitView from '../views/BrandKitView';
import EnsaioFotograficoView from '../views/EnsaioFotograficoView';
import VisualStudioView from '../views/VisualStudioView';
import CanvaEditor from '../views/CanvaEditor';
import { EditorV2 } from './EditorV2/EditorV2';
import DashboardView from '../views/DashboardView';
import CalculatorView from '../views/CalculatorView';
import UsageDashboardView from '../views/UsageDashboardView'; // Import New View
import type { Company, HistoryItem, GeneratedLogo, WizardState, TrendingTopic, View, Persona, ToastMessage } from '../types';

export interface WorkspaceProps {
  activeView: View;
  setActiveView: (view: View) => void;

  // Brand Kit Props
  trgProfile: Company;
  onUpdateProfile: (updatedProfile: Partial<Company>) => void;
  onImageChange: (file: File | null) => void;
  brandImagePreview: string | null;
  shouldApplyLogo: boolean;
  onShouldApplyLogoChange: (should: boolean) => void;
  shouldApplyHandle: boolean;
  onShouldApplyHandleChange: (should: boolean) => void;
  personas: Persona[];
  onAddPersona: (persona: Omit<Persona, 'id'>) => void;
  onUpdatePersona: (persona: Persona) => void;
  onDeletePersona: (id: string) => void;

  // History Props
  history: HistoryItem[];

  // Logo Generator Props
  generatedLogo: GeneratedLogo[];
  isGeneratingLogo: boolean;
  logoError: string | null;
  onGenerateLogo: (brandMessage: string, logoName: string) => void;
  onSelectLogo: (logo: GeneratedLogo) => void;

  // Ensaio Fotográfico Props
  isGeneratingPortrait: boolean;
  portraitError: string | null;
  onGeneratePortrait: (base64Image: { data: string, mimeType: string }, prompt: string, count: number, aspectRatio: string) => Promise<{ images: { imageUrl: string, prompt: string }[], error?: string }>;
  onStartPhotoshootFromGalleryImage: (imageUrl: string, prompt: string | undefined) => void;
  initialPhotoshootImage: { imageUrl: string; prompt?: string | undefined; } | null;
  onClearInitialPhotoshootImage: () => void;

  // Creation Wizard Props
  wizardState: WizardState;
  onWizardStateChange: (newState: Partial<WizardState>) => void;
  onGenerateContent: () => Promise<void>;
  onStartNewCreation: () => void;
  trendingTopics: TrendingTopic[];
  isFetchingTopics: boolean;
  topicsError: string | null;
  onFetchTrendingTopics: () => void;
  onRegenerateImage: (prompt: string, index: number) => void;
  onReplaceImageWithUpload: (file: File, index: number) => void;

  // Studio related
  imageToEdit: string | null;
  textToEdit?: string | null;
  onSetImageToEdit: (imageUrl: string, text?: string, index?: number) => void;
  carouselImagesToEdit?: string[] | null;
  carouselTextsToEdit?: string[] | null;
  onSetCarouselToEdit?: (imageUrls: string[], texts: string[]) => void;
  onSaveEdits?: (editedImageDataUrl: string, carouselIndex?: number) => void;
  onBackFromStudio?: () => void;

  // App-wide props
  showToast: (message: string, type?: 'success' | 'error') => void;
}


const Workspace: React.FC<WorkspaceProps> = (props) => {
  const { activeView } = props;

  const renderView = () => {
    switch (activeView) {
      case 'dashboard':
        return <DashboardView setActiveView={props.setActiveView} onStartNewCreation={props.onStartNewCreation} />;
      case 'brand_kit':
        return <BrandKitView
          profile={props.trgProfile}
          onUpdateProfile={props.onUpdateProfile}
          onImageChange={props.onImageChange}
          brandImagePreview={props.brandImagePreview}
          shouldApplyLogo={props.shouldApplyLogo}
          onShouldApplyLogoChange={props.onShouldApplyLogoChange}
          shouldApplyHandle={props.shouldApplyHandle}
          onShouldApplyHandleChange={props.onShouldApplyHandleChange}
          personas={props.personas}
          onAddPersona={props.onAddPersona}
          onUpdatePersona={props.onUpdatePersona}
          onDeletePersona={props.onDeletePersona}
          onGenerateLogo={props.onGenerateLogo}
          isGeneratingLogo={props.isGeneratingLogo}
          generatedLogo={props.generatedLogo}
          logoError={props.logoError}
          onSelectLogo={props.onSelectLogo}
          onEditInStudio={props.onSetImageToEdit}
        />;
      case 'media_gallery':
        return <MediaGalleryView
          history={props.history}
          onSetImageToEdit={props.onSetImageToEdit}
          onStartPhotoshootFromGalleryImage={props.onStartPhotoshootFromGalleryImage}
          companyName={props.trgProfile.name}
        />;
      case 'ensaio_fotografico':
        return <EnsaioFotograficoView
          onGenerate={props.onGeneratePortrait}
          showToast={props.showToast}
          initialImage={props.initialPhotoshootImage}
          onClearInitialImage={props.onClearInitialPhotoshootImage}
        />;
      case 'visual_studio':
        return <VisualStudioView
          imageUrl={props.imageToEdit}
          onFinish={props.onStartNewCreation}
        />;
      case 'canva_editor':
        return <EditorV2
          imageUrl={props.imageToEdit}
          initialText={props.textToEdit || undefined}
          initialLogoUrl={props.shouldApplyLogo && props.trgProfile.brandImage ? props.trgProfile.brandImage.data : undefined}
          initialHandle={props.shouldApplyHandle ? props.trgProfile.socialHandle : undefined}
          onSave={(dataUrl) => {
            if (props.onSaveEdits) {
              props.onSaveEdits(dataUrl);
            }
            if (props.onBackFromStudio) {
              props.onBackFromStudio();
            }
          }}
          onCancel={props.onBackFromStudio || props.onStartNewCreation}
        />;
      case 'calculator':
        return <CalculatorView />;
      case 'usage_dashboard':
        return <UsageDashboardView onBack={() => props.setActiveView('dashboard')} />;
      case 'creation_wizard':
      default:
        return <CreationWizardView
          wizardState={props.wizardState}
          onWizardStateChange={props.onWizardStateChange}
          onGenerateContent={props.onGenerateContent}
          onStartNewCreation={props.onStartNewCreation}
          trendingTopics={props.trendingTopics}
          isFetchingTopics={props.isFetchingTopics}
          topicsError={props.topicsError}
          onFetchTrendingTopics={props.onFetchTrendingTopics}
          companyProfile={props.trgProfile}
          onUpdateProfile={props.onUpdateProfile}
          personas={props.personas}
          setActiveView={props.setActiveView}
          onSetImageToEdit={props.onSetImageToEdit}
          onSetCarouselToEdit={props.onSetCarouselToEdit}
          onRegenerateImage={props.onRegenerateImage}
          onReplaceImageWithUpload={props.onReplaceImageWithUpload}
        />;
    }
  };

  return (
    <div className="p-4 sm:p-8">
      {renderView()}
    </div>
  );
};

export default Workspace;