import { InstagramContent, CarouselContent, BlogPostContent } from '../types';

declare var JSZip: any;

const sanitizeFilename = (str: string, maxLength: number = 30): string => {
    if (!str) return 'untitled';
    return str
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '') // remove special characters
        .replace(/[\s-]+/g, '-') // collapse whitespace and hyphens
        .substring(0, maxLength)
        .replace(/-$/, ''); // remove trailing hyphen
};

export const downloadInstagramPackage = async (
    post: InstagramContent,
    imageUrl: string,
    companyDescription: string
) => {
    if (!imageUrl) return;
    try {
        const zip = new JSZip();

        const hashtagsText = Array.isArray(post.hashtags) ? post.hashtags.join(' ') : post.hashtags;
        const textContent = `Legenda:\n${post.legenda}\n\nHashtags:\n${hashtagsText}`;
        zip.file("legenda.txt", textContent);

        const response = await fetch(imageUrl);
        const blob = await response.blob();
        const extension = blob.type.split('/')[1] || 'png';
        zip.file(`image.${extension}`, blob);

        const companyName = sanitizeFilename(companyDescription.split(' ')[0]);
        const postTitle = sanitizeFilename(post.headline?.text || post.legenda.split(' ').slice(0, 4).join(' '));
        const zipFilename = `${companyName}-instagram-${postTitle}.zip`;

        const content = await zip.generateAsync({ type: "blob" });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(content);
        link.download = zipFilename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    } catch (error) {
        console.error("Error creating Instagram zip package:", error);
        alert("Falha ao criar o pacote de download.");
    }
};

export const downloadCarouselPackage = async (
    post: CarouselContent,
    imageUrls: string[],
    companyDescription: string
) => {
    const validImageUrls = imageUrls.filter(url => !!url);
    if (validImageUrls.length === 0) return;

    try {
        const zip = new JSZip();

        const hashtagsText = Array.isArray(post.hashtags) ? post.hashtags.join(' ') : post.hashtags;
        let textContent = `LEGENDA FINAL:\n${post.legenda_final}\n\nHASHTAGS:\n${hashtagsText}\n\n---\n\n`;
        post.slides.forEach((slide, index) => {
            if (slide.title) {
                textContent += `TEXTO NA IMAGEM (SLIDE ${index + 1}):\n${slide.title}\n\n`;
            }
        });
        zip.file("legenda_carrossel.txt", textContent);

        const imagePromises = validImageUrls.map(async (url, index) => {
            const response = await fetch(url);
            const blob = await response.blob();
            const extension = blob.type.split('/')[1] || 'png';
            zip.file(`slide-${index + 1}.${extension}`, blob);
        });
        await Promise.all(imagePromises);

        const companyName = sanitizeFilename(companyDescription.split(' ')[0]);
        const postTitle = sanitizeFilename(post.slides[0]?.title || post.legenda_final.split(' ').slice(0, 4).join(' '));
        const zipFilename = `${companyName}-carrossel-${postTitle}.zip`;

        const content = await zip.generateAsync({ type: "blob" });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(content);
        link.download = zipFilename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    } catch (error) {
        console.error("Error creating carousel zip package:", error);
        alert("Falha ao criar o pacote de download do carrossel.");
    }
};

const generateHtmlForBlog = (post: BlogPostContent, hasBanner: boolean, bodyImageCount: number): string => {
    let htmlContent = `<!DOCTYPE html>\n<html lang="pt-BR">\n<head>\n<meta charset="UTF-8">\n`;
    htmlContent += `<meta name="viewport" content="width=device-width, initial-scale=1.0">\n`;
    htmlContent += `<title>${post.title}</title>\n</head>\n<body>\n`;
    htmlContent += `<h1>${post.title}</h1>\n`;
    htmlContent += `<p><em>${post.meta_description}</em></p>\n`;
    if (hasBanner) {
        htmlContent += `<img src="./banner.jpg" alt="${post.title}" style="width:100%;" />\n`;
    }
    let imageCounter = 0;
    post.blocks.forEach(block => {
        if (block.type === 'text') {
            htmlContent += block.content;
        } else if (block.type === 'image' && imageCounter < bodyImageCount) {
            htmlContent += `\n<img src="./imagem-${imageCounter + 1}.jpg" alt="Blog image" style="width:100%; margin-top: 1rem; margin-bottom: 1rem;" />\n`;
            imageCounter++;
        }
    });
    htmlContent += `</body>\n</html>`;
    return htmlContent;
};

export const downloadBlogPackage = async (
    post: BlogPostContent,
    bannerImageUrl: string,
    bodyImageUrls: string[],
    companyDescription: string
) => {
    const validBodyImageUrls = bodyImageUrls.filter(url => !!url);
    if (!bannerImageUrl && validBodyImageUrls.length === 0) {
        alert("Nenhuma imagem disponível para download.");
        return;
    }

    try {
        const zip = new JSZip();

        const htmlContent = generateHtmlForBlog(post, !!bannerImageUrl, validBodyImageUrls.length);
        zip.file("artigo.html", htmlContent);

        const textContent = `Título: ${post.title}\nMeta Descrição: ${post.meta_description}`;
        zip.file("info.txt", textContent);

        const imagePromises: Promise<void>[] = [];
        if (bannerImageUrl) {
            imagePromises.push(
                fetch(bannerImageUrl).then(res => res.blob()).then(blob => zip.file("banner.jpg", blob))
            );
        }
        validBodyImageUrls.forEach((url, index) => {
            imagePromises.push(
                fetch(url).then(res => res.blob()).then(blob => zip.file(`imagem-${index + 1}.jpg`, blob))
            );
        });

        await Promise.all(imagePromises);

        const companyName = sanitizeFilename(companyDescription.split(' ')[0]);
        const postTitle = sanitizeFilename(post.title);
        const zipFilename = `${companyName}-blog-${postTitle}.zip`;

        const content = await zip.generateAsync({ type: "blob" });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(content);
        link.download = zipFilename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    } catch (error) {
        console.error("Error creating blog zip package:", error);
        alert("Falha ao criar o pacote de download do blog.");
    }
};
