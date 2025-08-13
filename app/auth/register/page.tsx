"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Eye, EyeOff, UserPlus, Star } from "lucide-react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"

export default function RegisterPage() {
  const [nome, setNome] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [selectedPlan, setSelectedPlan] = useState("free")

  const router = useRouter()
  const searchParams = useSearchParams()

  useEffect(() => {
    // Verificar se veio com um plano selecionado
    const planFromUrl = searchParams.get("plan")
    if (planFromUrl && ["free", "pro", "premium"].includes(planFromUrl)) {
      setSelectedPlan(planFromUrl)
    }
  }, [searchParams])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nome, email, password, selectedPlan }),
      })

      const data = await response.json()

      if (response.ok) {
        if (selectedPlan !== "free") {
          // Redirecionar para o dashboard com um parâmetro para acionar o checkout
          router.push(`/dashboard?redirect_to_checkout=true&plan_type=${selectedPlan}`)
        } else {
          // Para planos gratuitos, apenas redirecionar para o dashboard
          router.push("/dashboard")
        }
      } else {
        setError(data.error || "Erro ao criar conta")
      }
    } catch (err) {
      setError("Erro de conexão")
    } finally {
      setLoading(false)
    }
  }

  const planDetails = {
    free: { name: "Gratuito", price: "R$ 0", leads: "10 leads/mês", color: "gray" },
    pro: { name: "Pro", price: "R$ 59", leads: "200 leads/mês", color: "blue" },
    premium: { name: "Premium", price: "R$ 99", leads: "1.000+ leads/mês", color: "yellow" },
  }

  const currentPlan = planDetails[selectedPlan as keyof typeof planDetails]

  return (
    <div className="min-h-screen flex">
      {/* Lado esquerdo - Branding */}
      <motion.div
        initial={{ opacity: 0, x: -50 }}
        animate={{ opacity: 1, x: 0 }}
        className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-blue-900 via-blue-800 to-blue-600 p-12 flex-col justify-center items-center text-white"
      >
        <div className="max-w-md text-center">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-4xl font-bold mb-6"
          >
            Infinity Leads
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="text-xl opacity-90 mb-8"
          >
            {selectedPlan === "free"
              ? "Comece gratuitamente e desbloqueie milhares de leads qualificados"
              : `Crie sua conta para usar o plano ${currentPlan.name}`}
          </motion.p>
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.6 }}
            className="w-32 h-32 bg-white/10 rounded-full flex items-center justify-center mx-auto"
          >
            <UserPlus className="w-16 h-16" />
          </motion.div>
        </div>
      </motion.div>

      {/* Lado direito - Formulário */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-gray-50">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
          <Card className="shadow-xl">
            <CardHeader className="text-center">
              <CardTitle className="text-2xl font-bold text-gray-900">Criar sua conta</CardTitle>
              <CardDescription>
                {selectedPlan === "free"
                  ? "Comece gratuitamente com 10 leads por mês"
                  : `Cadastre-se para usar o plano ${currentPlan.name}`}
              </CardDescription>

              {/* Mostrar plano selecionado */}
              {selectedPlan !== "free" && (
                <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <div className="flex items-center justify-center gap-2 mb-2">
                    <Badge className={`${currentPlan.color === "yellow" ? "bg-yellow-500" : "bg-blue-500"} text-white`}>
                      {selectedPlan === "premium" && <Star className="w-3 h-3 mr-1" />}
                      {currentPlan.name}
                    </Badge>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600">{currentPlan.price}/mês</div>
                    <div className="text-sm text-gray-600">{currentPlan.leads}</div>
                  </div>
                  <div className="text-xs text-gray-500 mt-2">
                    Após criar sua conta, você será redirecionado para o pagamento
                  </div>
                </div>
              )}
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                {error && (
                  <Alert variant="destructive">
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}

                <div className="space-y-2">
                  <Label htmlFor="nome">Nome completo</Label>
                  <Input
                    id="nome"
                    type="text"
                    value={nome}
                    onChange={(e) => setNome(e.target.value)}
                    placeholder="Seu nome"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="seu@email.com"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password">Senha</Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      required
                      minLength={6}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                  </div>
                </div>

                {/* Seletor de plano */}
                <div className="space-y-2">
                  <Label>Escolha seu plano</Label>
                  <div className="grid grid-cols-3 gap-2">
                    {Object.entries(planDetails).map(([key, plan]) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setSelectedPlan(key)}
                        className={`p-3 border rounded-lg text-center transition-all ${
                          selectedPlan === key
                            ? "border-blue-500 bg-blue-50 text-blue-700"
                            : "border-gray-200 hover:border-gray-300"
                        }`}
                      >
                        <div className="font-medium text-sm">{plan.name}</div>
                        <div className="text-xs text-gray-500">{plan.price}</div>
                      </button>
                    ))}
                  </div>
                </div>

                <Button type="submit" className="w-full" disabled={loading}>
                  {loading
                    ? "Criando conta..."
                    : selectedPlan === "free"
                      ? "Criar conta gratuita"
                      : `Criar conta e assinar ${currentPlan.name}`}
                </Button>

                <div className="text-center text-sm">
                  <span className="text-gray-600">Já tem uma conta? </span>
                  <Link href="/auth/login" className="text-blue-600 hover:underline font-medium">
                    Faça login
                  </Link>
                </div>
              </form>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  )
}
