import { type NextRequest, NextResponse } from "next/server"
import { verifyToken } from "@/lib/auth"
import { sql } from "@/lib/db"

export async function POST(request: NextRequest) {
  try {
    console.log("🔍 [ADMIN UPDATE PLAN] Iniciando verificação...")

    const token = request.cookies.get("auth-token")?.value
    if (!token) {
      console.log("❌ [ADMIN UPDATE PLAN] Sem token")
      return NextResponse.json({ error: "Não autorizado" }, { status: 401 })
    }

    const decoded = verifyToken(token)
    if (!decoded) {
      console.log("❌ [ADMIN UPDATE PLAN] Token inválido")
      return NextResponse.json({ error: "Token inválido" }, { status: 401 })
    }

    console.log("👤 [ADMIN UPDATE PLAN] Token decodificado:", {
      id: decoded.id,
      email: decoded.email,
      is_admin: decoded.is_admin,
    })

    if (!decoded.is_admin) {
      console.log("❌ [ADMIN UPDATE PLAN] Usuário não é admin")
      return NextResponse.json({ error: "Acesso negado - não é admin" }, { status: 403 })
    }

    const { userId, plan } = await request.json()
    console.log("📝 [ADMIN UPDATE PLAN] Atualizando:", { userId, plan })

    if (!["free", "pro", "premium"].includes(plan)) {
      return NextResponse.json({ error: "Plano inválido" }, { status: 400 })
    }

    await sql`
      UPDATE users 
      SET plano = ${plan}
      WHERE id = ${userId} AND is_admin = false
    `

    console.log("✅ [ADMIN UPDATE PLAN] Plano atualizado com sucesso")
    return NextResponse.json({ message: "Plano atualizado com sucesso" })
  } catch (error) {
    console.error("💥 [ADMIN UPDATE PLAN] Erro:", error)
    return NextResponse.json({ error: "Erro interno do servidor" }, { status: 500 })
  }
}
