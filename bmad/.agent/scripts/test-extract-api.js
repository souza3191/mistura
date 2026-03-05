/**
 * Script de teste para verificar se a rota /api/extract-image está funcionando
 * 
 * Este script faz uma requisição de teste para a API e verifica:
 * 1. Se a rota está acessível
 * 2. Se retorna JSON ou HTML
 * 3. Qual é o erro específico se houver
 */

async function testExtractImageAPI() {
    console.log('🧪 Testando rota /api/extract-image...\n');

    try {
        // Fazer requisição sem autenticação para ver o erro de auth
        const response = await fetch('http://localhost:3006/api/extract-image', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                imageBase64: 'test',
                imageType: 'image/jpeg'
            }),
        });

        console.log('📊 Resposta recebida:');
        console.log('  Status:', response.status);
        console.log('  Status Text:', response.statusText);
        console.log('  Content-Type:', response.headers.get('content-type'));
        console.log('  URL:', response.url);
        console.log('');

        const contentType = response.headers.get('content-type');

        if (contentType?.includes('application/json')) {
            console.log('✅ Resposta é JSON (correto!)');
            const data = await response.json();
            console.log('📦 Dados:', JSON.stringify(data, null, 2));
        } else if (contentType?.includes('text/html')) {
            console.log('❌ Resposta é HTML (erro!)');
            const html = await response.text();

            // Detectar tipo de erro
            if (html.includes('404') || html.includes('This page could not be found')) {
                console.log('🔍 Tipo de erro: 404 - Rota não encontrada');
            } else if (html.includes('500') || html.includes('Internal Server Error')) {
                console.log('🔍 Tipo de erro: 500 - Erro interno do servidor');
            } else if (html.includes('Application error')) {
                console.log('🔍 Tipo de erro: Application error');
            } else {
                console.log('🔍 Tipo de erro: HTML genérico');
            }

            console.log('\n📄 Preview do HTML (primeiros 500 caracteres):');
            console.log(html.substring(0, 500));
        } else {
            console.log('⚠️  Resposta é de tipo desconhecido:', contentType);
            const text = await response.text();
            console.log('📄 Preview:', text.substring(0, 500));
        }

    } catch (error) {
        console.error('❌ Erro ao fazer requisição:', error);
    }
}

// Executar teste
testExtractImageAPI();
