import express from 'express';
import cors from 'cors';

const app = express();
const PORT = 3002;

app.get('/', (req, res) => {
    res.send(`
        <div style="font-family: sans-serif; text-align: center; padding: 50px; background: #020617; color: white; min-height: 100vh;">
            <h1 style="color: #5eead4;">🚀 PRISMA AI - Proxy Server</h1>
            <p style="color: #94a3b8;">Este é o servidor de backend (Proxy) rodando na porta 3002.</p>
            <div style="margin-top: 30px; padding: 20px; border: 1px solid #1e293b; display: inline-block; border-radius: 12px;">
                <p>Para acessar a interface do usuário (Frontend), acesse:</p>
                <a href="http://localhost:5000" style="color: #fb923c; font-weight: bold; font-size: 20px; text-decoration: none;">👉 http://localhost:5000</a>
            </div>
        </div>
    `);
});

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));

// Logging middleware
app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    next();
});

/**
 * 🚀 Proxy seguro para Replicate API
 * Evita problemas de CORS e protege a API key
 */
app.post('/api/replicate/predict', async (req, res) => {
    try {
        const { modelId, input, apiKey } = req.body;

        if (!apiKey) {
            return res.status(400).json({ error: 'API Key não fornecida' });
        }

        if (!modelId) {
            return res.status(400).json({ error: 'Model ID não fornecido' });
        }

        // Detectar se o modelo tem version hash
        const hasVersionHash = modelId.includes(':');
        let targetUrl: string;
        let requestBody: any;

        if (hasVersionHash) {
            const versionHash = modelId.split(':')[1];
            targetUrl = 'https://api.replicate.com/v1/predictions';
            requestBody = {
                version: versionHash,
                input: input
            };
            console.log(`[Replicate Proxy] Usando version hash: ${versionHash}`);
        } else {
            targetUrl = `https://api.replicate.com/v1/models/${modelId}/predictions`;
            requestBody = {
                input: input
            };
        }

        console.log(`[Replicate Proxy] Chamando: ${targetUrl}`);

        // Fazer chamada inicial
        const response = await fetch(targetUrl, {
            method: 'POST',
            headers: {
                'Authorization': `Token ${apiKey}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(requestBody)
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({ detail: response.statusText }));
            console.error(`[Replicate Proxy] Erro ${response.status}:`, errorData);
            return res.status(response.status).json(errorData);
        }

        let prediction = await response.json();

        // Polling até completar
        let pollingAttempts = 0;
        while (prediction.status !== 'succeeded' && prediction.status !== 'failed' && prediction.status !== 'canceled') {
            await new Promise(resolve => setTimeout(resolve, 2000));
            pollingAttempts++;

            if (pollingAttempts > 60) {
                return res.status(408).json({ error: 'Timeout na geração (polling muito longo)' });
            }

            const pollRes = await fetch(prediction.urls.get, {
                headers: { 'Authorization': `Token ${apiKey}` }
            });

            if (pollRes.ok) {
                prediction = await pollRes.json();
            } else if (pollRes.status === 429) {
                console.warn(`[Replicate Proxy] 429 no polling, aguardando...`);
                await new Promise(resolve => setTimeout(resolve, 3000));
            } else {
                console.warn(`[Replicate Proxy] Falha no polling, status ${pollRes.status}`);
            }
        }

        if (prediction.status === 'failed') {
            return res.status(500).json({ error: prediction.error || 'Geração falhou' });
        }

        if (prediction.status === 'canceled') {
            return res.status(500).json({ error: 'Geração cancelada' });
        }

        // Retornar resultado
        res.json({ output: prediction.output });

    } catch (error: any) {
        console.error('[Replicate Proxy] Erro:', error);
        res.status(500).json({ error: error.message || 'Erro interno do servidor' });
    }
});

/**
 * 🤖 Proxy para Google Generative AI (evita CORS e problemas de rede)
 */
app.post('/api/google-ai/generate', async (req, res) => {
    try {
        const { model, contents, config, apiKey } = req.body;

        if (!apiKey) return res.status(400).json({ error: 'API Key do Google AI não fornecida' });
        if (!model) return res.status(400).json({ error: 'Model ID não fornecido' });
        if (!contents) return res.status(400).json({ error: 'Contents não fornecidos' });

        // Normalizar model ID (remover prefixos como 'models/' se existirem)
        const pureModelId = (model || 'gemini-1.5-flash').split('/').pop();

        console.log(`[Google AI Proxy] [${new Date().toISOString()}] Gerando com: ${pureModelId}`);

        // Endpoint do Google AI
        const targetUrl = `https://generativelanguage.googleapis.com/v1beta/models/${pureModelId}:generateContent?key=${apiKey}`;

        console.log(`[Google AI Proxy] API Call: ${targetUrl.split('?')[0]}...`);

        const response = await fetch(targetUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ contents, generationConfig: config })
        });

        const data = await response.json().catch(() => null);

        if (!response.ok) {
            console.error(`[Google AI Proxy] Erro ${response.status} da API do Google:`, JSON.stringify(data || response.statusText));
            return res.status(response.status).json(data || { error: response.statusText });
        }

        if (!data) {
            console.error(`[Google AI Proxy] Falha ao ler JSON da resposta:`, response.status);
            return res.status(500).json({ error: 'Resposta inválida da API do Google' });
        }

        res.json(data);

    } catch (error: any) {
        console.error('[Google AI Proxy] Erro crítico no proxy:', error);
        res.status(500).json({
            error: error.message || 'Erro interno do servidor',
            stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
        });
    }
});

