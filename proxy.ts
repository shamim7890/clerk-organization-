import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server'
import { NextResponse } from 'next/server'

const isPublicRoute = createRouteMatcher([
  '/sign-in(.*)',
  '/sign-up(.*)',
  '/accept-invitation(.*)',
])

// Routes a pending user is allowed to visit to complete their task
const isTaskRoute = createRouteMatcher([
  '/create(.*)',
])

export default clerkMiddleware(async (auth, request) => {
  const { isAuthenticated, sessionStatus } = await auth()

  // ✅ Pending users can only access task routes and public routes
  // Without this they get redirected to sign-in which shows "already signed in"
  if (sessionStatus === 'pending') {
    if (isTaskRoute(request) || isPublicRoute(request)) {
      return NextResponse.next()
    }
    // Redirect pending users to create-organization to complete their task
    const url = request.nextUrl.clone()
    url.pathname = '/create'
    return NextResponse.redirect(url)
  }

  if (!isPublicRoute(request)) {
    await auth.protect()
  }
})

export const config = {
  matcher: [
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    '/(api|trpc)(.*)',
  ],
}