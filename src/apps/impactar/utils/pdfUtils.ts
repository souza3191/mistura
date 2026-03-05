
import * as pdfjsLib from 'pdfjs-dist';

// Configurar o worker.
// O Vite lida bem com a importação de workers via URL se configurado corretamente,
// mas para garantir compatibilidade imediata sem mexer no vite.config.ts,
// vamos tentar apontar para o worker dentro de node_modules resolvido pelo Vite
// ou usar um fallback de CDN se necessário, mas 'pdfjs-dist/build/pdf.worker.min.mjs' geralmente funciona com import.meta.url no Vite.

// Precisamos garantir que o workerSrc seja definido ANTES de chamar getDocument.
// Vamos definir isso dentro da função ou globalmente neste módulo.
// A abordagem mais segura com Vite moderno é importar o worker como url.
import pdfWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;

export const extractTextFromPdf = async (file: File): Promise<string> => {
    try {
        const arrayBuffer = await file.arrayBuffer();

        // Carregar documento
        const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
        const pdf = await loadingTask.promise;

        let fullText = '';
        const totalPages = pdf.numPages;

        console.log(`[PDF Ingest] Iniciando extração de ${totalPages} páginas...`);

        for (let i = 1; i <= totalPages; i++) {
            const page = await pdf.getPage(i);
            const textContent = await page.getTextContent();

            // Concatenar itens de texto da página
            const pageText = textContent.items
                .map((item: any) => item.str)
                .join(' ');

            fullText += `--- Página ${i} ---\n${pageText}\n\n`;
        }

        console.log(`[PDF Ingest] Extração concluída. ${fullText.length} caracteres.`);
        return fullText;

    } catch (error) {
        console.error("Erro ao extrair texto do PDF:", error);
        throw new Error("Falha ao ler o arquivo PDF. Verifique se o arquivo não está corrompido ou protegido por senha.");
    }
};
