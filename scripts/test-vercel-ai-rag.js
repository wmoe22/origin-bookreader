// Test script to verify Vercel AI SDK RAG functionality
require('dotenv').config()

async function testVercelAIRAG() {
    try {
        console.log("Testing Vercel AI SDK RAG functionality...")

        // Check environment variables
        if (!process.env.GOOGLE_AI_API_KEY) {
            throw new Error("GOOGLE_AI_API_KEY environment variable is not set")
        }

        if (!process.env.UPSTASH_VECTOR_REST_URL || !process.env.UPSTASH_VECTOR_REST_TOKEN) {
            throw new Error("Upstash Vector environment variables are not set")
        }

        const {
            storeDocumentWithVercelAI,
            searchSimilarDocuments,
            getRelevantContext
        } = await import("../lib/vercel-ai-rag.js")

        // Test document storage
        console.log("\n1. Testing document storage...")
        const testText = `
        This is a test document about artificial intelligence and machine learning.
        
        Artificial Intelligence (AI) is a branch of computer science that aims to create 
        intelligent machines that work and react like humans. Some of the activities 
        computers with artificial intelligence are designed for include speech recognition, 
        learning, planning, and problem solving.
        
        Machine Learning is a subset of AI that provides systems the ability to automatically 
        learn and improve from experience without being explicitly programmed. Machine learning 
        focuses on the development of computer programs that can access data and use it to learn 
        for themselves.
        
        Deep Learning is a subset of machine learning that uses neural networks with multiple 
        layers to model and understand complex patterns in data.
        `

        await storeDocumentWithGenAI(testText, "AI Test Document")
        console.log("✅ Document stored successfully")

        // Test similarity search
        console.log("\n2. Testing similarity search...")
        const query = "What is machine learning?"
        const results = await searchSimilarDocuments(query, 3)

        console.log(`Found ${results.length} similar documents:`)
        results.forEach((doc, index) => {
            console.log(`  ${index + 1}. Title: ${doc.title}`)
            console.log(`     Content: ${doc.content.substring(0, 100)}...`)
            console.log(`     Chunk: ${doc.chunkIndex}`)
        })

        // Test context retrieval
        console.log("\n3. Testing context retrieval...")
        const context = await getRelevantContext(query, 1000)
        console.log("Retrieved context:")
        console.log(context.substring(0, 300) + "...")

        console.log("\n✅ All Vercel AI SDK RAG tests passed!")
        return true

    } catch (error) {
        console.error("❌ Error testing Vercel AI SDK RAG:", error)
        return false
    }
}

// Run the test
testVercelAIRAG().then(success => {
    process.exit(success ? 0 : 1)
})