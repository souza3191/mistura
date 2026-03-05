import React, { useState, FormEvent, useRef, useEffect } from 'react';
import { Company, Persona } from '../types';
import { IconImage, IconSparkles, IconXMark, IconArrowPath, IconCheck, IconUsers, IconTrash, IconArchiveBox } from './Icon';
import { analyzeProfileOrWebsite, generateCompanyDescription, generatePersona } from '../services/apiService';

interface CompanyProfileProps {
  activeCompany: Company | null;
  onUpdateCompany: (updatedCompany: Partial<Company>) => void;
  onImageChange: (file: File | null) => void;
  brandImagePreview: string | null;
  shouldApplyLogo: boolean;
  onShouldApplyLogoChange: (shouldApply: boolean) => void;
  showSaveButton?: boolean;
  personas: Persona[];
  onAddPersona: (name: string, description: string) => Promise<void>;
  onDeletePersona: (id: string) => Promise<void>;
}

const CompanyProfile: React.FC<CompanyProfileProps> = ({
    activeCompany,
    onUpdateCompany,
    onImageChange,
    brandImagePreview,
    shouldApplyLogo,
    onShouldApplyLogoChange,
    showSaveButton = true,
    personas,
    onAddPersona,
    onDeletePersona,
}) => {
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [profileUrl, setProfileUrl] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [briefingInputs, setBriefingInputs] = useState({ business: '', audience: '', unique: '', tone: 'Amigável' });

  const [isAnalyzingProfile, setIsAnalyzingProfile] = useState<boolean>(false);
  const [profileAnalysisError, setProfileAnalysisError] = useState<string | null>(null);
  const [isGeneratingDescription, setIsGeneratingDescription] = useState<boolean>(false);
  const [descriptionError, setDescriptionError] = useState<string | null>(null);

  // Persona form state
  const [personaName, setPersonaName] = useState('');
  const [personaDescription, setPersonaDescription] = useState('');
  const [isAddingPersona, setIsAddingPersona] = useState(false);
  const [isGeneratingPersona, setIsGeneratingPersona] = useState(false);
  
  // Local state for controlled inputs to prevent saving on every keystroke
  const [localDescription, setLocalDescription] = useState(activeCompany?.description || '');
  const [localKnowledgeBase, setLocalKnowledgeBase] = useState(activeCompany?.knowledge_base || '');

  // Sync local state if the company data is updated from parent
  useEffect(() => {
    if (activeCompany) {
      setLocalDescription(activeCompany.description || '');
      setLocalKnowledgeBase(activeCompany.knowledge_base || '');
    }
  }, [activeCompany]);

  const handleBlur = <K extends keyof Company>(field: K, value: Company[K]) => {
    if (activeCompany && activeCompany[field] !== value) {
      onUpdateCompany({ [field]: value } as Partial<Company>);
    }
  };

  const handleBriefingChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setBriefingInputs(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleGenerateBriefing = async () => {
    if (activeCompany) {
        setIsGeneratingDescription(true);
        setDescriptionError(null);
        try {
            const description = await generateCompanyDescription({ name: activeCompany.name, ...briefingInputs });
            // Update both local state and trigger save on blur logic by focusing and blurring an element
            setLocalDescription(description);
            onUpdateCompany({ description });
        } catch (err) {
            setDescriptionError(err instanceof Error ? err.message : 'An unknown error occurred');
        } finally {
            setIsGeneratingDescription(false);
        }
    }
  };

  const handleSave = async (e: FormEvent) => {
      e.preventDefault();
      // Manually trigger blur save for all fields before showing feedback
      handleBlur('description', localDescription);
      handleBlur('knowledge_base', localKnowledgeBase);

      setIsSaving(true);
      await new Promise(resolve => setTimeout(resolve, 750));
      setIsSaving(false);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 2000);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onImageChange(e.target.files[0]);
    }
  };
  
  const handleRemoveImage = () => {
    onImageChange(null);
    if(fileInputRef.current) {
        fileInputRef.current.value = "";
    }
  };

  const handleAnalysisClick = async () => {
      if (profileUrl.trim()) {
          setIsAnalyzingProfile(true);
          setProfileAnalysisError(null);
          try {
              const description = await analyzeProfileOrWebsite(profileUrl.trim());
              setLocalDescription(description);
              onUpdateCompany({ description });
          } catch (err) {
              setProfileAnalysisError(err instanceof Error ? err.message : 'An unknown error occurred');
          } finally {
              setIsAnalyzingProfile(false);
          }
      }
  };

  const handleAddPersonaSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!personaName.trim() || !personaDescription.trim()) return;
    setIsAddingPersona(true);
    await onAddPersona(personaName, personaDescription);
    setPersonaName('');
    setPersonaDescription('');
    setIsAddingPersona(false);
  };

  const handleGeneratePersona = async () => {
    if (!activeCompany || !isProfileComplete) return;
    setIsGeneratingPersona(true);
    try {
        const generatedPersonas = await generatePersona(activeCompany.description);
        await Promise.all(
            generatedPersonas.map(persona => onAddPersona(persona.name, persona.description))
        );
    } catch (error) {
        console.error("Failed to generate persona:", error);
        alert("Não foi possível gerar a persona. Verifique a descrição da sua empresa e tente novamente.");
    } finally {
        setIsGeneratingPersona(false);
    }
  };
  
  if (!activeCompany) {
      return (
          <div className="bg-white/5 backdrop-blur-xl p-6 rounded-2xl shadow-2xl border border-white/10 text-center">
              <p className="text-slate-400">Carregando perfil da empresa...</p>
          </div>
      );
  }

  const isProfileComplete = activeCompany.description && !activeCompany.description.startsWith("Bem-vindo(a) à");

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-slate-200">
        Perfil da Empresa: "{activeCompany.name}"
      </h2>
      
      <div className="space-y-6">
        <div className="p-4 bg-black/20 rounded-lg border border-white/10">
            <label htmlFor="profile-analyzer" className="block text-sm font-semibold text-slate-300 mb-2">
                Preenchimento Rápido com IA (Opção 1)
            </label>
            <p className="text-xs text-slate-400 mb-3">
                Cole o @ do Instagram ou o URL do site para a IA analisar e preencher o briefing abaixo.
            </p>
            <div className="flex gap-2">
                <input
                    id="profile-analyzer"
                    type="text"
                    value={profileUrl}
                    onChange={(e) => setProfileUrl(e.target.value)}
                    placeholder="@seu_instagram ou https://seusite.com"
                    className="flex-grow bg-black/20 border border-white/10 rounded-lg shadow-sm focus:ring-1 focus:ring-teal-500 focus:border-teal-500 text-white p-2 text-sm transition-colors duration-300"
                    disabled={isAnalyzingProfile}
                />
                <button
                    type="button"
                    onClick={handleAnalysisClick}
                    disabled={!profileUrl.trim() || isAnalyzingProfile}
                    className="flex items-center justify-center gap-2 bg-cyan-600 hover:bg-cyan-700 text-white font-semibold py-2 px-4 rounded-lg transition-all duration-300 text-sm shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {isAnalyzingProfile ? <IconArrowPath className="w-4 h-4 animate-spin"/> : <IconSparkles className="w-4 h-4"/>}
                    <span>Analisar</span>
                </button>
            </div>
            {profileAnalysisError && <p className="text-red-400 text-xs mt-2 px-1">{profileAnalysisError}</p>}
        </div>

        <div className="p-4 bg-black/20 rounded-lg border border-white/10">
            <label className="block text-sm font-semibold text-slate-300 mb-2">
                Briefing Guiado com IA (Opção 2)
            </label>
            <p className="text-xs text-slate-400 mb-3">
                Responda estas perguntas para a IA criar um perfil detalhado da sua empresa.
            </p>
            <div className="space-y-3">
                <textarea name="business" value={briefingInputs.business} onChange={handleBriefingChange} placeholder="O que sua empresa faz ou vende?" rows={2} className="w-full bg-black/30 border border-white/20 rounded-lg p-2 text-sm text-white focus:ring-1 focus:ring-teal-500 focus:border-teal-500"/>
                <textarea name="audience" value={briefingInputs.audience} onChange={handleBriefingChange} placeholder="Quem é seu público-alvo principal?" rows={2} className="w-full bg-black/30 border border-white/20 rounded-lg p-2 text-sm text-white focus:ring-1 focus:ring-teal-500 focus:border-teal-500"/>
                <textarea name="unique" value={briefingInputs.unique} onChange={handleBriefingChange} placeholder="O que torna seu negócio único ou especial?" rows={2} className="w-full bg-black/30 border border-white/20 rounded-lg p-2 text-sm text-white focus:ring-1 focus:ring-teal-500 focus:border-teal-500"/>
                <select name="tone" value={briefingInputs.tone} onChange={handleBriefingChange} className="w-full bg-black/30 border border-white/20 rounded-lg p-2 text-sm text-white focus:ring-1 focus:ring-teal-500 focus:border-teal-500">
                    <option>Amigável</option>
                    <option>Profissional</option>
                    <option>Inspirador</option>
                    <option>Divertido</option>
                    <option>Sofisticado</option>
                </select>
            </div>
            <button
                type="button"
                onClick={handleGenerateBriefing}
                disabled={isGeneratingDescription || !briefingInputs.business || !briefingInputs.audience || !briefingInputs.unique}
                className="mt-3 w-full flex items-center justify-center gap-2 bg-cyan-600 hover:bg-cyan-700 text-white font-semibold py-2 px-4 rounded-lg transition-all duration-300 text-sm shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
                {isGeneratingDescription ? <IconArrowPath className="w-4 h-4 animate-spin"/> : <IconSparkles className="w-4 h-4"/>}
                {isGeneratingDescription ? 'Gerando...' : 'Gerar Briefing Completo com IA'}
            </button>
            {descriptionError && <p className="text-red-400 text-xs mt-2 px-1">{descriptionError}</p>}
        </div>

        <form onSubmit={handleSave} className="space-y-6">
            <div>
                <label htmlFor="company-description" className="block text-lg font-semibold text-slate-200 mb-2">Descrição Completa da Empresa (Briefing)</label>
                 <p className="text-xs text-slate-400 mb-2">
                    Este é o cérebro da IA. Use uma das opções acima para gerá-lo ou edite diretamente aqui. Quanto mais detalhado, melhores serão os resultados.
                </p>
                <textarea
                id="company-description"
                rows={8}
                className="w-full bg-black/20 border border-white/10 rounded-lg shadow-sm focus:ring-2 focus:ring-teal-500 focus:border-teal-500 text-white p-3 transition-colors duration-300"
                placeholder="Ex: 'Somos a Café Astro, uma cafeteria artesanal em São Paulo...'"
                value={localDescription}
                onChange={(e) => setLocalDescription(e.target.value)}
                onBlur={() => handleBlur('description', localDescription)}
                required
                />
            </div>
            
            <div>
                <label htmlFor="knowledge-base" className="flex items-center gap-2 text-lg font-semibold text-slate-200 mb-2">
                    <IconArchiveBox className="w-5 h-5" />
                    Base de Conhecimento
                </label>
                 <p className="text-xs text-slate-400 mb-2">
                    Adicione informações adicionais, dados brutos, ou conteúdo que a IA deve usar como fonte principal para a criação de posts. Cole textos de PDFs, FAQs, detalhes de produtos, etc.
                </p>
                <textarea
                id="knowledge-base"
                rows={10}
                className="w-full bg-black/20 border border-white/10 rounded-lg shadow-sm focus:ring-2 focus:ring-teal-500 focus:border-teal-500 text-white p-3 transition-colors duration-300"
                placeholder="Cole aqui o conteúdo de um PDF, informações de produtos, artigos ou qualquer outro dado que a IA deva conhecer."
                value={localKnowledgeBase || ''}
                onChange={(e) => setLocalKnowledgeBase(e.target.value)}
                onBlur={() => handleBlur('knowledge_base', localKnowledgeBase)}
                />
            </div>

            <div className="p-4 bg-black/20 rounded-lg border border-white/10 space-y-4">
                <h3 className="text-lg font-semibold text-slate-200">Personas do Público-Alvo</h3>
                <p className="text-xs text-slate-400 mb-3">Crie personas para direcionar a IA a falar diretamente com segmentos específicos do seu público.</p>
                
                <div>
                    <button
                        type="button"
                        onClick={handleGeneratePersona}
                        disabled={isGeneratingPersona || isAddingPersona || !isProfileComplete}
                        className="w-full flex items-center justify-center gap-2 text-sm bg-cyan-600/50 hover:bg-cyan-600/70 text-slate-200 font-semibold py-2 px-3 rounded-lg transition-colors disabled:opacity-50"
                    >
                        {isGeneratingPersona ? <IconArrowPath className="w-4 h-4 animate-spin" /> : <IconSparkles className="w-4 h-4" />}
                        {isGeneratingPersona ? 'Analisando e Criando...' : 'Gerar Persona com IA'}
                    </button>
                    {!isProfileComplete && (
                        <p className="text-center text-xs text-yellow-400 mt-2">
                            Preencha a descrição da empresa para gerar uma persona automaticamente.
                        </p>
                    )}
                </div>

                <div className="space-y-3 max-h-60 overflow-y-auto pr-2">
                    {personas.length > 0 ? (
                        personas.map(persona => (
                            <div key={persona.id} className="bg-black/20 p-3 rounded-lg group relative">
                                <h4 className="font-bold text-slate-200 text-sm">{persona.name}</h4>
                                <p className="text-xs text-slate-400 mt-1 whitespace-pre-wrap">{persona.description}</p>
                                <button type="button" onClick={() => onDeletePersona(persona.id)} className="absolute top-2 right-2 text-slate-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <IconTrash className="w-4 h-4"/>
                                </button>
                            </div>
                        ))
                    ) : (
                         <div className="text-center text-slate-500 py-6">
                            <IconUsers className="w-8 h-8 mx-auto mb-2" />
                            <p className="text-sm">Nenhuma persona criada ainda.</p>
                        </div>
                    )}
                </div>

                <form onSubmit={handleAddPersonaSubmit} className="space-y-3 border-t border-white/10 pt-4">
                    <h4 className="text-md font-semibold text-slate-300">Adicionar Nova Persona (Manual)</h4>
                     <input
                        type="text"
                        value={personaName}
                        onChange={(e) => setPersonaName(e.target.value)}
                        placeholder="Nome da Persona (Ex: Jovem Empreendedor)"
                        required
                        className="w-full bg-black/30 border border-white/20 rounded-lg p-2 text-sm text-white focus:ring-1 focus:ring-teal-500"
                    />
                    <textarea
                        value={personaDescription}
                        onChange={(e) => setPersonaDescription(e.target.value)}
                        placeholder="Descrição detalhada (idade, dores, objetivos...)"
                        required
                        rows={4}
                        className="w-full bg-black/30 border border-white/20 rounded-lg p-2 text-sm text-white focus:ring-1 focus:ring-teal-500"
                    />
                    <button type="submit" disabled={isAddingPersona || !personaName.trim() || !personaDescription.trim()} className="w-full flex items-center justify-center gap-2 text-sm bg-teal-600/50 hover:bg-teal-600/70 text-slate-200 font-semibold py-2 px-3 rounded-lg transition-colors disabled:opacity-50">
                        {isAddingPersona ? <IconArrowPath className="w-4 h-4 animate-spin" /> : 'Salvar Persona'}
                    </button>
                </form>
            </div>

            <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Logo da Marca (Opcional)</label>
                <div className="flex items-center gap-3">
                <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    accept="image/png, image/jpeg, image/webp"
                    className="hidden"
                    id="image-upload"
                />
                <label htmlFor="image-upload" className="cursor-pointer flex-1 flex items-center justify-center gap-2 text-sm bg-white/10 hover:bg-white/20 text-slate-300 font-semibold py-3 px-3 rounded-lg transition-colors duration-300">
                    <IconImage className="w-4 h-4" />
                    {brandImagePreview ? 'Trocar Logo' : 'Subir Logo'}
                </label>
                {brandImagePreview && (
                    <div className="relative">
                    <img src={brandImagePreview} alt="Preview" className="w-12 h-12 rounded-lg object-cover" />
                    <button type="button" onClick={handleRemoveImage} className="absolute -top-1.5 -right-1.5 bg-red-600 hover:bg-red-700 rounded-full p-0.5 text-white shadow-lg">
                        <IconXMark className="w-3.5 h-3.5" />
                    </button>
                    </div>
                )}
                </div>
                <div className="mt-4">
                <label className="flex items-center gap-3 cursor-pointer">
                    <input
                    type="checkbox"
                    className="w-5 h-5 rounded text-teal-500 bg-black/30 border-white/20 focus:ring-teal-500 disabled:opacity-50 disabled:cursor-not-allowed"
                    checked={shouldApplyLogo}
                    onChange={(e) => onShouldApplyLogoChange(e.target.checked)}
                    disabled={!brandImagePreview}
                    />
                    <span className={`text-sm ${!brandImagePreview ? 'text-slate-500' : 'text-slate-200'}`}>
                    Inserir este logo nas imagens geradas
                    </span>
                </label>
                </div>
            </div>
            
            {showSaveButton && (
                <button
                type="submit"
                disabled={!localDescription.trim() || isSaving}
                className={`w-full flex items-center justify-center gap-2 font-bold py-3 px-4 rounded-lg transition-all duration-300 ease-in-out shadow-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-800 disabled:opacity-70 disabled:cursor-not-allowed disabled:shadow-none
                    ${saveSuccess 
                        ? 'bg-green-600 hover:bg-green-700 text-white shadow-green-500/30 ring-green-500' 
                        : 'bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700 text-white hover:shadow-teal-500/30 ring-teal-500'
                    }`}
                >
                    {isSaving && (
                        <>
                            <IconArrowPath className="w-5 h-5 animate-spin" />
                            Salvando...
                        </>
                    )}
                    {!isSaving && saveSuccess && (
                        <>
                            <IconCheck className="w-5 h-5" />
                            Salvo com Sucesso!
                        </>
                    )}
                    {!isSaving && !saveSuccess && (
                        'Salvar Perfil'
                    )}
                </button>
            )}
        </form>
      </div>
    </div>
  );
};

export default CompanyProfile;