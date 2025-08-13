import { type NextRequest, NextResponse } from "next/server"
import { verifyToken } from "@/lib/auth"
import { sql } from "@/lib/db"

export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get("auth-token")?.value
    if (!token) {
      return NextResponse.json({ error: "Não autorizado" }, { status: 401 })
    }

    const decoded = verifyToken(token)
    if (!decoded || !decoded.is_admin) {
      return NextResponse.json({ error: "Acesso negado" }, { status: 403 })
    }

    const { nome, telefone, cidade, nicho, whatsapp_ativo } = await request.json()

    if (!nome || !telefone || !cidade || !nicho) {
      return NextResponse.json({ error: "Todos os campos são obrigatórios" }, { status: 400 })
    }

    await sql`
      INSERT INTO leads_cpf (nome, telefone, cidade, nicho, whatsapp_ativo)
      VALUES (${nome}, ${telefone}, ${cidade}, ${nicho}, ${whatsapp_ativo})
    `

    return NextResponse.json({ message: "Lead adicionado com sucesso" })
  } catch (error) {
    console.error("Erro ao adicionar lead:", error)
    return NextResponse.json({ error: "Erro interno do servidor" }, { status: 500 })
  }
}
