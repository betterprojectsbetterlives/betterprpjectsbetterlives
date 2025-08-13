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
import { Users, Database, BarChart3, Plus, Trash2, LogOut, Shield, Moon, Sun } from "lucide-react"
import { useRouter } from "next/navigation"

interface User {
  id: number
  nome: string
  email: string
  plano: string
  created_at: string
  leads_count: number
}

interface Lead {
  id: number
  nome: string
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
}

export default function AdminPage() {
  const [isDark, setIsDark] = useState(false)
  const [users, setUsers] = useState<User[]>([])
  const [leads, setLeads] = useState<Lead[]>([])
  const [stats, setStats] = useState<Stats>({ totalUsers: 0, totalLeads: 0, totalUnlockedThisMonth: 0 })
  const [loading, setLoading] = useState(true)
  const [alert, setAlert] = useState<{ type: "success" | "error"; message: string } | null>(null)

  // Estados para formulários
  const [bulkPhones, setBulkPhones] = useState("")
  const [bulkNicho, setBulkNicho] = useState("")

  const router = useRouter()

  useEffect(() => {
    fetchData()
  }, [])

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
      } else {
        const data = await response.json()
        setAlert({ type: "error", message: data.error })
      }
    } catch (error) {
      setAlert({ type: "error", message: "Erro ao atualizar plano" })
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

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" })
    router.push("/auth/login")
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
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
              <Shield className="w-8 h-8 text-blue-600 mr-3" />
              <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-900 to-blue-600 bg-clip-text text-transparent">
                Painel Administrativo
              </h1>
            </div>
            <div className="flex items-center gap-4">
              {/* Toggle Dark/Light */}
              <div className="flex items-center gap-2">
                <Sun className={`w-4 h-4 ${isDark ? "text-slate-400" : "text-yellow-500"}`} />
                <Switch checked={isDark} onCheckedChange={setIsDark} />
                <Moon className={`w-4 h-4 ${isDark ? "text-blue-400" : "text-slate-400"}`} />
              </div>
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
              <CardTitle className={`text-sm font-medium ${isDark ? "text-slate-200" : ""}`}>
                Total de Usuários
              </CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${isDark ? "text-white" : ""}`}>{stats.totalUsers}</div>
            </CardContent>
          </Card>

          <Card className={isDark ? "bg-slate-800 border-slate-700" : ""}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className={`text-sm font-medium ${isDark ? "text-slate-200" : ""}`}>Total de Leads</CardTitle>
              <Database className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${isDark ? "text-white" : ""}`}>{stats.totalLeads}</div>
            </CardContent>
          </Card>

          <Card className={isDark ? "bg-slate-800 border-slate-700" : ""}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className={`text-sm font-medium ${isDark ? "text-slate-200" : ""}`}>
                Leads Desbloqueados (Mês)
              </CardTitle>
              <BarChart3 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${isDark ? "text-white" : ""}`}>{stats.totalUnlockedThisMonth}</div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="users" className="space-y-6">
          <TabsList className={`grid w-full grid-cols-3 ${isDark ? "bg-slate-800" : ""}`}>
            <TabsTrigger value="users">Gestão de Usuários</TabsTrigger>
            <TabsTrigger value="leads">Gestão de Leads</TabsTrigger>
            <TabsTrigger value="stats">Estatísticas</TabsTrigger>
          </TabsList>

          {/* Aba Usuários */}
          <TabsContent value="users">
            <Card className={isDark ? "bg-slate-800 border-slate-700" : ""}>
              <CardHeader>
                <CardTitle className={isDark ? "text-white" : ""}>Usuários Cadastrados</CardTitle>
                <CardDescription className={isDark ? "text-slate-300" : ""}>
                  Gerencie usuários e seus planos
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {users.map((user) => (
                    <div
                      key={user.id}
                      className={`flex items-center justify-between p-4 border rounded-lg ${
                        isDark ? "border-slate-600 bg-slate-700/50" : ""
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className={`font-medium ${isDark ? "text-white" : ""}`}>{user.nome}</span>
                          <Badge variant={user.plano === "free" ? "secondary" : "default"}>{user.plano}</Badge>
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
                          <option value="free">Free</option>
                          <option value="pro">Pro</option>
                          <option value="premium">Premium</option>
                        </select>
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
                  <CardTitle className={isDark ? "text-white" : ""}>Adicionar Leads em Massa</CardTitle>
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
                    <Button type="submit">
                      <Plus className="w-4 h-4 mr-2" />
                      Adicionar Leads
                    </Button>
                  </form>
                </CardContent>
              </Card>

              {/* Lista de leads */}
              <Card className={isDark ? "bg-slate-800 border-slate-700" : ""}>
                <CardHeader>
                  <CardTitle className={isDark ? "text-white" : ""}>Leads Cadastrados</CardTitle>
                  <CardDescription className={isDark ? "text-slate-300" : ""}>
                    Total: {leads.length} leads
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {leads.map((lead) => (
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
                          <p className={`text-xs ${isDark ? "text-slate-400" : "text-gray-500"}`}>{lead.nicho}</p>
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

          {/* Aba Estatísticas */}
          <TabsContent value="stats">
            <div className="grid gap-6">
              <Card className={isDark ? "bg-slate-800 border-slate-700" : ""}>
                <CardHeader>
                  <CardTitle className={isDark ? "text-white" : ""}>Resumo Geral</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h3 className={`font-semibold mb-2 ${isDark ? "text-white" : ""}`}>Usuários por Plano</h3>
                      <div className="space-y-2">
                        {["free", "pro", "premium"].map((plan) => {
                          const count = users.filter((u) => u.plano === plan).length
                          return (
                            <div key={plan} className="flex justify-between">
                              <span className={`capitalize ${isDark ? "text-slate-300" : ""}`}>{plan}:</span>
                              <span className={`font-medium ${isDark ? "text-white" : ""}`}>{count}</span>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                    <div>
                      <h3 className={`font-semibold mb-2 ${isDark ? "text-white" : ""}`}>Leads por Nicho</h3>
                      <div className="space-y-2">
                        {Array.from(new Set(leads.map((l) => l.nicho))).map((nicho) => {
                          const count = leads.filter((l) => l.nicho === nicho).length
                          return (
                            <div key={nicho} className="flex justify-between">
                              <span className={isDark ? "text-slate-300" : ""}>{nicho}:</span>
                              <span className={`font-medium ${isDark ? "text-white" : ""}`}>{count}</span>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
