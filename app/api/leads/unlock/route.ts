import { type NextRequest, NextResponse } from "next/server"
import { verifyToken } from "@/lib/auth"
import { sql } from "@/lib/db"

const PLAN_LIMITS = {
  free: 10,
  pro: 200,
  premium: 1000,
}

export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get("auth-token")?.value
    if (!token) {
      return NextResponse.json({ error: "Não autorizado" }, { status: 401 })
    }

    const decoded = verifyToken(token)
    if (!decoded) {
      return NextResponse.json({ error: "Token inválido" }, { status: 401 })
    }

    const { leadId } = await request.json()

    // Verificar se o lead existe
    const leadExists = await sql`
      SELECT id FROM leads_cpf WHERE id = ${leadId}
    `

    if (leadExists.length === 0) {
      return NextResponse.json({ error: "Lead não encontrado" }, { status: 404 })
    }

    // Verificar se já foi desbloqueado
    const alreadyUnlocked = await sql`
      SELECT id FROM leads_desbloqueados 
      WHERE user_id = ${decoded.id} AND lead_id = ${leadId}
    `

    if (alreadyUnlocked.length > 0) {
      return NextResponse.json({ error: "Lead já foi desbloqueado" }, { status: 400 })
    }

    // Verificar limite mensal
    const currentMonth = new Date().toISOString().slice(0, 7) // YYYY-MM
    const monthlyCount = await sql`
      SELECT COUNT(*) as count 
      FROM leads_desbloqueados 
      WHERE user_id = ${decoded.id} 
      AND DATE_TRUNC('month', created_at) = DATE_TRUNC('month', CURRENT_DATE)
    `

    const currentCount = Number.parseInt(monthlyCount[0].count)
    const limit = PLAN_LIMITS[decoded.plano as keyof typeof PLAN_LIMITS] || 10

    if (currentCount >= limit) {
      return NextResponse.json(
        {
          error: `Limite mensal de ${limit} leads atingido. Faça upgrade do seu plano.`,
          limitReached: true,
        },
        { status: 400 },
      )
    }

    // Desbloquear lead
    await sql`
      INSERT INTO leads_desbloqueados (user_id, lead_id)
      VALUES (${decoded.id}, ${leadId})
    `

    // Buscar dados completos do lead
    const leadData = await sql`
      SELECT * FROM leads_cpf WHERE id = ${leadId}
    `

    return NextResponse.json({
      message: "Lead desbloqueado com sucesso",
      lead: leadData[0],
      remainingLeads: limit - currentCount - 1,
    })
  } catch (error) {
    console.error("Erro ao desbloquear lead:", error)
    return NextResponse.json({ error: "Erro interno do servidor" }, { status: 500 })
  }
}
