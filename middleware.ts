import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

export function middleware(request: NextRequest) {
  const token = request.cookies.get("auth-token")?.value
  const path = request.nextUrl.pathname

  console.log("🛡️ [MIDDLEWARE] Path:", path, "Token:", token ? "EXISTS" : "MISSING")

  // Rotas que precisam de autenticação
  if (path.startsWith("/dashboard") || path.startsWith("/admin")) {
    // Se não tem token, redirecionar para login
    if (!token) {
      console.log("❌ [MIDDLEWARE] Sem token, redirecionando para login")
      return NextResponse.redirect(new URL("/auth/login", request.url))
    }

    try {
      // Decodificar token
      const tokenData = JSON.parse(Buffer.from(token, "base64").toString())
      console.log("🔍 [MIDDLEWARE] Token decodificado:", {
        id: tokenData.id,
        email: tokenData.email,
        is_admin: tokenData.is_admin,
        path: path,
      })

      // Se está tentando acessar /admin mas não é admin
      if (path.startsWith("/admin")) {
        if (!tokenData.is_admin) {
          console.log("❌ [MIDDLEWARE] Não é admin, redirecionando para dashboard")
          return NextResponse.redirect(new URL("/dashboard", request.url))
        }
        console.log("✅ [MIDDLEWARE] Admin verificado, permitindo acesso ao", path)
      }

      console.log("✅ [MIDDLEWARE] Acesso autorizado para", path)
      return NextResponse.next()
    } catch (error) {
      console.log("❌ [MIDDLEWARE] Token inválido:", error)
      return NextResponse.redirect(new URL("/auth/login", request.url))
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/dashboard/:path*", "/admin/:path*"],
}
