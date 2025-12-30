/**
 * Setup Supabase Storage Bucket for Books
 * Run this script once to create the storage bucket with proper policies
 * 
 * Usage: bun run scripts/setup-storage.ts
 */

import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

if (!supabaseUrl || !supabaseServiceKey) {
    console.error('Missing Supabase credentials in .env file')
    process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
    auth: {
        autoRefreshToken: false,
        persistSession: false
    }
})

async function setupStorage() {
    console.log('🚀 Setting up Supabase Storage...')

    try {
        // Create books bucket
        const { data: bucket, error: bucketError } = await supabase.storage.createBucket('books', {
            public: false,
            fileSizeLimit: 20971520, // 20MB
            allowedMimeTypes: [
                'application/epub+zip',
                'application/pdf',
                'text/plain',
                'text/html',
                'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
            ]
        })

        if (bucketError) {
            if (bucketError.message.includes('already exists')) {
                console.log('✅ Bucket "books" already exists')
            } else {
                throw bucketError
            }
        } else {
            console.log('✅ Created bucket "books"')
        }

        console.log('\n📝 Storage bucket setup complete!')
        console.log('\n⚠️  Important: You need to set up RLS policies in Supabase Dashboard:')
        console.log('   1. Go to Storage > books > Policies')
        console.log('   2. Add policy: "Users can upload their own books"')
        console.log('      - Policy name: upload_own_books')
        console.log('      - Allowed operation: INSERT')
        console.log('      - Target roles: authenticated')
        console.log('      - USING expression: (bucket_id = \'books\' AND (storage.foldername(name))[1] = auth.uid()::text)')
        console.log('   3. Add policy: "Users can read their own books"')
        console.log('      - Policy name: read_own_books')
        console.log('      - Allowed operation: SELECT')
        console.log('      - Target roles: authenticated')
        console.log('      - USING expression: (bucket_id = \'books\' AND (storage.foldername(name))[1] = auth.uid()::text)')
        console.log('   4. Add policy: "Users can delete their own books"')
        console.log('      - Policy name: delete_own_books')
        console.log('      - Allowed operation: DELETE')
        console.log('      - Target roles: authenticated')
        console.log('      - USING expression: (bucket_id = \'books\' AND (storage.foldername(name))[1] = auth.uid()::text)')

    } catch (error) {
        console.error('❌ Error setting up storage:', error)
        process.exit(1)
    }
}

setupStorage()
