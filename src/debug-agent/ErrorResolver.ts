export interface ResolutionTip {
    title: string;
    action: string;
}

export const COMMON_ERRORS: Record<string, ResolutionTip> = {
    "Failed to fetch": {
        title: "Erro de Rede (API Offline)",
        action: "Verifique se o seu backend está rodando ou se a URL da API no arquivo .env está correta."
    },
    "is not a function": {
        title: "Erro de Tipo (TypeError)",
        action: "Você está tentando chamar algo que não existe. Verifique se a variável foi inicializada corretamente antes do uso."
    },
    "Cannot read property": {
        title: "Acesso a Propriedade Nula",
        action: "Use o encadeamento opcional (Ex: data?.property) ou verifique se os dados da API já chegaram."
    },
    "objects are not valid as a React child": {
        title: "Erro de Renderização",
        action: "Você está tentando renderizar um objeto diretamente no JSX. Use JSON.stringify(obj) ou acesse uma propriedade específica (obj.name)."
    }
};

export const getResolution = (message: string): ResolutionTip | null => {
    for (const key in COMMON_ERRORS) {
        if (message.includes(key)) {
            return COMMON_ERRORS[key];
        }
    }
    return null;
};
