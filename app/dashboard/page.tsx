"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import {
  Users,
  Unlock,
  Download,
  Crown,
  Phone,
  MapPin,
  Target,
  CheckCircle,
  LogOut,
  CreditCard,
  AlertTriangle,
  MessageCircle,
  Search,
  Moon,
  Sun,
} from "lucide-react"
import { useRouter, useSearchParams } from "next/navigation"

interface Lead {
  id: number
  nome?: string
  telefone: string
  cidade: string
  estado: string
  nicho: string
  whatsapp_ativo: boolean
  desbloqueado: boolean
  unlocked_at?: string
}

const PLAN_LIMITS = {
  free: 10,
  pro: 200,
  premium: 1000,
}

const PLAN_NAMES = {
  free: "Gratuito",
  pro: "Pro",
  premium: "Premium",
}

export default function DashboardPage() {
  const [isDark, setIsDark] = useState(false)
  const [user, setUser] = useState<{
    id: number
    nome: string
    email: string
    plano: "free" | "pro" | "premium"
  } | null>(null)
  const [leads, setLeads] = useState<Lead[]>([])
  const [unlockedLeads, setUnlockedLeads] = useState<Lead[]>([])
  const [loading, setLoading] = useState(true)
  const [unlockingId, setUnlockingId] = useState<number | null>(null)
  const [monthlyCount, setMonthlyCount] = useState(0)
  const [alert, setAlert] = useState<{ type: "success" | "error"; message: string } | null>(null)
  const [canFilter, setCanFilter] = useState(false)

  // Filtros Premium
  const [filters, setFilters] = useState({
    cidade: "",
    estado: "",
    nicho: "",
  })

  const router = useRouter()
  const searchParams = useSearchParams()

  useEffect(() => {
    fetchUserData()
    fetchLeads()
    fetchUnlockedLeads()

    // Verificar se veio do Stripe
    if (searchParams.get("success") === "true") {
      setAlert({ type: "success", message: "Pagamento processado com sucesso! Seu plano foi atualizado." })
    }
    if (searchParams.get("canceled") === "true") {
      setAlert({ type: "error", message: "Pagamento cancelado. Você pode tentar novamente a qualquer momento." })
    }
    // Verificar se veio do registro para redirecionar para o checkout
    const redirectToCheckout = searchParams.get("redirect_to_checkout")
    const planType = searchParams.get("plan_type")

    if (redirectToCheckout === "true" && (planType === "pro" || planType === "premium")) {
      setAlert({ type: "success", message: "Redirecionando para o pagamento do seu plano..." })
      handleUpgrade(planType)
      // Limpar os parâmetros da URL para evitar re-trigger em refresh
      router.replace("/dashboard", undefined)
    }
  }, [searchParams])

  const fetchUserData = async () => {
    try {
      const response = await fetch("/api/user/profile")
      if (response.ok) {
        const data = await response.json()
        setUser(data.user)
        setMonthlyCount(data.monthlyUnlockedCount)
      }
    } catch (error) {
      console.error("Erro ao buscar dados do usuário:", error)
    }
  }

  const fetchLeads = async () => {
    try {
      const params = new URLSearchParams()
      if (filters.cidade) params.append("cidade", filters.cidade)
      if (filters.estado) params.append("estado", filters.estado)
      if (filters.nicho) params.append("nicho", filters.nicho)

      const response = await fetch(`/api/leads?${params.toString()}`)
      if (response.ok) {
        const data = await response.json()
        setLeads(data.leads)
        setCanFilter(data.canFilter)
      }
    } catch (error) {
      console.error("Erro ao buscar leads:", error)
    } finally {
      setLoading(false)
    }
  }

  const fetchUnlockedLeads = async () => {
    try {
      const response = await fetch("/api/leads/unlocked")
      if (response.ok) {
        const data = await response.json()
        setUnlockedLeads(data.leads)
      }
    } catch (error) {
      console.error("Erro ao buscar leads desbloqueados:", error)
    }
  }

  const unlockLead = async (leadId: number) => {
    setUnlockingId(leadId)
    try {
      const response = await fetch("/api/leads/unlock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ leadId }),
      })

      const data = await response.json()

      if (response.ok) {
        setAlert({ type: "success", message: "Lead desbloqueado com sucesso!" })
        fetchLeads()
        fetchUnlockedLeads()
        setMonthlyCount((prev) => prev + 1)
      } else {
        setAlert({ type: "error", message: data.error })
      }
    } catch (error) {
      setAlert({ type: "error", message: "Erro ao desbloquear lead" })
    } finally {
      setUnlockingId(null)
    }
  }

  const handleUpgrade = async (plan: "pro" | "premium") => {
    try {
      setAlert({ type: "success", message: "Redirecionando para o pagamento..." })

      const response = await fetch("/api/stripe/create-checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan }),
      })

      const data = await response.json()
      if (data.url) {
        window.location.href = data.url
      } else {
        setAlert({
          type: "error",
          message: "Erro ao processar pagamento. Verifique se os produtos estão configurados no Stripe.",
        })
      }
    } catch (error) {
      setAlert({ type: "error", message: "Erro ao processar pagamento" })
    }
  }

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" })
    router.push("/auth/login")
  }

  const exportToCSV = () => {
    const csvContent = [
      ["Telefone", "Cidade", "Estado", "Nicho", "WhatsApp Ativo"],
      ...unlockedLeads.map((lead) => [
        lead.telefone,
        lead.cidade,
        lead.estado,
        lead.nicho,
        lead.whatsapp_ativo ? "Sim" : "Não",
      ]),
    ]
      .map((row) => row.join(","))
      .join("\n")

    const blob = new Blob([csvContent], { type: "text/csv" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "leads-desbloqueados.csv"
    a.click()
  }

  const openWhatsApp = (phone: string) => {
    const cleanPhone = phone.replace(/\D/g, "")
    const whatsappUrl = `https://wa.me/${cleanPhone}`
    window.open(whatsappUrl, "_blank", "noopener,noreferrer")
  }

  const applyFilters = () => {
    fetchLeads()
  }

  const clearFilters = () => {
    setFilters({ cidade: "", estado: "", nicho: "" })
    setTimeout(fetchLeads, 100)
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  const limit = user ? PLAN_LIMITS[user.plano] : 10
  const remainingLeads = limit - monthlyCount

  return (
    <div className={`min-h-screen transition-colors duration-500 ${isDark ? "dark bg-slate-900" : "bg-gray-50"}`}>
      {/* Header */}
      <header
        className={`shadow-sm border-b transition-colors duration-500 ${
          isDark ? "bg-slate-800 border-slate-700" : "bg-white border-gray-200"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-900 to-blue-600 bg-clip-text text-transparent">
                Infinity Leads
              </h1>
              <Badge variant="outline" className="ml-4">
                {user && PLAN_NAMES[user.plano]}
              </Badge>
            </div>
            <div className="flex items-center gap-4">
              {/* Toggle Dark/Light */}
              <div className="flex items-center gap-2">
                <Sun className={`w-4 h-4 ${isDark ? "text-slate-400" : "text-yellow-500"}`} />
                <Switch checked={isDark} onCheckedChange={setIsDark} />
                <Moon className={`w-4 h-4 ${isDark ? "text-blue-400" : "text-slate-400"}`} />
              </div>
              <span className={`text-sm ${isDark ? "text-slate-300" : "text-gray-600"}`}>Olá, {user?.nome}</span>
              <Button variant="outline" size="sm" onClick={handleLogout}>
                <LogOut className="w-4 h-4 mr-2" />
                Sair
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {alert && (
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
            <Alert variant={alert.type === "error" ? "destructive" : "default"}>
              <AlertDescription>{alert.message}</AlertDescription>
            </Alert>
          </motion.div>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className={isDark ? "bg-slate-800 border-slate-700" : ""}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className={`text-sm font-medium ${isDark ? "text-slate-200" : ""}`}>Leads Restantes</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${isDark ? "text-white" : ""}`}>{remainingLeads}</div>
              <p className={`text-xs ${isDark ? "text-slate-400" : "text-muted-foreground"}`}>
                de {limit} leads mensais
              </p>
            </CardContent>
          </Card>

          <Card className={isDark ? "bg-slate-800 border-slate-700" : ""}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className={`text-sm font-medium ${isDark ? "text-slate-200" : ""}`}>Desbloqueados</CardTitle>
              <Unlock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${isDark ? "text-white" : ""}`}>{monthlyCount}</div>
              <p className={`text-xs ${isDark ? "text-slate-400" : "text-muted-foreground"}`}>neste mês</p>
            </CardContent>
          </Card>

          <Card className={isDark ? "bg-slate-800 border-slate-700" : ""}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className={`text-sm font-medium ${isDark ? "text-slate-200" : ""}`}>Plano Atual</CardTitle>
              <Crown className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${isDark ? "text-white" : ""}`}>{user && PLAN_NAMES[user.plano]}</div>
              <p className={`text-xs ${isDark ? "text-slate-400" : "text-muted-foreground"}`}>
                {user?.plano === "free" ? "Gratuito" : "Assinatura ativa"}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="available" className="space-y-6">
          <TabsList className={`grid w-full grid-cols-3 ${isDark ? "bg-slate-800" : ""}`}>
            <TabsTrigger value="available">Leads Disponíveis</TabsTrigger>
            <TabsTrigger value="unlocked">Leads Desbloqueados</TabsTrigger>
            <TabsTrigger value="profile">Perfil</TabsTrigger>
          </TabsList>

          {/* Aba Leads Disponíveis */}
          <TabsContent value="available">
            <div className="space-y-6">
              {/* Filtros Premium */}
              {canFilter && (
                <Card className={isDark ? "bg-slate-800 border-slate-700" : ""}>
                  <CardHeader>
                    <CardTitle className={`flex items-center gap-2 ${isDark ? "text-white" : ""}`}>
                      <Search className="w-5 h-5" />
                      Pesquisa Avançada
                      <Badge className="bg-gradient-to-r from-yellow-500 to-yellow-600 text-white">Premium</Badge>
                    </CardTitle>
                    <CardDescription className={isDark ? "text-slate-300" : ""}>
                      Filtre leads por localização e nicho
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      <div>
                        <Label htmlFor="cidade" className={isDark ? "text-slate-200" : ""}>
                          Cidade
                        </Label>
                        <Input
                          id="cidade"
                          value={filters.cidade}
                          onChange={(e) => setFilters({ ...filters, cidade: e.target.value })}
                          placeholder="Ex: São Paulo"
                          className={isDark ? "bg-slate-700 border-slate-600 text-white" : ""}
                        />
                      </div>
                      <div>
                        <Label htmlFor="estado" className={isDark ? "text-slate-200" : ""}>
                          Estado
                        </Label>
                        <Input
                          id="estado"
                          value={filters.estado}
                          onChange={(e) => setFilters({ ...filters, estado: e.target.value })}
                          placeholder="Ex: SP"
                          className={isDark ? "bg-slate-700 border-slate-600 text-white" : ""}
                        />
                      </div>
                      <div>
                        <Label htmlFor="nicho" className={isDark ? "text-slate-200" : ""}>
                          Nicho
                        </Label>
                        <Input
                          id="nicho"
                          value={filters.nicho}
                          onChange={(e) => setFilters({ ...filters, nicho: e.target.value })}
                          placeholder="Ex: E-commerce"
                          className={isDark ? "bg-slate-700 border-slate-600 text-white" : ""}
                        />
                      </div>
                      <div className="flex items-end gap-2">
                        <Button onClick={applyFilters} className="flex-1">
                          <Search className="w-4 h-4 mr-2" />
                          Filtrar
                        </Button>
                        <Button variant="outline" onClick={clearFilters}>
                          Limpar
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              <Card className={isDark ? "bg-slate-800 border-slate-700" : ""}>
                <CardHeader>
                  <CardTitle className={isDark ? "text-white" : ""}>Leads Disponíveis</CardTitle>
                  <CardDescription className={isDark ? "text-slate-300" : ""}>
                    Clique em "Desbloquear" para ver os dados completos do lead
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4">
                    {leads.length === 0 ? (
                      <div className={`text-center py-8 ${isDark ? "text-slate-400" : "text-gray-500"}`}>
                        Nenhum lead disponível no momento.
                      </div>
                    ) : (
                      leads.map((lead) => (
                        <motion.div
                          key={lead.id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          className={`p-4 border rounded-lg transition-colors ${
                            lead.desbloqueado
                              ? isDark
                                ? "bg-green-900/20 border-green-700"
                                : "bg-green-50 border-green-200"
                              : isDark
                                ? "bg-slate-700/50 border-slate-600"
                                : "bg-white border-gray-200"
                          }`}
                        >
                          <div className="flex justify-between items-start">
                            <div className="space-y-2">
                              <div className="flex items-center gap-2">
                                <Phone className="w-4 h-4 text-gray-500" />
                                <span className={`${lead.desbloqueado ? "" : "blur-sm"} ${isDark ? "text-white" : ""}`}>
                                  {lead.telefone}
                                </span>
                                {lead.desbloqueado && (
                                  <Badge variant="outline" className="text-green-600">
                                    Desbloqueado
                                  </Badge>
                                )}
                              </div>
                              <div
                                className={`flex items-center gap-4 text-sm ${isDark ? "text-slate-300" : "text-gray-600"}`}
                              >
                                <div className="flex items-center gap-1">
                                  <Target className="w-4 h-4" />
                                  <span>{lead.nicho}</span>
                                </div>
                                <div className="flex items-center gap-1">
                                  <MapPin className="w-4 h-4" />
                                  <span>
                                    {lead.cidade}, {lead.estado}
                                  </span>
                                </div>
                                {lead.whatsapp_ativo && (
                                  <div className="flex items-center gap-1">
                                    <CheckCircle className="w-4 h-4 text-green-500" />
                                    <span>WhatsApp Ativo</span>
                                  </div>
                                )}
                              </div>
                            </div>
                            <div className="flex gap-2">
                              {lead.desbloqueado && (
                                <Button
                                  onClick={() => openWhatsApp(lead.telefone)}
                                  className="bg-green-600 hover:bg-green-700 text-white"
                                  size="sm"
                                >
                                  <MessageCircle className="w-4 h-4 mr-2" />
                                  Enviar mensagem
                                </Button>
                              )}
                              {!lead.desbloqueado && (
                                <Button
                                  onClick={() => unlockLead(lead.id)}
                                  disabled={unlockingId === lead.id || remainingLeads <= 0}
                                  size="sm"
                                >
                                  {unlockingId === lead.id ? "Desbloqueando..." : "Desbloquear"}
                                </Button>
                              )}
                            </div>
                          </div>
                        </motion.div>
                      ))
                    )}
                  </div>

                  {remainingLeads <= 0 && (
                    <div
                      className={`mt-6 p-4 border rounded-lg ${
                        isDark ? "bg-yellow-900/20 border-yellow-700" : "bg-yellow-50 border-yellow-200"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <AlertTriangle className="w-5 h-5 text-yellow-600" />
                        <p className={`font-medium ${isDark ? "text-yellow-400" : "text-yellow-800"}`}>
                          Limite mensal atingido! Faça upgrade do seu plano para desbloquear mais leads.
                        </p>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Aba Leads Desbloqueados */}
          <TabsContent value="unlocked">
            <Card className={isDark ? "bg-slate-800 border-slate-700" : ""}>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle className={isDark ? "text-white" : ""}>Leads Desbloqueados</CardTitle>
                    <CardDescription className={isDark ? "text-slate-300" : ""}>
                      Todos os leads que você já desbloqueou
                    </CardDescription>
                  </div>
                  {unlockedLeads.length > 0 && (
                    <Button onClick={exportToCSV} variant="outline">
                      <Download className="w-4 h-4 mr-2" />
                      Exportar CSV
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                {unlockedLeads.length === 0 ? (
                  <p className={`text-center py-8 ${isDark ? "text-slate-400" : "text-gray-500"}`}>
                    Você ainda não desbloqueou nenhum lead
                  </p>
                ) : (
                  <div className="space-y-4">
                    {unlockedLeads.map((lead) => (
                      <div
                        key={lead.id}
                        className={`p-4 border rounded-lg ${
                          isDark ? "bg-slate-700/50 border-slate-600" : "bg-white border-gray-200"
                        }`}
                      >
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                          <div>
                            <label className={`text-sm font-medium ${isDark ? "text-slate-400" : "text-gray-500"}`}>
                              Telefone
                            </label>
                            <p className={`font-medium ${isDark ? "text-white" : ""}`}>{lead.telefone}</p>
                          </div>
                          <div>
                            <label className={`text-sm font-medium ${isDark ? "text-slate-400" : "text-gray-500"}`}>
                              Cidade
                            </label>
                            <p className={isDark ? "text-slate-200" : ""}>
                              {lead.cidade}, {lead.estado}
                            </p>
                          </div>
                          <div>
                            <label className={`text-sm font-medium ${isDark ? "text-slate-400" : "text-gray-500"}`}>
                              Nicho
                            </label>
                            <p className={isDark ? "text-slate-200" : ""}>{lead.nicho}</p>
                          </div>
                          <div className="flex items-center">
                            <Button
                              onClick={() => openWhatsApp(lead.telefone)}
                              className="bg-green-600 hover:bg-green-700 text-white w-full"
                              size="sm"
                            >
                              <MessageCircle className="w-4 h-4 mr-2" />
                              Enviar mensagem
                            </Button>
                          </div>
                        </div>
                        <div className="mt-2 flex items-center gap-2">
                          {lead.whatsapp_ativo && (
                            <Badge variant="outline" className="text-green-600">
                              WhatsApp Ativo
                            </Badge>
                          )}
                          <span className={`text-xs ${isDark ? "text-slate-400" : "text-gray-500"}`}>
                            Desbloqueado em {new Date(lead.unlocked_at!).toLocaleDateString("pt-BR")}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Aba Perfil */}
          <TabsContent value="profile">
            <div className="grid gap-6">
              <Card className={isDark ? "bg-slate-800 border-slate-700" : ""}>
                <CardHeader>
                  <CardTitle className={isDark ? "text-white" : ""}>Informações da Conta</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <label className={`text-sm font-medium ${isDark ? "text-slate-400" : "text-gray-500"}`}>Nome</label>
                    <p className={`font-medium ${isDark ? "text-white" : ""}`}>{user?.nome}</p>
                  </div>
                  <div>
                    <label className={`text-sm font-medium ${isDark ? "text-slate-400" : "text-gray-500"}`}>
                      Email
                    </label>
                    <p className={`font-medium ${isDark ? "text-white" : ""}`}>{user?.email}</p>
                  </div>
                  <div>
                    <label className={`text-sm font-medium ${isDark ? "text-slate-400" : "text-gray-500"}`}>
                      Plano Atual
                    </label>
                    <p className={`font-medium ${isDark ? "text-white" : ""}`}>{user && PLAN_NAMES[user.plano]}</p>
                  </div>
                  <div>
                    <label className={`text-sm font-medium ${isDark ? "text-slate-400" : "text-gray-500"}`}>
                      Leads Desbloqueados (Este Mês)
                    </label>
                    <p className={`font-medium ${isDark ? "text-white" : ""}`}>
                      {monthlyCount} de {limit}
                    </p>
                  </div>
                </CardContent>
              </Card>

              {user?.plano === "free" && (
                <Card className={isDark ? "bg-slate-800 border-slate-700" : ""}>
                  <CardHeader>
                    <CardTitle className={isDark ? "text-white" : ""}>Upgrade de Plano</CardTitle>
                    <CardDescription className={isDark ? "text-slate-300" : ""}>
                      Desbloqueie mais leads com nossos planos pagos
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid md:grid-cols-2 gap-4">
                      <div className={`p-4 border rounded-lg ${isDark ? "border-slate-600" : ""}`}>
                        <h3 className={`font-semibold text-lg ${isDark ? "text-white" : ""}`}>Pro</h3>
                        <p className="text-2xl font-bold text-blue-600">R$ 59/mês</p>
                        <p className={`text-sm mb-4 ${isDark ? "text-slate-300" : "text-gray-600"}`}>
                          200 leads por mês
                        </p>
                        <Button onClick={() => handleUpgrade("pro")} className="w-full">
                          <CreditCard className="w-4 h-4 mr-2" />
                          Assinar Pro
                        </Button>
                      </div>
                      <div
                        className={`p-4 border-2 border-blue-500 rounded-lg relative ${isDark ? "bg-slate-700/50" : ""}`}
                      >
                        <Badge className="absolute -top-2 left-4 bg-blue-500">Mais Popular</Badge>
                        <h3 className={`font-semibold text-lg ${isDark ? "text-white" : ""}`}>Premium</h3>
                        <p className="text-2xl font-bold text-blue-600">R$ 99/mês</p>
                        <p className={`text-sm mb-4 ${isDark ? "text-slate-300" : "text-gray-600"}`}>
                          1.000+ leads por mês + Pesquisa Avançada
                        </p>
                        <Button onClick={() => handleUpgrade("premium")} className="w-full">
                          <CreditCard className="w-4 h-4 mr-2" />
                          Assinar Premium
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
