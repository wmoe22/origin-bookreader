import mammoth from 'mammoth';
import PDFParser from 'pdf2json';

export async function extractTextFromPDF(buffer: Buffer): Promise<string> {
    return new Promise((resolve, reject) => {
        try {
            console.log('Starting PDF extraction, buffer size:', buffer.length);
            const pdfParser = new PDFParser();

            pdfParser.on('pdfParser_dataError', (errData: any) => {
                console.error('PDF parsing error details:', {
                    error: errData.parserError,
                    data: errData
                });
                reject(new Error(`PDF parsing failed: ${errData.parserError || 'Unknown error'}`));
            });

            pdfParser.on('pdfParser_dataReady', (pdfData: any) => {
                try {
                    console.log('PDF data ready, structure:', {
                        hasPages: !!pdfData.Pages,
                        pageCount: pdfData.Pages?.length || 0,
                        firstPageTexts: pdfData.Pages?.[0]?.Texts?.length || 0
                    });

                    // Extract text from all pages
                    const textParts: string[] = [];

                    if (pdfData.Pages && Array.isArray(pdfData.Pages)) {
                        for (let i = 0; i < pdfData.Pages.length; i++) {
                            const page = pdfData.Pages[i];
                            console.log(`Processing page ${i + 1}, texts count:`, page.Texts?.length || 0);

                            if (page.Texts && Array.isArray(page.Texts)) {
                                const pageText = page.Texts
                                    .map((text: any) => {
                                        if (text.R && Array.isArray(text.R)) {
                                            return text.R.map((r: any) => {
                                                try {
                                                    return decodeURIComponent(r.T || '');
                                                } catch (e) {
                                                    return r.T || '';
                                                }
                                            }).join(' ');
                                        }
                                        return '';
                                    })
                                    .filter((textItem: string) => textItem.trim().length > 0)
                                    .join(' ');

                                if (pageText.trim()) {
                                    textParts.push(pageText);
                                }
                            }
                        }
                    }

                    const fullText = textParts.join('\n\n').trim();
                    console.log('Extracted text length:', fullText.length);
                    console.log('First 200 chars:', fullText.substring(0, 200));

                    if (fullText.length === 0) {
                        reject(new Error('No text content found in PDF'));
                    } else {
                        resolve(fullText);
                    }
                } catch (error) {
                    console.error('PDF text extraction error:', error);
                    reject(new Error(`Text extraction failed: ${error instanceof Error ? error.message : 'Unknown error'}`));
                }
            });

            // Add timeout
            const timeout = setTimeout(() => {
                reject(new Error('PDF parsing timeout after 30 seconds'));
            }, 30000);

            pdfParser.on('pdfParser_dataReady', () => {
                clearTimeout(timeout);
            });

            pdfParser.on('pdfParser_dataError', () => {
                clearTimeout(timeout);
            });

            // Parse the buffer
            console.log('Starting parseBuffer...');
            pdfParser.parseBuffer(buffer);
        } catch (error) {
            console.error('PDF extraction initialization error:', error);
            reject(new Error(`PDF extraction failed: ${error instanceof Error ? error.message : 'Unknown error'}`));
        }
    });
}

export async function extractTextFromDOCX(buffer: Buffer): Promise<string> {
    try {
        const result = await mammoth.extractRawText({ buffer });
        return result.value;
    } catch (error) {
        console.error('DOCX extraction error:', error);
        throw new Error('Failed to extract text from DOCX');
    }
}

export async function extractText(buffer: Buffer, fileType: string): Promise<string> {
    const type = fileType.toUpperCase();

    switch (type) {
        case 'PDF':
            return extractTextFromPDF(buffer);
        case 'DOCX':
            return extractTextFromDOCX(buffer);
        case 'TXT':
            return buffer.toString('utf-8');
        default:
            throw new Error(`Unsupported file type: ${fileType}`);
    }
}