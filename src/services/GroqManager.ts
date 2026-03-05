
interface GroqKey {
    id: string;
    key: string;
    label: string;
    usageCount: number;
    lastUsed: Date | null;
    isActive: boolean;
}

class GroqKeyManager {
    private keys: GroqKey[] = [];
    private currentIndex: number = 0;
    private STORAGE_KEY = 'groq_api_keys_pool';

    constructor() {
        this.loadKeys();
    }

    private loadKeys() {
        const saved = localStorage.getItem(this.STORAGE_KEY);
        if (saved) {
            try {
                this.keys = JSON.parse(saved);
            } catch (e) {
                this.keys = [];
            }
        }

        // Novas chaves para rotação conforme solicitado (carregadas de variáveis de ambiente)
        const systemKeys = [
            { id: 'sys_key_1', key: import.meta.env?.VITE_GROQ_API_KEY_1 || '', label: 'Chave Groq Rotativa 1' },
            { id: 'sys_key_2', key: import.meta.env?.VITE_GROQ_API_KEY_2 || '', label: 'Chave Groq Rotativa 2' },
            { id: 'sys_key_3', key: import.meta.env?.VITE_GROQ_API_KEY_3 || '', label: 'Chave Groq Rotativa 3' }
        ].filter(k => k.key); // Remove chaves vazias

        let keysModified = false;

        // Assegura que as chaves do sistema entrem caso ainda não estejam na lista
        systemKeys.forEach(sysKey => {
            if (!this.keys.find(k => k.key === sysKey.key)) {
                this.keys.push({
                    ...sysKey,
                    usageCount: 0,
                    lastUsed: null,
                    isActive: true
                });
                keysModified = true;
            }
        });

        // Remove chaves fixas antigas que já não valem (não armazenar no código)
        const oldKeys: string[] = []; // Chaves antigas removidas - usar variáveis de ambiente
        const initialLength = this.keys.length;
        this.keys = this.keys.filter(k => !oldKeys.includes(k.key));

        if (keysModified || this.keys.length !== initialLength) {
            this.saveKeys();
        }
    }

    private saveKeys() {
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.keys));
    }

    public addKey(key: string, label: string) {
        const newKey: GroqKey = {
            id: Math.random().toString(36).substr(2, 9),
            key,
            label,
            usageCount: 0,
            lastUsed: null,
            isActive: true,
        };
        this.keys.push(newKey);
        this.saveKeys();
        return newKey;
    }

    public removeKey(id: string) {
        this.keys = this.keys.filter(k => k.id !== id);
        this.saveKeys();
    }

    public getKeys() {
        return this.keys;
    }

    /**
     * Pega a próxima chave disponível (Round Robin)
     */
    public getNextKey(): string | null {
        const activeKeys = this.keys.filter(k => k.isActive);
        if (activeKeys.length === 0) return null;

        // Lógica de Rotação (Round Robin)
        const keyToUse = activeKeys[this.currentIndex % activeKeys.length];

        // Atualiza estatísticas
        keyToUse.usageCount++;
        keyToUse.lastUsed = new Date();
        this.currentIndex++;

        this.saveKeys();
        return keyToUse.key;
    }

    /**
     * Método principal para fazer chamadas ao Groq usando rotação
     */
    public async chatCompletion(payload: any) {
        const key = this.getNextKey();
        if (!key) {
            throw new Error("Nenhuma chave Groq configurada ou ativa.");
        }

        const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${key}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(`Groq API Error: ${errorData.error?.message || response.statusText}`);
        }

        return await response.json();
    }
}

export const groqManager = new GroqKeyManager();
