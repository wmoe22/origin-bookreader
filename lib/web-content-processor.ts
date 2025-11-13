import * as cheerio from 'cheerio';
import { z } from 'zod';

export const WebsiteMetadata = z.object({
    title: z.string(),
    description: z.string().optional(),
    url: z.string(),
    favicon: z.string().optional(),
    content: z.string(),
    wordCount: z.number(),
    extractedAt: z.date(),
});

export type WebsiteMetadata = z.infer<typeof WebsiteMetadata>;

export class WebContentProcessor {
    private static readonly CONTENT_SELECTORS = [
        'article',
        '[role="main"]',
        'main',
        '.content',
        '.post-content',
        '.entry-content',
        '.article-content',
        '#content',
        '.markdown-body',
        '.prose',
    ];

    private static readonly NOISE_SELECTORS = [
        'nav',
        'header',
        'footer',
        'aside',
        '.sidebar',
        '.navigation',
        '.menu',
        '.ads',
        '.advertisement',
        '.social-share',
        '.comments',
        '.related-posts',
        'script',
        'style',
        'noscript',
    ];

    static async extractContent(url: string): Promise<WebsiteMetadata> {
        try {
            const response = await fetch(url, {
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
                },
            });

            if (!response.ok) {
                throw new Error(`Failed to fetch: ${response.status} ${response.statusText}`);
            }

            const html = await response.text();
            const $ = cheerio.load(html);

            // Remove noise elements
            this.NOISE_SELECTORS.forEach(selector => {
                $(selector).remove();
            });

            // Extract metadata
            const title = this.extractTitle($);
            const description = this.extractDescription($);
            const favicon = this.extractFavicon($, url);

            // Extract main content
            const content = this.extractMainContent($);

            return {
                title,
                description,
                url,
                favicon,
                content,
                wordCount: content.split(/\s+/).length,
                extractedAt: new Date(),
            };
        } catch (error) {
            throw new Error(`Failed to extract content from ${url}: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    }

    private static extractTitle($: cheerio.CheerioAPI): string {
        // Try multiple sources for title
        const sources = [
            $('meta[property="og:title"]').attr('content'),
            $('meta[name="twitter:title"]').attr('content'),
            $('title').text(),
            $('h1').first().text(),
        ];

        for (const source of sources) {
            if (source && source.trim()) {
                return source.trim();
            }
        }

        return 'Untitled';
    }

    private static extractDescription($: cheerio.CheerioAPI): string | undefined {
        const sources = [
            $('meta[property="og:description"]').attr('content'),
            $('meta[name="twitter:description"]').attr('content'),
            $('meta[name="description"]').attr('content'),
        ];

        for (const source of sources) {
            if (source && source.trim()) {
                return source.trim();
            }
        }

        return undefined;
    }

    private static extractFavicon($: cheerio.CheerioAPI, baseUrl: string): string | undefined {
        const sources = [
            $('link[rel="icon"]').attr('href'),
            $('link[rel="shortcut icon"]').attr('href'),
            $('link[rel="apple-touch-icon"]').attr('href'),
        ];

        for (const source of sources) {
            if (source) {
                return this.resolveUrl(source, baseUrl);
            }
        }

        // Fallback to default favicon
        try {
            const url = new URL(baseUrl);
            return `${url.protocol}//${url.host}/favicon.ico`;
        } catch {
            return undefined;
        }
    }

    private static extractMainContent($: cheerio.CheerioAPI): string {
        // Try to find main content using selectors
        for (const selector of this.CONTENT_SELECTORS) {
            const element = $(selector).first();
            if (element.length && element.text().trim().length > 100) {
                return this.cleanText(element.text());
            }
        }

        // Fallback: use body but remove common noise
        $('header, nav, footer, aside, .sidebar, .menu').remove();
        const bodyText = $('body').text();

        if (bodyText.trim().length > 100) {
            return this.cleanText(bodyText);
        }

        throw new Error('No substantial content found on the page');
    }

    private static cleanText(text: string): string {
        return text
            .replace(/\s+/g, ' ') // Normalize whitespace
            .replace(/\n\s*\n/g, '\n') // Remove empty lines
            .trim();
    }

    private static resolveUrl(url: string, baseUrl: string): string {
        try {
            return new URL(url, baseUrl).href;
        } catch {
            return url;
        }
    }

    static validateUrl(url: string): boolean {
        try {
            const parsed = new URL(url);
            return ['http:', 'https:'].includes(parsed.protocol);
        } catch {
            return false;
        }
    }
}