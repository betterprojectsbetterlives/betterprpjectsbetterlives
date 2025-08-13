import { type NextRequest, NextResponse } from "next/server"
import { hashPassword, generateToken } from "@/lib/auth"
import { sql } from "@/lib/db"

export async function POST(request: NextRequest) {
  try {
    console.log("🔍 [REGISTER API] Iniciando requisição de registro...")
    const { nome, email, password, selectedPlan = "free" } = await request.json()
    console.log("📝 [REGISTER API] Dados recebidos:", { nome, email, selectedPlan })

    if (!nome || !email || !password) {
      return NextResponse.json({ error: "Todos os campos são obrigatórios" }, { status: 400 })
    }

    if (password.length < 6) {
      return NextResponse.json({ error: "Senha deve ter pelo menos 6 caracteres" }, { status: 400 })
    }

    console.log("DB: [REGISTER API] Verificando se o email já existe:", email)
    // Verificar se email já existe
    const existingUser = await sql`
      SELECT id FROM users WHERE email = ${email}
    `

    if (existingUser.length > 0) {
      console.log("❌ [REGISTER API] Email já em uso:", email)
      return NextResponse.json({ error: "Email já está em uso" }, { status: 400 })
    }
    console.log("✅ [REGISTER API] Email disponível.")

    console.log("🔒 [REGISTER API] Hash da senha...")
    const hashedPassword = await hashPassword(password)

    console.log("DB: [REGISTER API] Inserindo novo usuário no banco de dados...")
    // Criar usuário com plano selecionado
    const result = await sql`
      INSERT INTO users (nome, email, senha_hash, plano)
      VALUES (${nome}, ${email}, ${hashedPassword}, ${selectedPlan})
      RETURNING id, nome, email, plano, is_admin, created_at
    `

    const user = result[0]
    console.log("✅ [REGISTER API] Usuário criado:", { id: user.id, email: user.email, plano: user.plano })
    console.log("🔑 [REGISTER API] Gerando token...")
    const token = generateToken(user)

    console.log("🍪 [REGISTER API] Definindo cookie de autenticação...")
    const response = NextResponse.json({
      message: "Conta criada com sucesso",
      user: {
        id: user.id,
        nome: user.nome,
        email: user.email,
        plano: user.plano,
        is_admin: user.is_admin,
      },
      selectedPlan,
    })

    response.cookies.set("auth-token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7, // 7 dias
    })

    console.log("✅ [REGISTER API] Registro concluído com sucesso.")
    return response
  } catch (error) {
    console.error("💥 [REGISTER API] Erro no registro:", error)
    return NextResponse.json({ error: "Erro interno do servidor" }, { status: 500 })
  }
}
