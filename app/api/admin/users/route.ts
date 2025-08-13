import { type NextRequest, NextResponse } from "next/server"
import { sql } from "@/lib/db"

export async function GET(request: NextRequest) {
  try {
    console.log("🔍 [ADMIN USERS API] Iniciando...")
    console.log("🔍 [ADMIN USERS API] Headers:", Object.fromEntries(request.headers.entries()))
    console.log("🔍 [ADMIN USERS API] Cookies:", request.cookies.getAll())

    const token = request.cookies.get("auth-token")?.value
    console.log("🔑 [ADMIN USERS API] Token:", token ? `${token.substring(0, 20)}...` : "MISSING")

    if (!token) {
      console.log("❌ [ADMIN USERS API] Sem token")
      return NextResponse.json({ error: "Não autorizado - sem token" }, { status: 401 })
    }

    let decoded
    try {
      decoded = JSON.parse(Buffer.from(token, "base64").toString())
      console.log("👤 [ADMIN USERS API] Token decodificado:", {
        id: decoded.id,
        email: decoded.email,
        is_admin: decoded.is_admin,
        timestamp: new Date(decoded.timestamp).toISOString(),
      })
    } catch (error) {
      console.log("❌ [ADMIN USERS API] Erro ao decodificar token:", error)
      return NextResponse.json({ error: "Token inválido" }, { status: 401 })
    }

    if (!decoded.is_admin) {
      console.log("❌ [ADMIN USERS API] Usuário não é admin")
      return NextResponse.json({ error: "Acesso negado - não é admin" }, { status: 403 })
    }

    console.log("✅ [ADMIN USERS API] Admin verificado, buscando usuários...")

    const users = await sql`
      SELECT u.id, u.nome, u.email, u.plano, u.created_at,
             COUNT(ld.id) as leads_count
      FROM users u
      LEFT JOIN leads_desbloqueados ld ON u.id = ld.user_id
      WHERE u.is_admin = false
      GROUP BY u.id, u.nome, u.email, u.plano, u.created_at
      ORDER BY u.created_at DESC
    `

    console.log("📊 [ADMIN USERS API] Usuários encontrados:", users.length)
    return NextResponse.json({ users })
  } catch (error) {
    console.error("💥 [ADMIN USERS API] Erro:", error)
    return NextResponse.json({ error: "Erro interno do servidor" }, { status: 500 })
  }
}
