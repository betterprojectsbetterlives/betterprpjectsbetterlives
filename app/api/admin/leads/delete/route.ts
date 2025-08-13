import { type NextRequest, NextResponse } from "next/server"
import { verifyToken } from "@/lib/auth"
import { sql } from "@/lib/db"

export async function DELETE(request: NextRequest) {
  try {
    console.log("🔍 [ADMIN DELETE LEAD] Iniciando verificação...")

    const token = request.cookies.get("auth-token")?.value
    if (!token) {
      console.log("❌ [ADMIN DELETE LEAD] Sem token")
      return NextResponse.json({ error: "Não autorizado" }, { status: 401 })
    }

    const decoded = verifyToken(token)
    if (!decoded) {
      console.log("❌ [ADMIN DELETE LEAD] Token inválido")
      return NextResponse.json({ error: "Token inválido" }, { status: 401 })
    }

    console.log("👤 [ADMIN DELETE LEAD] Token decodificado:", {
      id: decoded.id,
      email: decoded.email,
      is_admin: decoded.is_admin,
    })

    if (!decoded.is_admin) {
      console.log("❌ [ADMIN DELETE LEAD] Usuário não é admin")
      return NextResponse.json({ error: "Acesso negado - não é admin" }, { status: 403 })
    }

    const { leadId } = await request.json()
    console.log("🗑️ [ADMIN DELETE LEAD] Excluindo lead:", leadId)

    await sql`DELETE FROM leads_cpf WHERE id = ${leadId}`

    console.log("✅ [ADMIN DELETE LEAD] Lead excluído com sucesso")
    return NextResponse.json({ message: "Lead excluído com sucesso" })
  } catch (error) {
    console.error("💥 [ADMIN DELETE LEAD] Erro:", error)
    return NextResponse.json({ error: "Erro interno do servidor" }, { status: 500 })
  }
}