/**
 * 🤖 Proxy para Google Generative AI - Imagens (evita CORS)
 */
app.post('/api/google-ai/generateImages', async (req, res) => {
    try {
        const { model, prompt, config, apiKey } = req.body;

        if (!apiKey) {
            return res.status(400).json({ error: 'API Key do Google AI não fornecida' });
        }

        if (!model) {
            return res.status(400).json({ error: 'Model ID não fornecido' });
        }

        if (!prompt) {
            return res.status(400).json({ error: 'Prompt não fornecido' });
        }

        // Normalizar model ID (remover prefixos redundantes)
        const pureModelId = model.split('/').pop();

        console.log(`[Google AI Proxy] Gerando imagem com modelo: ${pureModelId}`);

        // Endpoint do Google AI para imagens
        const targetUrl = `https://generativelanguage.googleapis.com/v1beta/models/${pureModelId}:generateImages?key=${apiKey}`;

        const requestBody: any = {
            prompt: { text: prompt }
        };

        if (config?.numberOfImages) {
            requestBody.number = config.numberOfImages;
        }

        if (config?.aspectRatio) {
            requestBody.aspectRatio = config.aspectRatio;
        }

        const response = await fetch(targetUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(requestBody)
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({ error: response.statusText }));
            console.error(`[Google AI Proxy] Erro ${response.status}:`, errorData);
            return res.status(response.status).json(errorData);
        }

        const data = await response.json();
        res.json(data);

    } catch (error: any) {
        console.error('[Google AI Proxy] Erro:', error);
        res.status(500).json({ error: error.message || 'Erro interno do servidor' });
    }
});

/**
 * 🖼️ Proxy para download de imagens (evita CORS)
 */
app.get('/api/image-proxy', async (req, res) => {
    try {
        const { url } = req.query;

        if (!url || typeof url !== 'string') {
            return res.status(400).json({ error: 'URL não fornecida' });
        }

        console.log(`[Image Proxy] Baixando: ${url}`);

        const response = await fetch(url);

        if (!response.ok) {
            return res.status(response.status).json({ error: `Falha ao baixar imagem: ${response.statusText}` });
        }

        const contentType = response.headers.get('content-type');
        if (contentType) {
            res.setHeader('Content-Type', contentType);
        }

        const buffer = await response.arrayBuffer();
        res.send(Buffer.from(buffer));

    } catch (error: any) {
        console.error('[Image Proxy] Erro:', error);
        res.status(500).json({ error: error.message || 'Erro ao baixar imagem' });
    }
});

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Catch-all 404
app.use((req, res) => {
    console.warn(`[404] Rota não encontrada: ${req.method} ${req.url}`);
    res.status(404).json({ error: `Rota não encontrada: ${req.method} ${req.url}` });
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 PRISMA AI - Proxy Server rodando em http://localhost:${PORT}`);
    console.log(`📡 Replicate: POST http://localhost:${PORT}/api/replicate/predict`);
    console.log(`🤖 Google AI Text: POST http://localhost:${PORT}/api/google-ai/generate`);
    console.log(`🖼️ Google AI Image: POST http://localhost:${PORT}/api/google-ai/generateImages`);
    console.log(`📥 Image Proxy: GET http://localhost:${PORT}/api/image-proxy?url=...`);
});
