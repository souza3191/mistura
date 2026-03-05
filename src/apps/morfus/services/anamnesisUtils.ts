import { AnamnesisData } from '../types';

/**
 * Converte os dados da anamnese em texto legível para análise por IA
 * Organizado cronologicamente: Infância → Mental → Vida Atual → Emocional
 */
export const anamnesisToText = (data: AnamnesisData): string => {
    const lines: string[] = [];

    // ============================================================
    // DADOS PESSOAIS
    // ============================================================
    lines.push("╔══════════════════════════════════════════════════════════════╗");
    lines.push("║                    DADOS PESSOAIS                            ║");
    lines.push("╚══════════════════════════════════════════════════════════════╝");
    lines.push(`Nome: ${data.personal.name || 'Não informado'}`);
    if (data.personal.rg) lines.push(`RG: ${data.personal.rg}`);
    if (data.personal.cpf) lines.push(`CPF: ${data.personal.cpf}`);
    lines.push(`Data de Nascimento: ${data.personal.birthDate || 'Não informada'}`);
    lines.push(`Estado Civil: ${data.personal.civilState || 'Não informado'}`);
    if (data.personal.address) lines.push(`Endereço: ${data.personal.address}`);
    if (data.personal.phone) lines.push(`Telefone: ${data.personal.phone}`);
    if (data.personal.email) lines.push(`Email: ${data.personal.email}`);
    lines.push(`Profissão: ${data.personal.profession || 'Não informada'}`);
    lines.push("");
    lines.push("🎯 QUEIXA PRINCIPAL (O que trouxe o paciente até aqui):");
    lines.push(data.personal.complaint || 'Não informada');
    lines.push("");

    // ============================================================
    // FASE 1 - INFÂNCIA (Começa pelo passado - é a RAIZ de tudo)
    // ============================================================
    lines.push("╔══════════════════════════════════════════════════════════════╗");
    lines.push("║           FASE 01 - INFÂNCIA (A Raiz de Tudo)                ║");
    lines.push("╚══════════════════════════════════════════════════════════════╝");

    // Criação
    lines.push("\n📍 CRIAÇÃO:");
    lines.push(`Foi criado pelos pais: ${data.phase3.raisedByParents ? 'Sim' : 'Não'}`);

    // Relação com os Pais
    lines.push("\n📍 RELAÇÃO COM OS PAIS:");
    if (data.phase3.fatherDistancing) lines.push(`Relação com o PAI: ${data.phase3.fatherDistancing}`);
    if (data.phase3.motherDistancing) lines.push(`Relação com a MÃE: ${data.phase3.motherDistancing}`);
    if (data.phase3.parentsAggression) lines.push(`Pais eram agressivos? ${data.phase3.parentsAggression}`);
    lines.push(`Usavam bebidas ou drogas: ${data.phase3.parentsSubstanceAbuse ? 'Sim' : 'Não'}`);

    // Relacionamento entre os Pais
    lines.push("\n📍 RELACIONAMENTO ENTRE OS PAIS:");
    if (data.phase3.parentsRelationshipQuality) lines.push(`Qualidade do relacionamento dos pais: ${data.phase3.parentsRelationshipQuality}`);
    if (data.phase3.parentsPatternsRepetition) lines.push(`Explicação: ${data.phase3.parentsPatternsRepetition}`);
    if (data.phase3.parentsPatternsAvoidance) lines.push(`Aspectos que se repetem hoje: ${data.phase3.parentsPatternsAvoidance}`);
    if (data.phase3.relationshipBelief) lines.push(`Características que não quer repetir: ${data.phase3.relationshipBelief}`);

    // Infância
    lines.push("\n📍 INFÂNCIA:");
    if (data.phase3.forcedActivities) lines.push(`Era obrigado a fazer algo que desagradava: ${data.phase3.forcedActivities}`);
    if (data.phase3.childhoodHurts) lines.push(`O que magoou muito na infância: ${data.phase3.childhoodHurts}`);
    if (data.phase3.familyLosses) lines.push(`Perdas na infância: ${data.phase3.familyLosses}`);
    if (data.phase3.pastSadness) lines.push(`O que traz tristeza ao lembrar do passado: ${data.phase3.pastSadness}`);
    if (data.phase3.childhoodFears) lines.push(`Medos quando criança: ${data.phase3.childhoodFears}`);
    if (data.phase3.adolescence) lines.push(`Como foi a adolescência: ${data.phase3.adolescence}`);

    // Filosofia Familiar
    lines.push("\n📍 FILOSOFIA FAMILIAR (Crenças herdadas):");
    if (data.phase3.familyPhilosophy) {
        const phil = data.phase3.familyPhilosophy;
        if (phil.success) lines.push(`Filosofia sobre SUCESSO: ${phil.success}`);
        if (phil.money) lines.push(`Filosofia sobre DINHEIRO: ${phil.money}`);
        if (phil.love) lines.push(`Filosofia sobre AMOR: ${phil.love}`);
        if (phil.sex) lines.push(`Filosofia sobre SEXO: ${phil.sex}`);
    }

    // Amor e Pertencimento
    lines.push("\n📍 COMO DEVERIA AGIR PARA SER AMADO (Regra oculta):");
    if (data.phase3.goodChildConcept) lines.push(`O que era ser uma boa criança: ${data.phase3.goodChildConcept}`);
    if (data.phase3.loveCondition) lines.push(`Como deveria agir para ser amado: ${data.phase3.loveCondition}`);

    // Irmãos e Escola
    lines.push("\n📍 IRMÃOS E ESCOLA:");
    if (data.phase3.siblings) lines.push(`Irmãos e relação: ${data.phase3.siblings}`);
    if (data.phase3.introversion) lines.push(`Tipo de criança: ${data.phase3.introversion}`);
    if (data.phase3.schoolRelationships) lines.push(`Relacionamentos na escola: ${data.phase3.schoolRelationships}`);

    // Fato Marcante
    lines.push("\n⭐ FATO MARCANTE DA INFÂNCIA:");
    if (data.phase3.strikingEvent) lines.push(data.phase3.strikingEvent);
    lines.push("");

    // ============================================================
    // FASE 2 - MENTAL (Como pensa sobre si - formado pela infância)
    // ============================================================
    lines.push("╔══════════════════════════════════════════════════════════════╗");
    lines.push("║           FASE 02 - MENTAL (Como Pensa Sobre Si)             ║");
    lines.push("╚══════════════════════════════════════════════════════════════╝");

    lines.push("\n📍 PENSAMENTOS SOBRE:");
    if (data.phase2.selfThoughts) lines.push(`Si mesma(o): ${data.phase2.selfThoughts}`);
    if (data.phase2.appearanceThoughts) lines.push(`Aparência física: ${data.phase2.appearanceThoughts}`);
    if (data.phase2.professionalThoughts) lines.push(`Competência profissional: ${data.phase2.professionalThoughts}`);
    if (data.phase2.emotionalThoughts) lines.push(`Vida emocional: ${data.phase2.emotionalThoughts}`);
    if (data.phase2.sexualThoughts) lines.push(`Vida sexual: ${data.phase2.sexualThoughts}`);
    if (data.phase2.pastThoughts) lines.push(`Passado: ${data.phase2.pastThoughts}`);
    if (data.phase2.futureThoughts) lines.push(`Futuro: ${data.phase2.futureThoughts}`);

    lines.push("\n📍 VISÃO SOBRE SI:");
    if (data.phase2.selfVision) lines.push(data.phase2.selfVision);
    lines.push("");

    // ============================================================
    // FASE 3 - VIDA ATUAL (Situação presente)
    // ============================================================
    lines.push("╔══════════════════════════════════════════════════════════════╗");
    lines.push("║           FASE 03 - VIDA ATUAL (Situação Presente)           ║");
    lines.push("╚══════════════════════════════════════════════════════════════╝");

    // Relacionamentos
    lines.push("\n📍 RELACIONAMENTOS:");
    if (data.phase1.maritalDetails) lines.push(`Estado Civil Detalhado: ${data.phase1.maritalDetails}`);
    if (data.phase1.partnerRelationship) lines.push(`Relacionamento com parceiro(a): ${data.phase1.partnerRelationship}`);
    if (data.phase1.children) lines.push(`Filhos: ${data.phase1.children}`);
    if (data.phase1.homeEnvironment) lines.push(`Como se sente em casa: ${data.phase1.homeEnvironment}`);
    if (data.phase1.workEnvironment) lines.push(`Como se sente no trabalho: ${data.phase1.workEnvironment}`);

    // Pertencimento
    lines.push("\n📍 SENSO DE PERTENCIMENTO:");
    if (data.phase1.belonging) {
        lines.push(`Pertencimento Familiar: ${data.phase1.belonging.family ? 'Sim' : 'Não'} - ${data.phase1.belonging.familyReason || ''}`);
        lines.push(`Pertencimento Social: ${data.phase1.belonging.social ? 'Sim' : 'Não'} - ${data.phase1.belonging.socialReason || ''}`);
        lines.push(`Pertencimento Religioso: ${data.phase1.belonging.religious ? 'Sim' : 'Não'} - ${data.phase1.belonging.religiousReason || ''}`);
    }

    // Frustrações
    lines.push("\n📍 FRUSTRAÇÕES:");
    if (data.phase1.frustrations && Object.keys(data.phase1.frustrations).length > 0) {
        for (const [area, frustration] of Object.entries(data.phase1.frustrations)) {
            if (frustration) lines.push(`Frustração com ${area}: ${frustration}`);
        }
    }

    // Sexualidade
    lines.push("\n📍 SEXUALIDADE:");
    if (data.phase1.sexuality) {
        const sex = data.phase1.sexuality;
        if (sex.firstTime) lines.push(`Iniciou sexualidade com idade: ${sex.firstTime}`);
        if (sex.currentSatisfaction) lines.push(`Primeira vez foi: ${sex.currentSatisfaction}`);
        if (sex.problems) lines.push(`Problemas sexuais: ${sex.problems}`);
        if (sex.importance) lines.push(`Importância do sexo: ${sex.importance}`);
    }

    // Saúde e Hábitos
    lines.push("\n📍 SAÚDE E HÁBITOS:");
    if (data.phase1.healthAndHabits) {
        const habits = data.phase1.healthAndHabits;
        if (habits.traumas) lines.push(`⚠️ TRAUMAS: ${habits.traumas}`);
        if (habits.phobias) lines.push(`Fobias: ${habits.phobias}`);
        if (habits.fears) lines.push(`Medos: ${habits.fears}`);
        if (habits.drugs) lines.push(`Uso de drogas: ${habits.drugs}`);
        if (habits.headaches) lines.push(`Dores de cabeça: ${habits.headaches}`);
        if (habits.insomnia) lines.push(`Insônia: ${habits.insomnia}`);
        if (habits.suicidalThoughts) lines.push(`⚠️ IDEAÇÃO SUICIDA: ${habits.suicidalThoughts}`);
        if (habits.alcohol) lines.push(`Uso de álcool: ${habits.alcohol}`);
        lines.push(`Fumante: ${habits.smoking ? 'Sim' : 'Não'}`);
        if (habits.pregnancy) lines.push(`Gravidez: ${habits.pregnancy}`);
        if (habits.stressLevel) lines.push(`Nível de stress: ${habits.stressLevel}`);
        if (habits.medication) lines.push(`Medicação em uso: ${habits.medication}`);
        if (habits.previousTherapy) lines.push(`Terapia/Psiquiatra anterior: ${habits.previousTherapy}`);
    }

    // Vida Social
    lines.push("\n📍 VIDA SOCIAL:");
    if (data.phase1.social) {
        const social = data.phase1.social;
        if (social.friendsCount) lines.push(`Quantidade de amigos: ${social.friendsCount}`);
        if (social.hobbies) lines.push(`Passatempo preferido: ${social.hobbies}`);
        if (social.externalBelief) lines.push(`Crença que os outros têm sobre ela: ${social.externalBelief}`);
    }

    // Reflexões
    lines.push("\n📍 REFLEXÕES:");
    if (data.phase1.happiness) lines.push(`Se considera feliz: ${data.phase1.happiness}`);
    if (data.phase1.desiredChanges) lines.push(`O que gostaria de mudar em si: ${data.phase1.desiredChanges}`);
    if (data.phase1.lifeDefinition) lines.push(`Definição de vida em uma frase: ${data.phase1.lifeDefinition}`);
    lines.push("");

    // ============================================================
    // FASE 4 - EMOCIONAL (Estado emocional atual)
    // ============================================================
    lines.push("╔══════════════════════════════════════════════════════════════╗");
    lines.push("║           FASE 04 - EMOCIONAL (Estado Atual)                 ║");
    lines.push("╚══════════════════════════════════════════════════════════════╝");

    // Medos e Autopercepção
    lines.push("\n📍 MEDOS E AUTOPERCEPÇÃO:");
    if (data.phase4.currentFears) lines.push(`Maiores medos HOJE: ${data.phase4.currentFears}`);
    if (data.phase4.selfConcept) lines.push(`O que pensa a seu respeito: ${data.phase4.selfConcept}`);
    if (data.phase4.firstRelationship) lines.push(`Primeiro relacionamento amoroso: ${data.phase4.firstRelationship}`);

    // Papel na Vida
    lines.push("\n📍 PAPEL NA VIDA:");
    if (data.phase4.lifeRole) lines.push(`Papel que desempenha: ${data.phase4.lifeRole}`);
    if (data.phase4.secondaryGain) lines.push(`⚠️ GANHO SECUNDÁRIO: ${data.phase4.secondaryGain}`);
    if (data.phase4.guilt) lines.push(`Situações de vítima/Culpa: ${data.phase4.guilt}`);
    if (data.phase4.anger) lines.push(`Situações de responsável/Raiva: ${data.phase4.anger}`);

    // Personalidade
    lines.push("\n📍 PERSONALIDADE:");
    if (data.phase4.pressures) lines.push(`Preferência dominante/submisso: ${data.phase4.pressures}`);
    if (data.phase4.inferiority) lines.push(`Culpado pelos problemas/Inferioridade: ${data.phase4.inferiority}`);
    if (data.phase4.audacity) lines.push(`Atitude (audaciosa ou auto-protetora): ${data.phase4.audacity}`);

    // Mapa de Emoções (MUITO IMPORTANTE)
    lines.push("\n📍 MAPA EMOCIONAL (Intensidade de cada emoção):");
    if (data.phase4.emotionalMap && Object.keys(data.phase4.emotionalMap).length > 0) {
        const emotionsByIntensity: Record<string, string[]> = {
            'muita': [],
            'média': [],
            'pouca': [],
            'nenhuma': []
        };

        for (const [emotion, intensity] of Object.entries(data.phase4.emotionalMap)) {
            if (intensity && emotionsByIntensity[intensity]) {
                emotionsByIntensity[intensity].push(emotion);
            }
        }

        if (emotionsByIntensity['muita'].length > 0) {
            lines.push(`🔴 MUITA INTENSIDADE: ${emotionsByIntensity['muita'].join(', ')}`);
        }
        if (emotionsByIntensity['média'].length > 0) {
            lines.push(`🟡 MÉDIA INTENSIDADE: ${emotionsByIntensity['média'].join(', ')}`);
        }
        if (emotionsByIntensity['pouca'].length > 0) {
            lines.push(`🟢 POUCA INTENSIDADE: ${emotionsByIntensity['pouca'].join(', ')}`);
        }
        if (emotionsByIntensity['nenhuma'].length > 0) {
            lines.push(`⚪ NENHUMA: ${emotionsByIntensity['nenhuma'].join(', ')}`);
        }
    } else {
        lines.push("(Mapa emocional não preenchido)");
    }
    lines.push("");

    // ============================================================
    // FOTOS (Se houver)
    // ============================================================
    if (data.photos && data.photos.length > 0) {
        lines.push("╔══════════════════════════════════════════════════════════════╗");
        lines.push("║                    FOTOS ANEXADAS                            ║");
        lines.push("╚══════════════════════════════════════════════════════════════╝");
        lines.push(`Total de fotos anexadas: ${data.photos.length}`);
        lines.push("(As fotos serão analisadas separadamente na análise corporal)");
    }

    return lines.filter(line => line !== undefined && line !== null).join("\n");
};

