import { type NextRequest, NextResponse } from "next/server"
import { verifyToken } from "@/lib/auth"
import { sql } from "@/lib/db"
import { getCityFromPhone } from "@/lib/ddd-map"

export async function POST(request: NextRequest) {
  try {
    console.log("🔍 [ADMIN BULK ADD] Iniciando verificação...")

    const token = request.cookies.get("auth-token")?.value
    if (!token) {
      console.log("❌ [ADMIN BULK ADD] Sem token")
      return NextResponse.json({ error: "Não autorizado" }, { status: 401 })
    }

    const decoded = verifyToken(token)
    if (!decoded) {
      console.log("❌ [ADMIN BULK ADD] Token inválido")
      return NextResponse.json({ error: "Token inválido" }, { status: 401 })
    }

    console.log("👤 [ADMIN BULK ADD] Token decodificado:", {
      id: decoded.id,
      email: decoded.email,
      is_admin: decoded.is_admin,
    })

    if (!decoded.is_admin) {
      console.log("❌ [ADMIN BULK ADD] Usuário não é admin")
      return NextResponse.json({ error: "Acesso negado - não é admin" }, { status: 403 })
    }

    const { phones, nicho } = await request.json()
    console.log("📝 [ADMIN BULK ADD] Dados recebidos:", { phonesCount: phones?.split(",").length, nicho })

    if (!phones || !nicho) {
      return NextResponse.json({ error: "Telefones e nicho são obrigatórios" }, { status: 400 })
    }

    // Processar números
    const phoneList = phones
      .split(",")
      .map((phone: string) => phone.trim())
      .filter((phone: string) => phone.length > 0)

    if (phoneList.length === 0) {
      return NextResponse.json({ error: "Nenhum número válido encontrado" }, { status: 400 })
    }

    let addedCount = 0

    for (const phone of phoneList) {
      try {
        // Verificar se já existe
        const existing = await sql`
          SELECT id FROM leads_cpf WHERE telefone = ${phone}
        `

        if (existing.length === 0) {
          // Inferir cidade pelo DDD
          const { cidade, estado } = getCityFromPhone(phone)

          await sql`
            INSERT INTO leads_cpf (telefone, cidade, estado, nicho, whatsapp_ativo)
            VALUES (${phone}, ${cidade}, ${estado}, ${nicho}, true)
          `
          addedCount++
        }
      } catch (error) {
        console.error(`Erro ao adicionar ${phone}:`, error)
      }
    }

    console.log("✅ [ADMIN BULK ADD] Leads adicionados:", addedCount)
    return NextResponse.json({
      message: `${addedCount} leads adicionados com sucesso`,
      count: addedCount,
    })
  } catch (error) {
    console.error("💥 [ADMIN BULK ADD] Erro:", error)
    return NextResponse.json({ error: "Erro interno do servidor" }, { status: 500 })
  }
}
