import bcrypt from "bcryptjs"
import { sql } from "./db"

export interface User {
  id: number
  nome: string
  email: string
  senha_hash?: string
  plano: "free" | "pro" | "premium"
  stripe_customer_id?: string
  stripe_subscription_id?: string
  is_admin: boolean
  created_at: string
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10)
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash)
}

// Token com is_admin correto
export function generateToken(user: User): string {
  const payload = {
    id: user.id,
    email: user.email,
    plano: user.plano,
    is_admin: user.is_admin,
    timestamp: Date.now(),
  }
  console.log("🔑 Gerando token com payload:", payload)
  return Buffer.from(JSON.stringify(payload)).toString("base64")
}

// Verificar token com logs detalhados
export function verifyToken(token: string): any {
  try {
    console.log("🔍 Verificando token:", token.substring(0, 20) + "...")
    const payload = JSON.parse(Buffer.from(token, "base64").toString())
    console.log("✅ Token verificado com sucesso:", {
      id: payload.id,
      email: payload.email,
      is_admin: payload.is_admin,
      timestamp: new Date(payload.timestamp).toISOString(),
    })
    return payload
  } catch (error) {
    console.error("❌ Erro ao verificar token:", error)
    return null
  }
}

export async function getUserById(id: number): Promise<User | null> {
  const result = await sql`
    SELECT id, nome, email, plano, stripe_customer_id, stripe_subscription_id, is_admin, created_at
    FROM users 
    WHERE id = ${id}
  `
  return result[0] || null
}

export async function getUserByEmail(email: string): Promise<(User & { senha_hash: string }) | null> {
  const result = await sql`
    SELECT id, nome, email, senha_hash, plano, stripe_customer_id, stripe_subscription_id, is_admin, created_at
    FROM users 
    WHERE email = ${email}
  `
  return result[0] || null
}
