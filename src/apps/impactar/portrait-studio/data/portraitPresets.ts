import { PortraitCategory } from '../types/portraitTypes';

export const portraitCategories: PortraitCategory[] = [
    {
        id: 'professional',
        title: 'Ensaios Profissionais',
        icon: '👔',
        description: 'Retratos profissionais para consultório e perfil',
        presets: [
            {
                id: 'headshot-acolhedor',
                title: 'Headshot Acolhedor',
                icon: '👤',
                prompt: "Headshot profissional de terapeuta em um consultório sereno e bem iluminado. Fundo com estante de livros e plantas desfocadas (bokeh). Sorriso suave e olhar que transmite confiança e tranquilidade.",
                category: 'professional'
            },
            {
                id: 'conexao-empatica',
                title: 'Conexão Empática',
                icon: '👂',
                prompt: "Close-up do/da terapeuta, perfil ligeiramente virado como se estivesse ouvindo um paciente (fora de quadro). Expressão de profunda empatia e concentração. Iluminação suave de janela destacando um olhar acolhedor.",
                category: 'professional'
            },
            {
                id: 'sessao-individual',
                title: 'Sessão Individual',
                icon: '🗣️',
                prompt: "Terapeuta em uma poltrona confortável, inclinado(a) levemente para a frente em um gesto de engajamento, ouvindo um paciente (visível de costas). O ambiente é um consultório elegante, com luz natural, transmitindo um espaço seguro.",
                category: 'professional'
            },
            {
                id: 'anotando-insights',
                title: 'Anotando Insights',
                icon: '✍️',
                prompt: "Terapeuta sentado(a) em sua mesa, fazendo anotações em um caderno com uma expressão pensativa. Foco nas mãos e no olhar concentrado. Transmite profissionalismo e dedicação.",
                category: 'professional'
            },
            {
                id: 'postura-confiante',
                title: 'Postura Confiante',
                icon: '🕴️',
                prompt: "Retrato de corpo inteiro ou três quartos, em pé no consultório com braços cruzados e um sorriso amigável. Fundo organizado e acolhedor, transmitindo segurança e profissionalismo.",
                category: 'professional'
            }
        ]
    },
    {
        id: 'online',
        title: 'Atendimento Online',
        icon: '💻',
        description: 'Retratos para atendimento digital e teleterapia',
        presets: [
            {
                id: 'foco-camera',
                title: 'Foco na Câmera',
                icon: '📷',
                prompt: "Foto de terapeuta em um home office bem arrumado, olhando diretamente para a câmera como se estivesse em uma videochamada. Fone de ouvido profissional, sorriso empático. A tela do laptop ilumina suavemente o rosto.",
                category: 'professional'
            },
            {
                id: 'escuta-online',
                title: 'Escuta Ativa Online',
                icon: '🎧',
                prompt: "Terapeuta visto de lado, olhando para a tela do laptop (fora de quadro) com uma expressão de escuta atenta. Uma xícara de chá ou café ao lado. Ambiente calmo e profissional.",
                category: 'professional'
            },
            {
                id: 'interacao-tela',
                title: 'Interação na Tela',
                icon: '🙌',
                prompt: "Terapeuta gesticulando com as mãos de forma acolhedora enquanto fala com a tela. Expressão engajada e positiva. Fundo com elementos que transmitem serenidade, como uma planta ou obra de arte.",
                category: 'professional'
            },
            {
                id: 'headshot-perfil',
                title: 'Headshot para Perfil',
                icon: '🖼️',
                prompt: "Headshot otimizado para perfis online (LinkedIn, Doctoralia). Fundo neutro e caseiro, iluminação de ring light para um visual profissional e claro. Olhar direto e amigável.",
                category: 'professional'
            }
        ]
    },
    {
        id: 'social',
        title: 'Redes Sociais',
        icon: '📱',
        description: 'Imagens de alto impacto que param o feed',
        presets: [
            {
                id: 'momento-aha',
                title: 'Momento "Aha!"',
                icon: '💡',
                prompt: "Retrato cinematográfico de terapeuta com expressão de insight profundo, olhando para cima com um sorriso genuíno de descoberta. ILUMINAÇÃO: Rim light dourado criando halo luminoso ao redor da cabeça, luz principal suave de 45° destacando o rosto. FUNDO: Gradiente vibrante de roxo profundo para azul elétrico (purple #6B46C1 to electric blue #3B82F6), completamente desfocado (f/1.4). COMPOSIÇÃO: Regra dos terços, terapeuta posicionado no terço direito olhando para o espaço negativo à esquerda. ESTILO: Fotografia editorial de alta moda, cores saturadas, contraste alto. Ultra-realista, 8K, profundidade de campo rasa.",
                category: 'casual'
            },
            {
                id: 'acolhimento',
                title: 'Acolhimento Magnético',
                icon: '🤗',
                prompt: "Close-up dramático de terapeuta com mãos estendidas em direção à câmera em gesto de convite caloroso. ILUMINAÇÃO: Backlight intenso criando silhueta parcial nas mãos, luz frontal suave preenchendo o rosto com expressão acolhedora. FUNDO: Tons quentes de laranja e coral (#FF6B6B, #FFA07A) com bokeh circular vibrante de luzes desfocadas. COMPOSIÇÃO: Mãos em primeiro plano ocupando 40% do frame (foco seletivo), rosto levemente desfocado atrás transmitindo emoção. PALETA: Cores quentes e convidativas. ESTILO: Fotografia publicitária premium, textura de pele detalhada, iluminação de produto. Hiperdetalhada, foco cinematográfico.",
                category: 'casual'
            },
            {
                id: 'reflexao',
                title: 'Reflexão Golden Hour',
                icon: '🤔',
                prompt: "Retrato lateral de terapeuta olhando pela janela durante golden hour com expressão serena e contemplativa. ILUMINAÇÃO: Luz dourada natural da janela (golden hour) criando sombras suaves e destacando contornos faciais, rim light natural. FUNDO: Janela com cortina translúcida criando bokeh suave, tons de âmbar e dourado (#FFD700, #FFA500). COMPOSIÇÃO: Perfil de 3/4, terapeuta no terço esquerdo olhando para a luz à direita, criando tensão visual. ATMOSFERA: Cinematográfica, nostálgica, introspectiva. ESTILO: Fotografia de filme Kodak Portra 400, grão sutil, cores quentes e orgânicas. 8K, foco nítido nos olhos.",
                category: 'casual'
            },
            {
                id: 'comunicacao-clara',
                title: 'Comunicação Vibrante',
                icon: '🗣️',
                prompt: "Retrato dinâmico de terapeuta falando diretamente para a câmera com gesto expressivo das mãos, transmitindo energia e clareza. ILUMINAÇÃO: Setup de 3 pontos profissional - key light de softbox, fill light suave, hair light criando separação. FUNDO: Gradiente vibrante de verde esmeralda para turquesa (#10B981 to #06B6D4), completamente desfocado. COMPOSIÇÃO: Enquadramento médio (busto), terapeuta centralizado com leve inclinação para criar dinamismo, mãos em movimento capturadas com nitidez. CORES: Paleta complementar vibrante (roupa em tons neutros contrastando com fundo colorido). ESTILO: Fotografia de campanha publicitária, cores saturadas, contraste médio-alto. Ultra-realista, 8K.",
                category: 'casual'
            },
            {
                id: 'jornada-terapeutica',
                title: 'Jornada ao Amanhecer',
                icon: '🚶‍♀️',
                prompt: "Foto cinematográfica de terapeuta caminhando em ambiente natural ao amanhecer, visto de costas ou perfil lateral. ILUMINAÇÃO: Luz do nascer do sol criando silhueta parcial, raios de luz atravessando névoa ou árvores (god rays), tons de rosa e laranja (#FF6B9D, #FFA500). FUNDO: Caminho natural (parque, trilha, praia) com bokeh de vegetação ou água, profundidade de campo rasa (f/2.8). COMPOSIÇÃO: Terapeuta no terço inferior direito caminhando para a esquerda, criando movimento e narrativa visual. ATMOSFERA: Esperançosa, inspiradora, transformadora. ESTILO: Fotografia de documentário cinematográfico, cores naturais saturadas, contraste suave. 8K, foco nítido na silhueta.",
                category: 'conceptual'
            },
            {
                id: 'energia-positiva',
                title: 'Energia Positiva',
                icon: '⚡',
                prompt: "Retrato vibrante de terapeuta com expressão radiante de alegria e energia, sorriso genuíno e olhar direto para a câmera. ILUMINAÇÃO: High-key lighting com múltiplas fontes de luz suave criando ambiente luminoso e energético, sem sombras duras. FUNDO: Amarelo vibrante (#FBBF24) ou gradiente de amarelo para laranja (#FBBF24 to #F97316), completamente desfocado. COMPOSIÇÃO: Headshot próximo, terapeuta centralizado, expressão capturada no momento de risada genuína. PALETA: Cores quentes e vibrantes, alta saturação. ESTILO: Fotografia de lifestyle editorial, cores pop, contraste médio. Ultra-realista, 8K, foco nos olhos brilhantes.",
                category: 'casual'
            },
            {
                id: 'contraste-dramatico',
                title: 'Contraste Dramático',
                icon: '🎭',
                prompt: "Retrato de alto contraste de terapeuta com iluminação dramática, metade do rosto iluminado e metade em sombra. ILUMINAÇÃO: Single light source de 90° (side lighting) criando split lighting dramático, sem fill light. FUNDO: Preto absoluto (#000000) ou azul marinho profundo (#0F172A). COMPOSIÇÃO: Perfil de 3/4, terapeuta no centro com expressão serena e confiante, olhar penetrante. ATMOSFERA: Misteriosa, profunda, introspectiva. ESTILO: Fotografia de retrato clássico Rembrandt, preto e branco ou low-key color, contraste extremo. 8K, textura de pele hiperdetalhada.",
                category: 'editorial'
            },
            {
                id: 'minimalista-impactante',
                title: 'Minimalista Impactante',
                icon: '✨',
                prompt: "Retrato minimalista de terapeuta contra fundo de cor sólida vibrante, com composição limpa e impactante. ILUMINAÇÃO: Flat lighting uniforme sem sombras, iluminação de estúdio profissional. FUNDO: Cor sólida vibrante - escolher entre: rosa choque (#EC4899), verde menta (#10B981), azul royal (#3B82F6), ou coral (#FF6B6B). COMPOSIÇÃO: Terapeuta centralizado, postura confiante, expressão serena, roupas em cores complementares ao fundo. ESTILO: Fotografia editorial minimalista nórdica, cores saturadas, sem texturas, ultra-limpo. 8K, foco absoluto, sem bokeh.",
                category: 'editorial'
            }
        ]
    },
    {
        id: 'conceptual',
        title: 'Conceitual & Storytelling',
        icon: '🎭',
        description: 'Imagens simbólicas e narrativas',
        presets: [
            {
                id: 'chave-transformacao',
                title: 'A Chave da Transformação',
                icon: '🔑',
                prompt: "Close-up focado nas mãos do/da terapeuta oferecendo gentilmente uma chave ornamentada e antiga para o espectador. O fundo é um espaço suavemente desfocado, quente e convidativo. Diretor de fotografia: Use uma lente 50mm f/1.4 para criar uma profundidade de campo muito rasa. A iluminação deve ser suave, estilo Rembrandt, destacando a textura das mãos e da chave. O clima é esperançoso e simbólico. Ultra-realista, 8K, detalhes fotorrealistas.",
                category: 'conceptual'
            },
            {
                id: 'labirinto-mente',
                title: 'O Labirinto da Mente',
                icon: '🧠',
                prompt: "Plano geral do/da terapeuta parado(a) calmamente na entrada de um labirinto de sebes estilizado e ensolarado, olhando pensativamente para o caminho. É um farol de calma em um ambiente complexo. Diretor de fotografia: Fotografia em filme Kodak Portra 400 para uma sensação natural e cinematográfica. Use uma lente de 35mm para capturar a escala. Iluminação da hora dourada lançando longas sombras. A imagem deve evocar introspecção e orientação. Hiperdetalhada, foco nítido.",
                category: 'conceptual'
            },
            {
                id: 'desatando-nos',
                title: 'Desatando os Nós',
                icon: '🪢',
                prompt: "Foto macro das mãos do/da terapeuta desatando pacientemente um nó complexo de uma corda bonita e grossa. O foco está inteiramente nas mãos e na corda, com o fundo completamente fora de foco. Diretor de fotografia: Lente Canon RF 100mm f/2.8L Macro. A iluminação precisa ser precisa, vindo do lado para enfatizar a textura da corda e os detalhes finos das mãos. Metáfora para resolver questões complexas. Iluminação de estúdio profissional, hiper-realista.",
                category: 'conceptual'
            },
            {
                id: 'sementes-crescimento',
                title: 'Sementes do Crescimento',
                icon: '🌱',
                prompt: "Mãos do/da terapeuta segurando terra com um pequeno e vibrante broto verde emergindo. A foto é fechada, com terra sob as unhas para autenticidade. Diretor de fotografia: Luz natural da manhã filtrando por uma janela. O foco é extremamente nítido no broto. A paleta de cores geral é terrosa e orgânica. Transmite cuidado e potencial. Fotografia com uma câmera de médio formato de alta resolução como uma Hasselblad.",
                category: 'conceptual'
            },
            {
                id: 'reflexo-autoconhecimento',
                title: 'Reflexo e Autoconhecimento',
                icon: '💧',
                prompt: "O/A terapeuta está diante de um corpo de água limpo e moderno (como uma piscina de borda infinita calma ou um lago parado), com seu reflexo perfeitamente espelhado, olhando para o próprio reflexo com uma expressão serena. Diretor de fotografia: Use um filtro polarizador para controlar o reflexo. Luz do final da tarde. A composição deve seguir a regra dos terços, criando uma sensação de equilíbrio e paz. A água deve ser como um espelho. Física e reflexo da água ultra-realistas.",
                category: 'conceptual'
            }
        ]
    },
    {
        id: 'advanced',
        title: 'Avançado (Image-to-Image)',
        icon: '🍌',
        description: 'Transformações e edições com IA usando imagem de referência',
        presets: [
            {
                id: 'headshot-executivo',
                title: 'Headshot Executivo Moderno',
                icon: '👤',
                prompt: "em estilo headshot profissional, com iluminação de estúdio suave e uniforme. Mantenha as características faciais, mas ajuste as roupas para um blazer de alfaiataria (cor: azul marinho ou cinza) e mude o fundo para um escritório moderno e desfocado. A expressão deve ser confiante e serena. Qualidade 8K.",
                category: 'editorial'
            },
            {
                id: 'retrato-confianca-natural',
                title: 'Retrato de Confiança (Luz Natural)',
                icon: '🪟',
                prompt: "em um ambiente de consultório. O sujeito está sentado ao lado de uma janela, com luz suave da tarde (soft afternoon sunlight) que entra, criando sombras suaves no rosto. O fundo deve ser minimalista, transmitindo tranquilidade e conforto.",
                category: 'editorial'
            },
            {
                id: 'retrato-lideranca',
                title: 'Retrato de Liderança (Corpo Inteiro/8K)',
                icon: '🕴️',
                prompt: "em foto de corpo inteiro. O terapeuta está em pé em um escritório moderno com luz do sol entrando pela janela, criando um ambiente luminoso e vibrante. A foto deve ter um toque de fotojornalismo, com cores ricas e profundas, em 8K.",
                category: 'editorial'
            },
            {
                id: 'retrato-lateral',
                title: 'Retrato Lateral Clássico (Profundidade)',
                icon: '🎭',
                prompt: "em um perfil lateral (side profile) em uma sala com iluminação dramática. Use um único feixe de luz lateral (single beam of light coming from the side) para destacar os contornos do rosto. O fundo é escuro, para criar profundidade e emoção.",
                category: 'editorial'
            },
            {
                id: 'estilo-minimalista',
                title: 'Estilo Editorial Minimalista (Nórdico)',
                icon: '✨',
                prompt: "em estilo editorial minimalista nórdico: o fundo deve ser branco absoluto, com iluminação natural difusa (sem sombras marcadas). A roupa deve ser simples e premium (ex: lã merino), reforçando a simplicidade sofisticada.",
                category: 'editorial'
            }
        ]
    }
];

