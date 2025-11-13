import { NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
    console.log("Upload API route called")

    try {
        const formData = await request.formData()
        const file = formData.get("file") as File

        if (!file) {
            return NextResponse.json(
                { error: "No file provided" },
                { status: 400 }
            )
        }

        console.log("File received:", file.name, file.type, file.size)

        const buffer = Buffer.from(await file.arrayBuffer())
        let text = ""
        let title = file.name.replace(/\.[^/.]+$/, "")

        // Process different file types
        if (file.type === "text/plain") {
            text = buffer.toString("utf-8")
        } else if (file.type === "application/pdf") {
            try {
                console.log("Processing PDF file...")
                // Use pdf-text-extract which is simple and reliable
                const pdfTextExtract = require("pdf-text-extract")

                const fs = require('fs')
                const path = require('path')
                const os = require('os')

                // Write buffer to temporary file since pdf-text-extract expects file path
                const tempDir = os.tmpdir()
                const tempFilePath = path.join(tempDir, `temp-${Date.now()}.pdf`)

                fs.writeFileSync(tempFilePath, buffer)

                try {
                    // Create a promise wrapper since pdf-text-extract uses callbacks
                    const extractText = (filePath: string): Promise<string> => {
                        return new Promise((resolve, reject) => {
                            pdfTextExtract(filePath, (err: any, pages: string[]) => {
                                if (err) {
                                    reject(err)
                                } else {
                                    resolve(pages.join("\n\n"))
                                }
                            })
                        })
                    }

                    text = await extractText(tempFilePath)
                } finally {
                    // Clean up temporary file
                    try {
                        fs.unlinkSync(tempFilePath)
                    } catch (cleanupError) {
                        console.log("Could not clean up temp file:", cleanupError)
                    }
                }
                console.log("PDF processed successfully, text length:", text.length)
            } catch (pdfError) {
                console.error("PDF parsing error:", pdfError)
                return NextResponse.json(
                    {
                        error: "Failed to parse PDF file. Please ensure it's a valid PDF.",
                        details: pdfError instanceof Error ? pdfError.message : "Unknown PDF error"
                    },
                    { status: 400 }
                )
            }
        } else {
            return NextResponse.json(
                { error: `Unsupported file type: ${file.type}. Please upload PDF or TXT files.` },
                { status: 400 }
            )
        }

        if (!text.trim()) {
            return NextResponse.json(
                { error: "No text content found in the file" },
                { status: 400 }
            )
        }

        console.log("Successfully processed file:", title, "Length:", text.length)

        // Generate unique document ID for isolation
        const docId = `doc_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
        const userId = 'anonymous' // TODO: Get from auth context

        // Save document info
        try {
            const { documentManager } = await import("@/lib/document-manager")
            await documentManager.saveDocumentInfo({
                docId,
                title,
                userId,
                source: file.name,
                createdAt: new Date(),
                status: 'processing',
                fileSize: file.size,
                mimeType: file.type
            })
        } catch (error) {
            console.error("Error saving document info:", error)
        }

        // Start background processing for vector storage
        let jobId: string | null = null
        try {
            const { backgroundProcessor } = await import("@/lib/background-processor")

            jobId = await backgroundProcessor.addJob('document_upload', {
                text,
                title,
                docId,
                userId,
                source: file.name
            })

            console.log(`Started background processing job ${jobId} for "${title}" with docId: ${docId}`)
        } catch (vectorError) {
            console.error("Error starting background storage:", vectorError)
            // Don't fail the upload if vector storage fails
        }

        return NextResponse.json({
            text: text.trim(),
            title,
            docId, // Include document ID for isolation
            userId,
            success: true,
            jobId, // Include job ID for status tracking
            processingStatus: 'started'
        })
    } catch (error) {
        console.error("Error processing file:", error)
        return NextResponse.json(
            {
                error: "Failed to process file",
                details: error instanceof Error ? error.message : "Unknown error"
            },
            { status: 500 }
        )
    }
}