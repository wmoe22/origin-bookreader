import { cache } from './cache'

interface ProcessingJob {
    id: string
    type: 'document_upload'
    data: {
        text: string
        title: string
        userId?: string
        docId?: string
        source?: string
    }
    status: 'pending' | 'processing' | 'completed' | 'failed'
    createdAt: Date
    completedAt?: Date
    error?: string
    result?: {
        docId: string
    }
}

class BackgroundProcessor {
    private static instance: BackgroundProcessor
    private jobs = new Map<string, ProcessingJob>()
    private isProcessing = false
    private maxConcurrent = 3

    static getInstance(): BackgroundProcessor {
        if (!BackgroundProcessor.instance) {
            BackgroundProcessor.instance = new BackgroundProcessor()
        }
        return BackgroundProcessor.instance
    }

    async addJob(type: 'document_upload', data: ProcessingJob['data']): Promise<string> {
        const jobId = `${type}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`

        const job: ProcessingJob = {
            id: jobId,
            type,
            data,
            status: 'pending',
            createdAt: new Date()
        }

        this.jobs.set(jobId, job)

        // Cache job status for client polling
        await cache.set(`job:${jobId}`, job, { ttl: 3600 })

        // Start processing if not already running
        this.processJobs()

        return jobId
    }

    async getJobStatus(jobId: string): Promise<ProcessingJob | null> {
        // Check memory first
        const memoryJob = this.jobs.get(jobId)
        if (memoryJob) return memoryJob

        // Check cache
        return await cache.get<ProcessingJob>(`job:${jobId}`)
    }

    private async processJobs() {
        if (this.isProcessing) return

        this.isProcessing = true

        try {
            const pendingJobs = Array.from(this.jobs.values())
                .filter(job => job.status === 'pending')
                .slice(0, this.maxConcurrent)

            if (pendingJobs.length === 0) {
                this.isProcessing = false
                return
            }

            console.log(`Processing ${pendingJobs.length} background jobs...`)

            await Promise.all(
                pendingJobs.map(job => this.processJob(job))
            )

            // Continue processing if more jobs are pending
            setTimeout(() => {
                this.isProcessing = false
                this.processJobs()
            }, 100)

        } catch (error) {
            console.error('Background processor error:', error)
            this.isProcessing = false
        }
    }

    private async processJob(job: ProcessingJob) {
        try {
            job.status = 'processing'
            this.jobs.set(job.id, job)
            await cache.set(`job:${job.id}`, job, { ttl: 3600 })

            console.log(`Processing job ${job.id} of type ${job.type}`)

            if (job.type === 'document_upload') {
                await this.processDocumentUpload(job)
            }

            job.status = 'completed'
            job.completedAt = new Date()

        } catch (error) {
            console.error(`Job ${job.id} failed:`, error)
            job.status = 'failed'
            job.error = error instanceof Error ? error.message : 'Unknown error'
            job.completedAt = new Date()
        }

        this.jobs.set(job.id, job)
        await cache.set(`job:${job.id}`, job, { ttl: 3600 })
    }

    private async processDocumentUpload(job: ProcessingJob) {
        const { text, title, userId, docId, source } = job.data

        try {
            const { storeDocumentWithVercelAI } = await import('./vercel-ai-rag')
            const { documentManager } = await import('./document-manager')
            const { DocumentService } = await import('./database')

            const resultDocId = await storeDocumentWithVercelAI(text, title, {
                docId,
                userId,
                source
            })

            // Store the result
            job.result = { docId: resultDocId }

            // Update document status to ready and store content
            const chunks = Math.ceil(text.length / 800) // Estimate chunk count

            // Update in database with content
            await DocumentService.updateDocument(resultDocId, {
                content: text, // Store the extracted text content
                status: 'READY',
                chunkCount: chunks
            })

            // Update document manager cache
            await documentManager.updateDocumentStatus(resultDocId, 'ready', chunks)

            console.log(`Successfully processed document upload: ${title} with docId: ${resultDocId}`)
        } catch (error) {
            // Update document status to failed
            const { documentManager } = await import('./document-manager')
            const { DocumentService } = await import('./database')

            if (docId) {
                try {
                    await DocumentService.updateDocument(docId, { status: 'FAILED' })
                    await documentManager.updateDocumentStatus(docId, 'failed')
                } catch (updateError) {
                    console.error('Error updating failed status:', updateError)
                }
            }
            // Re-throw the error so it gets caught in processJob and the job status is marked as 'failed'
            throw error
        }
    }

    /**
     * Cleans up completed jobs that finished more than one hour ago.
     */
    public cleanup() {
        const now = Date.now()
        const oneHourAgo = now - (60 * 60 * 1000)

        for (const [jobId, job] of this.jobs.entries()) {
            if ((job.status === 'completed' || job.status === 'failed') && job.completedAt && job.completedAt.getTime() < oneHourAgo) {
                this.jobs.delete(jobId)
                // Note: You might also want to delete the job from the cache here if it's no longer needed for status checks
                // cache.delete(`job:${jobId}`)
            }
        }
    }
}

export const backgroundProcessor = BackgroundProcessor.getInstance()

// Clean up every 30 minutes
setInterval(() => {
    backgroundProcessor.cleanup()
}, 30 * 60 * 1000)