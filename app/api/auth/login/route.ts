import { type NextRequest, NextResponse } from "next/server"
import { sql } from "@/lib/db"

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json()

    if (!email || !password) {
      return NextResponse.json({ error: "Email e senha são obrigatórios" }, { status: 400 })
    }

    console.log("🔍 [LOGIN] Tentativa de login:", email)

    // Buscar usuário no banco
    const users = await sql`
      SELECT id, email, senha_hash, nome, plano, is_admin 
      FROM users 
      WHERE email = ${email}
    `

    if (users.length === 0) {
      console.log("❌ [LOGIN] Usuário não encontrado")
      return NextResponse.json({ error: "Credenciais inválidas" }, { status: 401 })
    }

    const user = users[0]
    console.log("👤 [LOGIN] Usuário encontrado:", {
      id: user.id,
      email: user.email,
      is_admin: user.is_admin,
      senha_recebida: password,
      senha_banco: user.senha_hash,
    })

    // Comparação direta de senha (texto puro)
    if (password !== user.senha_hash) {
      console.log("❌ [LOGIN] Senha incorreta")
      return NextResponse.json({ error: "Credenciais inválidas" }, { status: 401 })
    }

    console.log("✅ [LOGIN] Senha correta!")

    // Determinar redirecionamento
    const redirectTo = user.is_admin ? "/admin" : "/dashboard"
    console.log("🎯 [LOGIN] Redirecionando para:", redirectTo)

    // Criar token com is_admin
    const tokenData = {
      id: user.id,
      email: user.email,
      plano: user.plano,
      is_admin: user.is_admin,
      timestamp: Date.now(),
    }
    const token = Buffer.from(JSON.stringify(tokenData)).toString("base64")
    console.log("🔑 [LOGIN] Token criado:", {
      tokenData,
      token: token.substring(0, 50) + "...",
    })

    const response = NextResponse.json({
      success: true,
      redirectTo,
      user: {
        id: user.id,
        email: user.email,
        nome: user.nome,
        plano: user.plano,
        isAdmin: user.is_admin,
      },
    })

    // Cookie
    response.cookies.set("auth-token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7, // 7 dias
    })

    console.log("✅ [LOGIN] Login realizado com sucesso, cookie definido")
    return response
  } catch (error) {
    console.error("💥 [LOGIN] Erro no login:", error)
    return NextResponse.json({ error: "Erro interno do servidor" }, { status: 500 })
  }
}
