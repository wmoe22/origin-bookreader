/**
 * Server-side caching utility with Redis and local memory cache
 * 
 * IMPORTANT: This file is safe to import in client-side code as it automatically
 * detects the environment and only uses Redis on the server-side.
 * On client-side, it falls back to local memory cache only.
 */

import { Redis } from '@upstash/redis'

// Only initialize Redis on server-side
let redis: Redis | null = null

function getRedisClient(): Redis | null {
    // Check if we're on server-side and have required env vars
    if (typeof window === 'undefined' &&
        process.env.UPSTASH_REDIS_REST_URL &&
        process.env.UPSTASH_REDIS_REST_TOKEN) {

        if (!redis) {
            redis = new Redis({
                url: process.env.UPSTASH_REDIS_REST_URL,
                token: process.env.UPSTASH_REDIS_REST_TOKEN,
            })
        }
        return redis
    }
    return null
}

export interface CacheOptions {
    ttl?: number // Time to live in seconds
}

export class FastCache {
    private static instance: FastCache
    private localCache = new Map<string, { data: any; expires: number }>()

    static getInstance(): FastCache {
        if (!FastCache.instance) {
            FastCache.instance = new FastCache()
        }
        return FastCache.instance
    }

    async get<T>(key: string): Promise<T | null> {
        try {
            // Check local cache first (fastest)
            const localItem = this.localCache.get(key)
            if (localItem && localItem.expires > Date.now()) {
                return localItem.data
            }

            // Check Redis cache (server-side only)
            const redisClient = getRedisClient()
            if (redisClient) {
                const redisData = await redisClient.get(key)
                if (redisData) {
                    // Store in local cache for next time
                    this.localCache.set(key, {
                        data: redisData,
                        expires: Date.now() + 60000 // 1 minute local cache
                    })
                    return redisData as T
                }
            }

            return null
        } catch (error) {
            console.error('Cache get error:', error)
            return null
        }
    }

    async set<T>(key: string, value: T, options: CacheOptions = {}): Promise<void> {
        try {
            const ttl = options.ttl || 1800 // 30 minutes default

            // Store in Redis (server-side only)
            const redisClient = getRedisClient()
            if (redisClient) {
                await redisClient.setex(key, ttl, value)
            }

            // Always store in local cache
            this.localCache.set(key, {
                data: value,
                expires: Date.now() + Math.min(ttl * 1000, 300000) // Max 5 minutes local cache
            })

            // Clean local cache if it gets too big
            if (this.localCache.size > 200) {
                const entries = Array.from(this.localCache.entries())
                entries.slice(0, 100).forEach(([k]) => this.localCache.delete(k))
            }
        } catch (error) {
            console.error('Cache set error:', error)
        }
    }

    async delete(key: string): Promise<void> {
        try {
            const redisClient = getRedisClient()
            if (redisClient) {
                await redisClient.del(key)
            }
            this.localCache.delete(key)
        } catch (error) {
            console.error('Cache delete error:', error)
        }
    }

    // Batch operations for better performance
    async mget<T>(keys: string[]): Promise<(T | null)[]> {
        try {
            const redisClient = getRedisClient()
            if (redisClient) {
                const results = await redisClient.mget(...keys)
                return results as (T | null)[]
            }
            return keys.map(() => null)
        } catch (error) {
            console.error('Cache mget error:', error)
            return keys.map(() => null)
        }
    }

    async mset(keyValues: Record<string, any>, ttl: number = 1800): Promise<void> {
        try {
            const redisClient = getRedisClient()
            if (redisClient) {
                const pipeline = redisClient.pipeline()

                Object.entries(keyValues).forEach(([key, value]) => {
                    pipeline.setex(key, ttl, value)
                })

                await pipeline.exec()
            }
        } catch (error) {
            console.error('Cache mset error:', error)
        }
    }
}

export const cache = FastCache.getInstance()