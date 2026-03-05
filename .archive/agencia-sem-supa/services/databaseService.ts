
// import { supabase } from './supabase'; // Supabase desativado
import { Company, HistoryItem, GeneratedLogo, CalendarSuggestion, TrendingTopic, FullGenerationResult, CreationItem, GeneratedContent, ContentType, GeneratedInstagramContent, GeneratedCarouselContent, GeneratedBlogPostContent, GeneratedVisualAsset, Persona, GeneratedReelContent, GeneratedViralVideo } from '../types';

/*
 * =============================================================================
 * MODO SUPABASE DESATIVADO
 * =============================================================================
 * Todas as funções de banco de dados foram mockadas para permitir que o app
 * funcione sem uma conexão com o Supabase. Os dados serão mantidos apenas
 * em memória durante a sessão e não serão persistidos.
 * Para reativar, descomente a importação do 'supabase' e o código original
 * em cada função.
 * =============================================================================
 */

// --- Estado Mockado em Memória ---

const MOCK_COMPANY: Company = {
    id: 'mock-company-id',
    user_id: 'mock-user-id',
    name: 'ClosetAI',
    description: 'A ClosetAI é a sua estilista pessoal de bolso movida por Inteligência Artificial. Nossa missão é transformar a maneira como as pessoas interagem com seus guarda-roupas. Ajudamos nossos usuários a digitalizar suas peças, descobrir novas combinações de looks com o que já possuem e fazer compras mais conscientes. Nosso público busca praticidade, estilo e sustentabilidade. O tom da marca é inovador, sofisticado, fashionista e acessível, focado em empoderar o usuário através da moda.',
    knowledge_base: `1. O Problema: A 'paralisia da escolha' ao se vestir, a sensação de "não tenho nada para vestir" mesmo com o armário cheio e o desperdício de roupas pouco usadas.
2. A Solução: Um ecossistema digital que digitaliza o guarda-roupa (upload de fotos + remoção de fundo automática) e usa IA Generativa para sugerir looks baseados na previsão do tempo, ocasião (trabalho, festa, date) e estilo pessoal.
3. Funcionalidades Principais:
   - Digitalização de Peças: Upload rápido e categorização automática (blusa, calça, sapato).
   - Gerador de Looks (Magic Style): "O que vestir para um casamento de dia?" A IA responde visualmente.
   - Planejador Semanal: Organize seus looks na agenda para economizar tempo nas manhãs.
   - Mala de Viagem Inteligente: Sugestões de cápsulas de roupas otimizadas para viagens.
   - Análise de Estilo: Relatórios sobre cores mais usadas e peças faltantes (gap analysis).
4. Diferenciais Competitivos: Tecnologia proprietária de recomendação de estilo, interface minimalista focada em UX, e foco em moda circular (usar o que já tem).
5. Hashtags do Nicho: #FashionTech #ModaConsciente #EstiloPessoal #ClosetInteligente #OOTD #LookDoDia #ArmarioCapsula #StylistVirtual`,
    social_handle: '@closetai.vip',
    brand_image: null,
    settings: {
        postingFrequency: {
            instagramPostsPerWeek: 4,
            carouselPostsPerWeek: 2,
            blogPostsPerWeek: 1,
            reelsPerWeek: 3,
        },
        addImageText: true,
    },
};
let localCompanyState: Company = { ...MOCK_COMPANY };
let localPersonas: Persona[] = [];

// --- Company Functions ---
export const getCompanyForUser = async (userId: string): Promise<Company | null> => {
    console.warn("MODO OFFLINE: Retornando empresa mockada.");
    return Promise.resolve(localCompanyState);
};

export const createCompany = async (userId: string, companyName: string): Promise<Company | null> => {
    console.warn("MODO OFFLINE: Mockando criação de empresa.");
    localCompanyState.name = companyName;
    return Promise.resolve(localCompanyState);
};

export const updateCompany = async (companyId: string, updates: Partial<Company>): Promise<Company> => {
    console.warn("MODO OFFLINE: Atualizando empresa mockada em memória.", updates);
    localCompanyState = { ...localCompanyState, ...updates };
    return Promise.resolve(localCompanyState);
};