/**
 * Retorna labels em português para campos da anamnese
 */
export const FIELD_LABELS: Record<string, string> = {
    // Personal
    name: "Nome",
    birthDate: "Data de Nascimento",
    civilState: "Estado Civil",
    address: "Endereço",
    phone: "Telefone",
    email: "Email",
    profession: "Profissão",
    complaint: "Queixa Principal",
    rg: "RG",
    cpf: "CPF",

    // Phase 1 (Vida Atual)
    maritalDetails: "Detalhes do Estado Civil",
    partnerRelationship: "Relacionamento com Parceiro(a)",
    children: "Filhos",
    homeEnvironment: "Ambiente em Casa",
    workEnvironment: "Ambiente de Trabalho",
    happiness: "Felicidade",
    desiredChanges: "Mudanças Desejadas",
    lifeDefinition: "Definição de Vida",

    // Phase 2 (Mental)
    selfThoughts: "Pensamentos sobre Si",
    appearanceThoughts: "Pensamentos sobre Aparência",
    professionalThoughts: "Pensamentos Profissionais",
    emotionalThoughts: "Pensamentos Emocionais",
    sexualThoughts: "Pensamentos Sexuais",
    futureThoughts: "Pensamentos sobre o Futuro",
    pastThoughts: "Pensamentos sobre o Passado",
    selfVision: "Visão sobre Si",

    // Phase 3 (Infância)
    raisedByParents: "Criado pelos Pais",
    fatherDistancing: "Relação com o Pai",
    motherDistancing: "Relação com a Mãe",
    parentsAggression: "Agressividade dos Pais",
    parentsSubstanceAbuse: "Pais Usavam Substâncias",
    parentsRelationshipQuality: "Qualidade do Relacionamento dos Pais",
    parentsPatternsRepetition: "Padrões que se Repetem",
    parentsPatternsAvoidance: "Padrões que Evita",
    relationshipBelief: "Crença sobre Relacionamentos",
    forcedActivities: "Atividades Forçadas",
    childhoodHurts: "Mágoas da Infância",
    familyLosses: "Perdas Familiares",
    pastSadness: "Tristeza do Passado",
    childhoodFears: "Medos da Infância",
    adolescence: "Adolescência",
    goodChildConcept: "Conceito de Bom Filho",
    loveCondition: "Condição para Ser Amado",
    siblings: "Irmãos",
    introversion: "Introversão/Extroversão",
    schoolRelationships: "Relacionamentos na Escola",
    strikingEvent: "Fato Marcante",

    // Phase 4 (Emocional)
    currentFears: "Medos Atuais",
    selfConcept: "Autoconceito",
    firstRelationship: "Primeiro Relacionamento",
    lifeRole: "Papel na Vida",
    secondaryGain: "Ganho Secundário",
    guilt: "Culpa",
    anger: "Raiva/Rancor",
    pressures: "Pressões",
    inferiority: "Inferioridade",
    audacity: "Audácia",
    emotionalMap: "Mapa Emocional",
};

/**
 * Títulos das fases (reorganizados cronologicamente)
 */
export const PHASE_TITLES: Record<string, string> = {
    personal: "Dados Pessoais",
    phase3: "Fase 1 - Infância",
    phase2: "Fase 2 - Mental",
    phase1: "Fase 3 - Vida Atual",
    phase4: "Fase 4 - Emocional",
};