// Predefined poses for customization
export const portraitPoses = [
    { id: 'pose-crossed-arms', name: 'Braços Cruzados', icon: '🕴️', prompt: 'com os braços cruzados de forma confiante' },
    { id: 'pose-listening', name: 'Ouvindo', icon: '👂', prompt: 'inclinado(a) para a frente, ouvindo atentamente um paciente (fora de quadro)' },
    { id: 'pose-annotating', name: 'Anotando', icon: '✍️', prompt: 'sentado(a) em uma mesa, fazendo anotações em um caderno com uma expressão pensativa' },
    { id: 'pose-welcoming', name: 'Acolhendo', icon: '🤗', prompt: 'com as mãos estendidas em direção à câmera, em um gesto de convite' },
    { id: 'pose-thinking', name: 'Refletindo', icon: '🤔', prompt: 'olhando pela janela com uma expressão pensativa e serena' },
    { id: 'pose-speaking', name: 'Falando', icon: '🗣️', prompt: 'falando diretamente para a câmera com uma expressão clara e confiante' },
];

// Predefined environments for customization
export const portraitEnvironments = [
    { id: 'env-office', name: 'Consultório Moderno', icon: '🛋️', prompt: 'em um consultório moderno, sereno e bem iluminado, com estantes de livros e plantas ao fundo' },
    { id: 'env-online', name: 'Atendimento Online', icon: '💻', prompt: 'em um home office profissional, sentado(a) em frente a um laptop' },
    { id: 'env-library', name: 'Biblioteca', icon: '📚', prompt: 'em uma biblioteca aconchegante com poltronas de couro' },
    { id: 'env-nature', name: 'Natureza', icon: '🌳', prompt: 'em um ambiente natural, como um parque tranquilo ao amanhecer' },
    { id: 'env-cafe', name: 'Café', icon: '☕', prompt: 'em um café moderno e bem iluminado' },
    { id: 'env-studio', name: 'Estúdio', icon: '📸', prompt: 'em um estúdio fotográfico com fundo neutro' },
];

// Predefined expressions for customization
export const portraitExpressions = [
    { id: 'exp-smiling', name: 'Sorrindo', icon: '😊', prompt: 'um sorriso acolhedor e genuíno' },
    { id: 'exp-empathetic', name: 'Empático', icon: '😌', prompt: 'uma expressão de profunda empatia e concentração' },
    { id: 'exp-confident', name: 'Confiante', icon: '😎', prompt: 'um olhar direto que transmite confiança e tranquilidade' },
    { id: 'exp-serene', name: 'Sereno', icon: '🧘', prompt: 'uma expressão calma e serena' },
    { id: 'exp-insight', name: 'Insight', icon: '💡', prompt: 'uma expressão de "aha!", como se tivesse uma ideia brilhante' },
    { id: 'exp-happy', name: 'Feliz', icon: '😄', prompt: 'capturando um momento de risada espontânea' },
];