// --- History Functions ---

export const getHistory = async (companyId: string): Promise<HistoryItem[]> => {
    console.warn("MODO OFFLINE: Histórico desativado.");
    return Promise.resolve([]);
};

export const getHistoryItem = async (id: string): Promise<HistoryItem> => {
    console.warn("MODO OFFLINE: Histórico desativado.");
    throw new Error("O histórico está desativado no modo offline.");
};

export const addHistory = async (item: { company_id: string; timestamp: string; request: any; creation_id: string; title: string; }): Promise<HistoryItem> => {
    console.warn("MODO OFFLINE: Não salvando no histórico.");
    // Retorna um item mockado para não quebrar o fluxo da UI
    return Promise.resolve({
        id: `mock-hist-${Date.now()}`,
        ...item
    } as HistoryItem);
};

export const deleteHistory = async (id: string): Promise<void> => {
    console.warn("MODO OFFLINE: Histórico desativado.");
    return Promise.resolve();
};

// --- Logo Functions ---
export const getLogos = async (companyId: string): Promise<GeneratedLogo[]> => {
    console.warn("MODO OFFLINE: Logos desativados.");
    return Promise.resolve([]);
};

export const addLogo = async (logo: Omit<GeneratedLogo, 'id'>): Promise<GeneratedLogo> => {
    console.warn("MODO OFFLINE: Não salvando logo.");
    return Promise.resolve({ ...logo, id: `mock-logo-${Date.now()}` });
};

// --- Calendar Functions ---
export const getCalendar = async (companyId: string): Promise<CalendarSuggestion[]> => {
    console.warn("MODO OFFLINE: Calendário desativado.");
    return Promise.resolve([]);
};

export const saveCalendar = async (companyId: string, suggestions: CalendarSuggestion[]): Promise<void> => {
    console.warn("MODO OFFLINE: Não salvando calendário.");
    return Promise.resolve();
};

// --- Trending Topics Functions ---
export const getTrendingTopics = async (companyId: string): Promise<TrendingTopic[]> => {
    console.warn("MODO OFFLINE: Tópicos em alta desativados.");
    return Promise.resolve([]);
};

export const saveTrendingTopics = async (companyId: string, topics: TrendingTopic[]): Promise<void> => {
    console.warn("MODO OFFLINE: Não salvando tópicos.");
    return Promise.resolve();
};

// --- Creations (Gallery) Functions ---
export const getCreations = async (companyId: string): Promise<CreationItem[]> => {
    console.warn("MODO OFFLINE: Galeria desativada.");
    return Promise.resolve([]);
};

export const addCreation = async (companyId: string, result: FullGenerationResult, size_bytes: number): Promise<CreationItem> => {
    console.warn("MODO OFFLINE: Não salvando na galeria.");
    // Retorna um item mockado para não quebrar o fluxo da UI
    return Promise.resolve({
        id: `mock-creation-${Date.now()}`,
        company_id: companyId,
        content: result,
        size_bytes,
        cost_brl: result.cost_brl,
        created_at: new Date().toISOString(),
    });
};

export const deleteCreation = async (id: string): Promise<void> => {
    console.warn("MODO OFFLINE: Galeria desativada.");
    return Promise.resolve();
};

// --- Persona Functions ---
export const getPersonas = async (companyId: string): Promise<Persona[]> => {
    console.warn("MODO OFFLINE: Retornando personas em memória.");
    return Promise.resolve(localPersonas);
};

export const addPersona = async (persona: Omit<Persona, 'id' | 'created_at'>): Promise<Persona> => {
    console.warn("MODO OFFLINE: Adicionando persona na memória.");
    const newPersona = {
        ...persona,
        id: `mock-persona-${Date.now()}`,
        created_at: new Date().toISOString(),
    };
    localPersonas.push(newPersona);
    return Promise.resolve(newPersona);
};

export const deletePersona = async (id: string): Promise<void> => {
    console.warn("MODO OFFLINE: Deletando persona da memória.");
    localPersonas = localPersonas.filter(p => p.id !== id);
    return Promise.resolve();
};
