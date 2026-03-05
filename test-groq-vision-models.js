/**
 * Script para listar modelos de visão disponíveis no Groq
 * Executa: node test-groq-vision-models.js
 */

const GROQ_API_KEY = process.env.GROQ_API_KEY_VISION || process.env.GROQ_API_KEY || '';

async function listGroqModels() {
    console.log('🔍 Listando modelos disponíveis no Groq...\n');

    try {
        const response = await fetch('https://api.groq.com/openai/v1/models', {
            headers: {
                'Authorization': `Bearer ${GROQ_API_KEY}`,
                'Content-Type': 'application/json'
            }
        });

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${await response.text()}`);
        }

        const data = await response.json();

        console.log('📋 Total de modelos:', data.data.length);
        console.log('\n👁️ Modelos com "vision" ou "llama-4" no nome:\n');

        const visionModels = data.data.filter(m =>
            m.id.toLowerCase().includes('vision') ||
            m.id.toLowerCase().includes('llama-4') ||
            m.id.toLowerCase().includes('llama-3.2')
        );

        if (visionModels.length === 0) {
            console.log('❌ Nenhum modelo de visão encontrado.');
            console.log('\n📋 Todos os modelos disponíveis:');
            data.data.forEach(m => {
                console.log(`   - ${m.id}`);
            });
        } else {
            visionModels.forEach(model => {
                console.log(`✅ ID: ${model.id}`);
                console.log(`   Nome: ${model.owned_by || 'N/A'}`);
                console.log(`   Criado: ${new Date(model.created * 1000).toLocaleDateString()}`);
                console.log('');
            });
        }

    } catch (error) {
        console.error('❌ Erro:', error.message);
    }
}

listGroqModels();
