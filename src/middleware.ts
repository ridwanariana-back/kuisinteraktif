import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({
    request: { headers: request.headers },
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) { return request.cookies.get(name)?.value },
        set(name: string, value: string, options: CookieOptions) {
          request.cookies.set({ name, value, ...options })
          response = NextResponse.next({ request: { headers: request.headers } })
          response.cookies.set({ name, value, ...options })
        },
        remove(name: string, options: CookieOptions) {
          request.cookies.set({ name, value: '', ...options })
          response = NextResponse.next({ request: { headers: request.headers } })
          response.cookies.set({ name, value: '', ...options })
        },
      },
    }
  )

  // GANTI: Gunakan getUser() agar lebih aman sesuai saran log tadi
  const { data: { user } } = await supabase.auth.getUser()

  const path = request.nextUrl.pathname
  const isAuthPage = path === '/' || path === '/register'

  // JIKA SUDAH LOGIN
  if (user) {
    // Ambil data role dari tabel profiles
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single()

    const role = profile?.role

    // Jika dia Admin tapi malah buka halaman login atau dashboard biasa
    if (role === 'admin' && (isAuthPage || path === '/dashboard')) {
       return NextResponse.redirect(new URL('/admin', request.url))
    }

    // Jika dia Siswa tapi mau coba-coba masuk ke halaman admin
    if (role === 'siswa' && path.startsWith('/admin')) {
       return NextResponse.redirect(new URL('/dashboard', request.url))
    }

    // Jika dia sudah login (apapun role-nya) mau ke halaman login
    if (isAuthPage) {
      return NextResponse.redirect(new URL(role === 'admin' ? '/admin/generate' : '/dashboard', request.url))
    }
  } 
  // JIKA BELUM LOGIN
  else if (!isAuthPage && !path.startsWith('/_next')) {
    return NextResponse.redirect(new URL('/', request.url))
  }

  return response
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
}