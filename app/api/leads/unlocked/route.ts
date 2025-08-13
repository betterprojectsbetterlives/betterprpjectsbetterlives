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

    const unlockedLeads = await sql`
      SELECT l.*, ld.created_at as unlocked_at
      FROM leads_cpf l
      INNER JOIN leads_desbloqueados ld ON l.id = ld.lead_id
      WHERE ld.user_id = ${decoded.id}
      ORDER BY ld.created_at DESC
    `

    return NextResponse.json({ leads: unlockedLeads })
  } catch (error) {
    console.error("Erro ao buscar leads desbloqueados:", error)
    return NextResponse.json({ error: "Erro interno do servidor" }, { status: 500 })
  }
}
