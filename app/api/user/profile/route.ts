import { type NextRequest, NextResponse } from "next/server"
import { verifyToken } from "@/lib/auth"
import { sql } from "@/lib/db"

export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get("auth-token")?.value
    if (!token) {
      return NextResponse.json({ error: "Não autorizado" }, { status: 401 })
    }

    const decoded = verifyToken(token)
    if (!decoded) {
      return NextResponse.json({ error: "Token inválido" }, { status: 401 })
    }

    // Buscar dados do usuário
    const userResult = await sql`
      SELECT id, nome, email, plano, stripe_customer_id, stripe_subscription_id, is_admin, created_at
      FROM users 
      WHERE id = ${decoded.id}
    `

    if (userResult.length === 0) {
      return NextResponse.json({ error: "Usuário não encontrado" }, { status: 404 })
    }

    const user = userResult[0]

    // Contar leads desbloqueados no mês atual
    const monthlyCountResult = await sql`
      SELECT COUNT(*) as count 
      FROM leads_desbloqueados 
      WHERE user_id = ${decoded.id} 
      AND DATE_TRUNC('month', created_at) = DATE_TRUNC('month', CURRENT_DATE)
    `

    const monthlyUnlockedCount = Number.parseInt(monthlyCountResult[0].count)

    return NextResponse.json({
      user,
      monthlyUnlockedCount,
    })
  } catch (error) {
    console.error("Erro ao buscar perfil:", error)
    return NextResponse.json({ error: "Erro interno do servidor" }, { status: 500 })
  }
}
