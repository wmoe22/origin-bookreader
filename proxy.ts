import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl

    // Public routes that don't require authentication
    const publicRoutes = [
        '/',
        '/login',
        '/sign-up',
        '/auth',
    ]

    // API routes that don't require authentication
    const publicApiRoutes = [
        '/api/auth/login',
        '/api/auth/signup',
        '/api/auth/logout',
    ]

    // Check if current path is public
    const isPublicRoute = publicRoutes.some(route => pathname === route || pathname.startsWith('/auth/'))
    const isPublicApi = publicApiRoutes.some(route => pathname.startsWith(route))

    // Allow public routes and API routes
    if (isPublicRoute || isPublicApi) {
        return NextResponse.next()
    }

    let response = NextResponse.next({
        request: {
            headers: request.headers,
        },
    })

    const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
            cookies: {
                getAll() {
                    return request.cookies.getAll()
                },
                setAll(cookiesToSet) {
                    cookiesToSet.forEach(({ name, value, options }) => {
                        request.cookies.set(name, value)
                        response.cookies.set(name, value, options)
                    })
                },
            },
        }
    )

    // Check authentication
    const { data: { user }, error } = await supabase.auth.getUser()

    // If no user and trying to access protected route, redirect to login
    if (!user && !isPublicRoute && !isPublicApi) {
        const redirectUrl = new URL('/login', request.url)
        redirectUrl.searchParams.set('redirect', pathname)
        return NextResponse.redirect(redirectUrl)
    }

    // If user is authenticated and trying to access auth pages, redirect to library
    if (user && (pathname === '/login' || pathname === '/sign-up')) {
        return NextResponse.redirect(new URL('/library', request.url))
    }

    return response
}

export const config = {
    matcher: [
        /*
         * Match all request paths except for the ones starting with:
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         * - public files
         */
        '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
    ],
}