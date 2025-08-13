import { type NextRequest, NextResponse } from "next/server"
import { sql } from "@/lib/db"

export async function GET(request: NextRequest) {
  try {
    console.log("🔍 [ADMIN STATS API] Iniciando...")

    const token = request.cookies.get("auth-token")?.value
    console.log("🔑 [ADMIN STATS API] Token:", token ? `${token.substring(0, 20)}...` : "MISSING")

    if (!token) {
      console.log("❌ [ADMIN STATS API] Sem token")
      return NextResponse.json({ error: "Não autorizado - sem token" }, { status: 401 })
    }

    let decoded
    try {
      decoded = JSON.parse(Buffer.from(token, "base64").toString())
      console.log("👤 [ADMIN STATS API] Token decodificado:", {
        id: decoded.id,
        email: decoded.email,
        is_admin: decoded.is_admin,
      })
    } catch (error) {
      console.log("❌ [ADMIN STATS API] Erro ao decodificar token:", error)
      return NextResponse.json({ error: "Token inválido" }, { status: 401 })
    }

    if (!decoded.is_admin) {
      console.log("❌ [ADMIN STATS API] Usuário não é admin")
      return NextResponse.json({ error: "Acesso negado - não é admin" }, { status: 403 })
    }

    console.log("✅ [ADMIN STATS API] Admin verificado, buscando estatísticas...")

    // Total de usuários (excluindo admin)
    const totalUsersResult = await sql`
      SELECT COUNT(*) as count FROM users WHERE is_admin = false
    `

    // Total de leads
    const totalLeadsResult = await sql`
      SELECT COUNT(*) as count FROM leads_cpf
    `

    // Total de leads desbloqueados este mês
    const totalUnlockedThisMonthResult = await sql`
      SELECT COUNT(*) as count 
      FROM leads_desbloqueados 
      WHERE DATE_TRUNC('month', created_at) = DATE_TRUNC('month', CURRENT_DATE)
    `

    const stats = {
      totalUsers: Number.parseInt(totalUsersResult[0].count),
      totalLeads: Number.parseInt(totalLeadsResult[0].count),
      totalUnlockedThisMonth: Number.parseInt(totalUnlockedThisMonthResult[0].count),
    }

    console.log("📊 [ADMIN STATS API] Estatísticas:", stats)
    return NextResponse.json(stats)
  } catch (error) {
    console.error("💥 [ADMIN STATS API] Erro:", error)
    return NextResponse.json({ error: "Erro interno do servidor" }, { status: 500 })
  }
}
