/**
 * Script para testar modelos FREE do OpenRouter
 * Executa: node test-openrouter-models.js
 */

const OPENROUTER_API_KEY = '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';

const FREE_MODELS_TO_TEST = [
    // Meta Llama
    'meta-llama/llama-3.3-70b-instruct:free',
    'meta-llama/llama-4-maverick:free',
    'meta-llama/llama-4-scout:free',

    // DeepSeek
    'deepseek/deepseek-chat:free',
    'deepseek/deepseek-r1-0528:free',
    'deepseek/deepseek-v3-base:free',

    // Google
    'google/gemini-2.0-flash-exp:free',
    'google/gemma-3-27b-it:free',

    // Mistral
    'mistralai/mistral-small-3.1-24b-instruct:free',
    'mistralai/devstral-2-2512:free',

    // NVIDIA
    'nvidia/llama-3.1-nemotron-nano-8b-v1:free',

    // Xiaomi
    'xiaomi-ai/mimo-vl-2-flash:free',

    // TNG
    'tngtech/deepseek-r1t2-chimera:free',
    'tngtech/deepseek-r1t-chimera:free',

    // Nous Research
    'nousresearch/hermes-3-llama-3.1-405b:free',

    // Qwen
    'qwen/qwen3-235b-a22b:free',
    'qwen/qwen3-30b-a3b:free',

    // AllenAI
    'allenai/olmo-3.1-32b-think:free',

    // OpenRouter
    'openrouter/optimus-alpha:free',
    'openrouter/quasar-alpha:free',
];

async function testModel(modelId) {
    const startTime = Date.now();

    try {
        const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
                'Content-Type': 'application/json',
                'HTTP-Referer': 'http://localhost:5173',
                'X-Title': 'PRISMA AI Test'
            },
            body: JSON.stringify({
                model: modelId,
                messages: [{ role: 'user', content: 'Say "OK" in one word.' }],
                max_tokens: 10,
                temperature: 0.1
            })
        });

        const elapsed = Date.now() - startTime;
        const data = await response.json();

        if (response.ok && data.choices && data.choices[0]) {
            const content = data.choices[0].message?.content || '';
            return {
                model: modelId,
                status: '✅ OK',
                time: `${elapsed}ms`,
                response: content.substring(0, 30)
            };
        } else {
            const errorMsg = data.error?.message || 'Unknown error';
            return {
                model: modelId,
                status: '❌ FAIL',
                time: `${elapsed}ms`,
                error: errorMsg.substring(0, 50)
            };
        }
    } catch (error) {
        const elapsed = Date.now() - startTime;
        return {
            model: modelId,
            status: '❌ ERROR',
            time: `${elapsed}ms`,
            error: error.message.substring(0, 50)
        };
    }
}

async function runTests() {
    console.log('🧪 Testando modelos FREE do OpenRouter...\n');
    console.log('='.repeat(80));

    const results = { ok: [], fail: [] };

    for (const model of FREE_MODELS_TO_TEST) {
        console.log(`\n🔄 Testando: ${model}`);
        const result = await testModel(model);

        if (result.status.includes('OK')) {
            results.ok.push(result);
            console.log(`   ${result.status} (${result.time}) - "${result.response}"`);
        } else {
            results.fail.push(result);
            console.log(`   ${result.status} (${result.time}) - ${result.error}`);
        }

        // Delay entre requests para evitar rate limit
        await new Promise(r => setTimeout(r, 500));
    }

    console.log('\n' + '='.repeat(80));
    console.log('\n📊 RESUMO:');
    console.log(`   ✅ Funcionando: ${results.ok.length}`);
    console.log(`   ❌ Falhando: ${results.fail.length}`);

    console.log('\n✅ MODELOS QUE FUNCIONAM:');
    results.ok.forEach(r => console.log(`   - ${r.model}`));

    if (results.fail.length > 0) {
        console.log('\n❌ MODELOS COM ERRO:');
        results.fail.forEach(r => console.log(`   - ${r.model}: ${r.error}`));
    }

    // Gerar código para adicionar ao app
    console.log('\n📋 CÓDIGO PARA COPIAR (modelos funcionais):');
    console.log('-'.repeat(80));

    let output = '// Modelos testados em ' + new Date().toISOString() + '\n\n';
    output += '// ✅ FUNCIONANDO:\n';
    results.ok.forEach(r => {
        const shortName = r.model.split('/')[1]?.replace(':free', '') || r.model;
        const line = `{ id: 'openrouter/${r.model}', name: '${shortName}', provider: 'openrouter', cost: 'FREE', tags: ['FREE'] },`;
        console.log(line);
        output += line + '\n';
    });

    output += '\n// ❌ FALHANDO:\n';
    results.fail.forEach(r => {
        output += `// ${r.model}: ${r.error}\n`;
    });

    // Mostrar resultado final
    console.log('\n\n📁 RESULTADO FINAL:');
    console.log(output);
}

runTests();
