"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import {
  Users,
  Database,
  Plus,
  Trash2,
  LogOut,
  Shield,
  Moon,
  Sun,
  Crown,
  TrendingUp,
  Activity,
  UserCheck,
  Download,
  Upload,
} from "lucide-react"
import { useRouter } from "next/navigation"

interface User {
  id: number
  nome: string
  email: string
  plano: string
  created_at: string
  leads_count: number
  stripe_customer_id?: string
  stripe_subscription_id?: string
}

interface Lead {
  id: number
  nome?: string
  telefone: string
  cidade: string
  estado: string
  nicho: string
  whatsapp_ativo: boolean
  created_at: string
}

interface Stats {
  totalUsers: number
  totalLeads: number
  totalUnlockedThisMonth: number
  totalRevenue: number
  activeSubscriptions: number
  conversionRate: number
}

export default function AdminDashboardPage() {
  const [isDark, setIsDark] = useState(false)
  const [users, setUsers] = useState<User[]>([])
  const [leads, setLeads] = useState<Lead[]>([])
  const [filteredUsers, setFilteredUsers] = useState<User[]>([])
  const [filteredLeads, setFilteredLeads] = useState<Lead[]>([])
  const [stats, setStats] = useState<Stats>({
    totalUsers: 0,
    totalLeads: 0,
    totalUnlockedThisMonth: 0,
    totalRevenue: 0,
    activeSubscriptions: 0,
    conversionRate: 0,
  })
  const [loading, setLoading] = useState(true)
  const [alert, setAlert] = useState<{ type: "success" | "error"; message: string } | null>(null)

  // Estados para formulários
  const [bulkPhones, setBulkPhones] = useState("")
  const [bulkNicho, setBulkNicho] = useState("")
  const [userSearch, setUserSearch] = useState("")
  const [leadSearch, setLeadSearch] = useState("")
  const [planFilter, setPlanFilter] = useState("all")

  const router = useRouter()

  useEffect(() => {
    fetchData()
  }, [])

  useEffect(() => {
    // Filtrar usuários
    let filtered = users
    if (userSearch) {
      filtered = filtered.filter(
        (user) =>
          user.nome.toLowerCase().includes(userSearch.toLowerCase()) ||
          user.email.toLowerCase().includes(userSearch.toLowerCase()),
      )
    }
    if (planFilter !== "all") {
      filtered = filtered.filter((user) => user.plano === planFilter)
    }
    setFilteredUsers(filtered)
  }, [users, userSearch, planFilter])

  useEffect(() => {
    // Filtrar leads
    let filtered = leads
    if (leadSearch) {
      filtered = filtered.filter(
        (lead) =>
          lead.telefone.includes(leadSearch) ||
          lead.cidade.toLowerCase().includes(leadSearch.toLowerCase()) ||
          lead.nicho.toLowerCase().includes(leadSearch.toLowerCase()),
      )
    }
    setFilteredLeads(filtered)
  }, [leads, leadSearch])

  const fetchData = async () => {
    try {
      await Promise.all([fetchUsers(), fetchLeads(), fetchStats()])
    } catch (error) {
      console.error("Erro ao carregar dados:", error)
    } finally {
      setLoading(false)
    }
  }

  const fetchUsers = async () => {
    try {
      const response = await fetch("/api/admin/users")
      if (response.ok) {
        const data = await response.json()
        setUsers(data.users)
      }
    } catch (error) {
      console.error("Erro ao buscar usuários:", error)
    }
  }

  const fetchLeads = async () => {
    try {
      const response = await fetch("/api/admin/leads")
      if (response.ok) {
        const data = await response.json()
        setLeads(data.leads)
      }
    } catch (error) {
      console.error("Erro ao buscar leads:", error)
    }
  }

  const fetchStats = async () => {
    try {
      const response = await fetch("/api/admin/stats")
      if (response.ok) {
        const data = await response.json()
        setStats(data)
      }
    } catch (error) {
      console.error("Erro ao buscar estatísticas:", error)
    }
  }

  const updateUserPlan = async (userId: number, newPlan: string) => {
    try {
      const response = await fetch("/api/admin/users/update-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, plan: newPlan }),
      })

      if (response.ok) {
        setAlert({ type: "success", message: "Plano atualizado com sucesso!" })
        fetchUsers()
        fetchStats()
      } else {
        const data = await response.json()
        setAlert({ type: "error", message: data.error })
      }
    } catch (error) {
      setAlert({ type: "error", message: "Erro ao atualizar plano" })
    }
  }

  const deleteUser = async (userId: number) => {
    if (!confirm("Tem certeza que deseja excluir este usuário? Esta ação não pode ser desfeita.")) return

    try {
      const response = await fetch("/api/admin/users/delete", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId }),
      })

      if (response.ok) {
        setAlert({ type: "success", message: "Usuário excluído com sucesso!" })
        fetchUsers()
        fetchStats()
      } else {
        const data = await response.json()
        setAlert({ type: "error", message: data.error })
      }
    } catch (error) {
      setAlert({ type: "error", message: "Erro ao excluir usuário" })
    }
  }

  const addBulkLeads = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!bulkPhones.trim() || !bulkNicho.trim()) {
      setAlert({ type: "error", message: "Preencha todos os campos" })
      return
    }

    try {
      const response = await fetch("/api/admin/leads/bulk-add", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phones: bulkPhones,
          nicho: bulkNicho,
        }),
      })

      if (response.ok) {
        const data = await response.json()
        setAlert({ type: "success", message: `${data.count} leads adicionados com sucesso!` })
        setBulkPhones("")
        setBulkNicho("")
        fetchLeads()
        fetchStats()
      } else {
        const data = await response.json()
        setAlert({ type: "error", message: data.error })
      }
    } catch (error) {
      setAlert({ type: "error", message: "Erro ao adicionar leads" })
    }
  }

  const deleteLead = async (leadId: number) => {
    if (!confirm("Tem certeza que deseja excluir este lead?")) return

    try {
      const response = await fetch("/api/admin/leads/delete", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ leadId }),
      })

      if (response.ok) {
        setAlert({ type: "success", message: "Lead excluído com sucesso!" })
        fetchLeads()
        fetchStats()
      } else {
        const data = await response.json()
        setAlert({ type: "error", message: data.error })
      }
    } catch (error) {
      setAlert({ type: "error", message: "Erro ao excluir lead" })
    }
  }

  const exportUsers = () => {
    const csvContent = [
      ["Nome", "Email", "Plano", "Leads Desbloqueados", "Data de Cadastro"],
      ...filteredUsers.map((user) => [
        user.nome,
        user.email,
        user.plano,
        user.leads_count.toString(),
        new Date(user.created_at).toLocaleDateString("pt-BR"),
      ]),
    ]
      .map((row) => row.join(","))
      .join("\n")

    const blob = new Blob([csvContent], { type: "text/csv" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "usuarios-infinity-leads.csv"
    a.click()
  }

  const exportLeads = () => {
    const csvContent = [
      ["Telefone", "Cidade", "Estado", "Nicho", "WhatsApp Ativo", "Data de Cadastro"],
      ...filteredLeads.map((lead) => [
        lead.telefone,
        lead.cidade,
        lead.estado,
        lead.nicho,
        lead.whatsapp_ativo ? "Sim" : "Não",
        new Date(lead.created_at).toLocaleDateString("pt-BR"),
      ]),
    ]
      .map((row) => row.join(","))
      .join("\n")

    const blob = new Blob([csvContent], { type: "text/csv" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "leads-infinity-leads.csv"
    a.click()
  }

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" })
    router.push("/admin/login")
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-red-600"></div>
      </div>
    )
  }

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
              <Shield className="w-8 h-8 text-red-600 mr-3" />
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-red-900 to-red-600 bg-clip-text text-transparent">
                  Dashboard Administrativo
                </h1>
                <p className={`text-sm ${isDark ? "text-slate-400" : "text-gray-500"}`}>
                  Controle total da plataforma Infinity Leads
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              {/* Toggle Dark/Light */}
              <div className="flex items-center gap-2">
                <Sun className={`w-4 h-4 ${isDark ? "text-slate-400" : "text-yellow-500"}`} />
                <Switch checked={isDark} onCheckedChange={setIsDark} />
                <Moon className={`w-4 h-4 ${isDark ? "text-blue-400" : "text-slate-400"}`} />
              </div>
              <Badge variant="outline" className="text-red-600 border-red-600">
                Administrador
              </Badge>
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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className={isDark ? "bg-slate-800 border-slate-700" : ""}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className={`text-sm font-medium ${isDark ? "text-slate-200" : ""}`}>
                Total de Usuários
              </CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${isDark ? "text-white" : ""}`}>{stats.totalUsers}</div>
              <p className={`text-xs ${isDark ? "text-slate-400" : "text-muted-foreground"}`}>
                +12% desde o mês passado
              </p>
            </CardContent>
          </Card>

          <Card className={isDark ? "bg-slate-800 border-slate-700" : ""}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className={`text-sm font-medium ${isDark ? "text-slate-200" : ""}`}>Total de Leads</CardTitle>
              <Database className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${isDark ? "text-white" : ""}`}>{stats.totalLeads}</div>
              <p className={`text-xs ${isDark ? "text-slate-400" : "text-muted-foreground"}`}>Base de dados ativa</p>
            </CardContent>
          </Card>

          <Card className={isDark ? "bg-slate-800 border-slate-700" : ""}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className={`text-sm font-medium ${isDark ? "text-slate-200" : ""}`}>
                Leads Desbloqueados
              </CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${isDark ? "text-white" : ""}`}>{stats.totalUnlockedThisMonth}</div>
              <p className={`text-xs ${isDark ? "text-slate-400" : "text-muted-foreground"}`}>Este mês</p>
            </CardContent>
          </Card>

          <Card className={isDark ? "bg-slate-800 border-slate-700" : ""}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className={`text-sm font-medium ${isDark ? "text-slate-200" : ""}`}>
                Assinaturas Ativas
              </CardTitle>
              <Crown className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${isDark ? "text-white" : ""}`}>
                {users.filter((u) => u.plano !== "free").length}
              </div>
              <p className={`text-xs ${isDark ? "text-slate-400" : "text-muted-foreground"}`}>Pro + Premium</p>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className={`grid w-full grid-cols-4 ${isDark ? "bg-slate-800" : ""}`}>
            <TabsTrigger value="overview">Visão Geral</TabsTrigger>
            <TabsTrigger value="users">Gestão de Usuários</TabsTrigger>
            <TabsTrigger value="leads">Gestão de Leads</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>

          {/* Aba Visão Geral */}
          <TabsContent value="overview">
            <div className="grid gap-6">
              <div className="grid md:grid-cols-2 gap-6">
                <Card className={isDark ? "bg-slate-800 border-slate-700" : ""}>
                  <CardHeader>
                    <CardTitle className={isDark ? "text-white" : ""}>Usuários por Plano</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {["free", "pro", "premium"].map((plan) => {
                        const count = users.filter((u) => u.plano === plan).length
                        const percentage = users.length > 0 ? (count / users.length) * 100 : 0
                        return (
                          <div key={plan} className="space-y-2">
                            <div className="flex justify-between">
                              <span className={`capitalize ${isDark ? "text-slate-300" : ""}`}>
                                {plan === "free" ? "Gratuito" : plan === "pro" ? "Pro" : "Premium"}
                              </span>
                              <span className={`font-medium ${isDark ? "text-white" : ""}`}>{count}</span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2">
                              <div
                                className={`h-2 rounded-full ${
                                  plan === "free" ? "bg-gray-500" : plan === "pro" ? "bg-blue-500" : "bg-yellow-500"
                                }`}
                                style={{ width: `${percentage}%` }}
                              ></div>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </CardContent>
                </Card>

                <Card className={isDark ? "bg-slate-800 border-slate-700" : ""}>
                  <CardHeader>
                    <CardTitle className={isDark ? "text-white" : ""}>Atividade Recente</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className={`flex items-center space-x-4 ${isDark ? "text-slate-300" : ""}`}>
                        <UserCheck className="w-4 h-4 text-green-500" />
                        <div className="flex-1">
                          <p className="text-sm font-medium">Novos usuários hoje</p>
                          <p className="text-xs text-muted-foreground">3 cadastros</p>
                        </div>
                      </div>
                      <div className={`flex items-center space-x-4 ${isDark ? "text-slate-300" : ""}`}>
                        <TrendingUp className="w-4 h-4 text-blue-500" />
                        <div className="flex-1">
                          <p className="text-sm font-medium">Upgrades de plano</p>
                          <p className="text-xs text-muted-foreground">2 para Pro, 1 para Premium</p>
                        </div>
                      </div>
                      <div className={`flex items-center space-x-4 ${isDark ? "text-slate-300" : ""}`}>
                        <Database className="w-4 h-4 text-purple-500" />
                        <div className="flex-1">
                          <p className="text-sm font-medium">Leads adicionados</p>
                          <p className="text-xs text-muted-foreground">150 novos leads</p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          {/* Aba Usuários */}
          <TabsContent value="users">
            <Card className={isDark ? "bg-slate-800 border-slate-700" : ""}>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle className={isDark ? "text-white" : ""}>Gestão de Usuários</CardTitle>
                    <CardDescription className={isDark ? "text-slate-300" : ""}>
                      Gerencie usuários e seus planos
                    </CardDescription>
                  </div>
                  <Button onClick={exportUsers} variant="outline">
                    <Download className="w-4 h-4 mr-2" />
                    Exportar CSV
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {/* Filtros */}
                <div className="flex gap-4 mb-6">
                  <div className="flex-1">
                    <Input
                      placeholder="Buscar por nome ou email..."
                      value={userSearch}
                      onChange={(e) => setUserSearch(e.target.value)}
                      className={isDark ? "bg-slate-700 border-slate-600 text-white" : ""}
                    />
                  </div>
                  <select
                    value={planFilter}
                    onChange={(e) => setPlanFilter(e.target.value)}
                    className={`px-3 py-2 border rounded-md ${
                      isDark ? "bg-slate-700 border-slate-600 text-white" : ""
                    }`}
                  >
                    <option value="all">Todos os planos</option>
                    <option value="free">Gratuito</option>
                    <option value="pro">Pro</option>
                    <option value="premium">Premium</option>
                  </select>
                </div>

                <div className="space-y-4">
                  {filteredUsers.map((user) => (
                    <div
                      key={user.id}
                      className={`flex items-center justify-between p-4 border rounded-lg ${
                        isDark ? "border-slate-600 bg-slate-700/50" : ""
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className={`font-medium ${isDark ? "text-white" : ""}`}>{user.nome}</span>
                          <Badge
                            variant={user.plano === "free" ? "secondary" : "default"}
                            className={user.plano === "premium" ? "bg-yellow-500" : ""}
                          >
                            {user.plano === "free" ? "Gratuito" : user.plano === "pro" ? "Pro" : "Premium"}
                          </Badge>
                          {user.stripe_subscription_id && (
                            <Badge variant="outline" className="text-green-600">
                              Ativo
                            </Badge>
                          )}
                        </div>
                        <p className={`text-sm ${isDark ? "text-slate-300" : "text-gray-600"}`}>{user.email}</p>
                        <p className={`text-xs ${isDark ? "text-slate-400" : "text-gray-500"}`}>
                          Cadastrado em {new Date(user.created_at).toLocaleDateString("pt-BR")} • {user.leads_count}{" "}
                          leads desbloqueados
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <select
                          value={user.plano}
                          onChange={(e) => updateUserPlan(user.id, e.target.value)}
                          className={`px-3 py-1 border rounded text-sm ${
                            isDark ? "bg-slate-600 border-slate-500 text-white" : ""
                          }`}
                        >
                          <option value="free">Gratuito</option>
                          <option value="pro">Pro</option>
                          <option value="premium">Premium</option>
                        </select>
                        <Button variant="destructive" size="sm" onClick={() => deleteUser(user.id)}>
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Aba Leads */}
          <TabsContent value="leads">
            <div className="space-y-6">
              {/* Formulário para adicionar leads em massa */}
              <Card className={isDark ? "bg-slate-800 border-slate-700" : ""}>
                <CardHeader>
                  <CardTitle className={`flex items-center gap-2 ${isDark ? "text-white" : ""}`}>
                    <Upload className="w-5 h-5" />
                    Adicionar Leads em Massa
                  </CardTitle>
                  <CardDescription className={isDark ? "text-slate-300" : ""}>
                    Cole os números separados por vírgula. A localização será inferida automaticamente pelo DDD.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={addBulkLeads} className="space-y-4">
                    <div>
                      <Label htmlFor="nicho" className={isDark ? "text-slate-200" : ""}>
                        Nicho
                      </Label>
                      <Input
                        id="nicho"
                        value={bulkNicho}
                        onChange={(e) => setBulkNicho(e.target.value)}
                        placeholder="Ex: E-commerce, Consultoria, Saúde..."
                        required
                        className={isDark ? "bg-slate-700 border-slate-600 text-white" : ""}
                      />
                    </div>
                    <div>
                      <Label htmlFor="phones" className={isDark ? "text-slate-200" : ""}>
                        Números de Telefone
                      </Label>
                      <Textarea
                        id="phones"
                        value={bulkPhones}
                        onChange={(e) => setBulkPhones(e.target.value)}
                        placeholder="+5511964646464,+551199998888,+552199999999"
                        rows={4}
                        required
                        className={isDark ? "bg-slate-700 border-slate-600 text-white" : ""}
                      />
                      <p className={`text-xs mt-1 ${isDark ? "text-slate-400" : "text-gray-500"}`}>
                        Formato: +5511964646464,+551199998888 (separados por vírgula)
                      </p>
                    </div>
                    <Button type="submit" className="bg-red-600 hover:bg-red-700">
                      <Plus className="w-4 h-4 mr-2" />
                      Adicionar Leads
                    </Button>
                  </form>
                </CardContent>
              </Card>

              {/* Lista de leads */}
              <Card className={isDark ? "bg-slate-800 border-slate-700" : ""}>
                <CardHeader>
                  <div className="flex justify-between items-center">
                    <div>
                      <CardTitle className={isDark ? "text-white" : ""}>Leads Cadastrados</CardTitle>
                      <CardDescription className={isDark ? "text-slate-300" : ""}>
                        Total: {filteredLeads.length} leads
                      </CardDescription>
                    </div>
                    <Button onClick={exportLeads} variant="outline">
                      <Download className="w-4 h-4 mr-2" />
                      Exportar CSV
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  {/* Busca */}
                  <div className="mb-6">
                    <Input
                      placeholder="Buscar por telefone, cidade ou nicho..."
                      value={leadSearch}
                      onChange={(e) => setLeadSearch(e.target.value)}
                      className={isDark ? "bg-slate-700 border-slate-600 text-white" : ""}
                    />
                  </div>

                  <div className="space-y-4">
                    {filteredLeads.map((lead) => (
                      <div
                        key={lead.id}
                        className={`flex items-center justify-between p-4 border rounded-lg ${
                          isDark ? "border-slate-600 bg-slate-700/50" : ""
                        }`}
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className={`font-medium ${isDark ? "text-white" : ""}`}>{lead.telefone}</span>
                            {lead.whatsapp_ativo && (
                              <Badge variant="outline" className="text-green-600">
                                WhatsApp
                              </Badge>
                            )}
                          </div>
                          <p className={`text-sm ${isDark ? "text-slate-300" : "text-gray-600"}`}>
                            {lead.cidade}, {lead.estado}
                          </p>
                          <p className={`text-xs ${isDark ? "text-slate-400" : "text-gray-500"}`}>
                            {lead.nicho} • Adicionado em {new Date(lead.created_at).toLocaleDateString("pt-BR")}
                          </p>
                        </div>
                        <Button variant="destructive" size="sm" onClick={() => deleteLead(lead.id)}>
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Aba Analytics */}
          <TabsContent value="analytics">
            <div className="grid gap-6">
              <Card className={isDark ? "bg-slate-800 border-slate-700" : ""}>
                <CardHeader>
                  <CardTitle className={isDark ? "text-white" : ""}>Métricas Detalhadas</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="text-center">
                      <div className={`text-3xl font-bold text-blue-600 ${isDark ? "text-blue-400" : ""}`}>
                        {((users.filter((u) => u.plano !== "free").length / users.length) * 100 || 0).toFixed(1)}%
                      </div>
                      <p className={`text-sm ${isDark ? "text-slate-400" : "text-gray-500"}`}>Taxa de Conversão</p>
                    </div>
                    <div className="text-center">
                      <div className={`text-3xl font-bold text-green-600 ${isDark ? "text-green-400" : ""}`}>
                        {((stats.totalUnlockedThisMonth / stats.totalLeads) * 100 || 0).toFixed(1)}%
                      </div>
                      <p className={`text-sm ${isDark ? "text-slate-400" : "text-gray-500"}`}>Leads Utilizados</p>
                    </div>
                    <div className="text-center">
                      <div className={`text-3xl font-bold text-purple-600 ${isDark ? "text-purple-400" : ""}`}>
                        {(stats.totalUnlockedThisMonth / users.length || 0).toFixed(1)}
                      </div>
                      <p className={`text-sm ${isDark ? "text-slate-400" : "text-gray-500"}`}>Leads por Usuário</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <div className="grid md:grid-cols-2 gap-6">
                <Card className={isDark ? "bg-slate-800 border-slate-700" : ""}>
                  <CardHeader>
                    <CardTitle className={isDark ? "text-white" : ""}>Top Nichos</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {Array.from(new Set(leads.map((l) => l.nicho)))
                        .map((nicho) => ({
                          nicho,
                          count: leads.filter((l) => l.nicho === nicho).length,
                        }))
                        .sort((a, b) => b.count - a.count)
                        .slice(0, 5)
                        .map((item, index) => (
                          <div key={item.nicho} className="flex justify-between items-center">
                            <span className={`${isDark ? "text-slate-300" : ""}`}>
                              {index + 1}. {item.nicho}
                            </span>
                            <Badge variant="secondary">{item.count}</Badge>
                          </div>
                        ))}
                    </div>
                  </CardContent>
                </Card>

                <Card className={isDark ? "bg-slate-800 border-slate-700" : ""}>
                  <CardHeader>
                    <CardTitle className={isDark ? "text-white" : ""}>Distribuição por Estado</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {Array.from(new Set(leads.map((l) => l.estado)))
                        .map((estado) => ({
                          estado,
                          count: leads.filter((l) => l.estado === estado).length,
                        }))
                        .sort((a, b) => b.count - a.count)
                        .slice(0, 5)
                        .map((item, index) => (
                          <div key={item.estado} className="flex justify-between items-center">
                            <span className={`${isDark ? "text-slate-300" : ""}`}>
                              {index + 1}. {item.estado}
                            </span>
                            <Badge variant="secondary">{item.count}</Badge>
                          </div>
                        ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
