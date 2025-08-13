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

    const { searchParams } = new URL(request.url)
    const page = Number.parseInt(searchParams.get("page") || "1")
    const limit = Number.parseInt(searchParams.get("limit") || "20")
    const offset = (page - 1) * limit

    // Filtros para usuários Premium
    const cidade = searchParams.get("cidade")
    const nicho = searchParams.get("nicho")
    const estado = searchParams.get("estado")

    let whereClause = ""
    const params: any[] = []

    // Aplicar filtros apenas para usuários Premium
    if (decoded.plano === "premium") {
      const conditions = []

      if (cidade) {
        conditions.push(`LOWER(l.cidade) LIKE LOWER($${params.length + 1})`)
        params.push(`%${cidade}%`)
      }

      if (estado) {
        conditions.push(`LOWER(l.estado) LIKE LOWER($${params.length + 1})`)
        params.push(`%${estado}%`)
      }

      if (nicho) {
        conditions.push(`LOWER(l.nicho) LIKE LOWER($${params.length + 1})`)
        params.push(`%${nicho}%`)
      }

      if (conditions.length > 0) {
        whereClause = `WHERE ${conditions.join(" AND ")}`
      }
    }

    // Buscar leads disponíveis
    const leads = await sql`
      SELECT l.*, 
             CASE WHEN ld.id IS NOT NULL THEN true ELSE false END as desbloqueado
      FROM leads_cpf l
      LEFT JOIN leads_desbloqueados ld ON l.id = ld.lead_id AND ld.user_id = ${decoded.id}
      ${whereClause ? sql.unsafe(whereClause) : sql``}
      ORDER BY l.created_at DESC
      LIMIT ${limit} OFFSET ${offset}
    `

    // Contar total de leads
    const totalResult = await sql`
      SELECT COUNT(*) as total 
      FROM leads_cpf l
      ${whereClause ? sql.unsafe(whereClause) : sql``}
    `
    const total = Number.parseInt(totalResult[0].total)

    return NextResponse.json({
      leads,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
      canFilter: decoded.plano === "premium",
    })
  } catch (error) {
    console.error("Erro ao buscar leads:", error)
    return NextResponse.json({ error: "Erro interno do servidor" }, { status: 500 })
  }
}
