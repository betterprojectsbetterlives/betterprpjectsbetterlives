import { type NextRequest, NextResponse } from "next/server"
import { sql } from "@/lib/db"

export async function GET(request: NextRequest) {
  try {
    console.log("🔍 [ADMIN LEADS API] Iniciando...")

    const token = request.cookies.get("auth-token")?.value
    console.log("🔑 [ADMIN LEADS API] Token:", token ? `${token.substring(0, 20)}...` : "MISSING")

    if (!token) {
      console.log("❌ [ADMIN LEADS API] Sem token")
      return NextResponse.json({ error: "Não autorizado - sem token" }, { status: 401 })
    }

    let decoded
    try {
      decoded = JSON.parse(Buffer.from(token, "base64").toString())
      console.log("👤 [ADMIN LEADS API] Token decodificado:", {
        id: decoded.id,
        email: decoded.email,
        is_admin: decoded.is_admin,
      })
    } catch (error) {
      console.log("❌ [ADMIN LEADS API] Erro ao decodificar token:", error)
      return NextResponse.json({ error: "Token inválido" }, { status: 401 })
    }

    if (!decoded.is_admin) {
      console.log("❌ [ADMIN LEADS API] Usuário não é admin")
      return NextResponse.json({ error: "Acesso negado - não é admin" }, { status: 403 })
    }

    console.log("✅ [ADMIN LEADS API] Admin verificado, buscando leads...")

    const leads = await sql`
      SELECT * FROM leads_cpf
      ORDER BY created_at DESC
    `

    console.log("📊 [ADMIN LEADS API] Leads encontrados:", leads.length)
    return NextResponse.json({ leads })
  } catch (error) {
    console.error("💥 [ADMIN LEADS API] Erro:", error)
    return NextResponse.json({ error: "Erro interno do servidor" }, { status: 500 })
  }
}
