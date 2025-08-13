import { type NextRequest, NextResponse } from "next/server"
import { verifyToken } from "@/lib/auth"
import { sql } from "@/lib/db"

export async function DELETE(request: NextRequest) {
  try {
    const token = request.cookies.get("auth-token")?.value
    if (!token) {
      return NextResponse.json({ error: "Não autorizado" }, { status: 401 })
    }

    const decoded = verifyToken(token)
    if (!decoded || !decoded.is_admin) {
      return NextResponse.json({ error: "Acesso negado" }, { status: 403 })
    }

    const { userId } = await request.json()

    // Não permitir excluir o próprio admin
    if (decoded.id === userId) {
      return NextResponse.json({ error: "Não é possível excluir sua própria conta" }, { status: 400 })
    }

    // Excluir leads desbloqueados do usuário primeiro
    await sql`DELETE FROM leads_desbloqueados WHERE user_id = ${userId}`

    // Excluir usuário
    await sql`DELETE FROM users WHERE id = ${userId} AND is_admin = false`

    return NextResponse.json({ message: "Usuário excluído com sucesso" })
  } catch (error) {
    console.error("Erro ao excluir usuário:", error)
    return NextResponse.json({ error: "Erro interno do servidor" }, { status: 500 })
  }
}
