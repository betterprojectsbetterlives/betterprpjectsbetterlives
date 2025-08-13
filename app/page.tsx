"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useRouter, useSearchParams } from "next/navigation"
import {
  Moon,
  Sun,
  Target,
  CheckCircle,
  Smartphone,
  Building2,
  MapPin,
  Briefcase,
  ArrowUp,
  User,
  Building,
  Star,
  ChevronRight,
} from "lucide-react"

export default function InfinityLeadsLanding() {
  const [isDark, setIsDark] = useState(false)
  const [isBusinessMode, setIsBusinessMode] = useState(false)
  const [showBackToTop, setShowBackToTop] = useState(false)
  const router = useRouter()
  const searchParams = useSearchParams()

  useEffect(() => {
    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 300)
    }
    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const handlePlanSelect = (planType: string) => {
    // Redirecionar para cadastro com o plano selecionado
    router.push(`/auth/register?plan=${planType}`)
  }

  const fadeInUp = {
    initial: { opacity: 0, y: 60 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6 },
  }

  const staggerContainer = {
    animate: {
      transition: {
        staggerChildren: 0.1,
      },
    },
  }

  return (
    <div
      className={`min-h-screen transition-colors duration-500 ${
        isDark
          ? "dark bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900"
          : "bg-gradient-to-br from-blue-50 via-white to-blue-50"
      }`}
    >
      {/* Header Fixo */}
      <motion.header
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        className={`fixed top-0 w-full z-50 backdrop-blur-md border-b transition-colors duration-500 ${
          isDark ? "bg-slate-900/80 border-slate-700" : "bg-white/80 border-blue-100"
        }`}
      >
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          {/* Logo */}
          <motion.div
            whileHover={{ scale: 1.05 }}
            className="text-2xl font-bold bg-gradient-to-r from-blue-900 to-blue-600 bg-clip-text text-transparent"
          >
            Infinity Leads
          </motion.div>

          {/* Switch CPF/CNPJ */}
          <div
            className={`flex items-center rounded-full p-1 transition-colors duration-300 ${
              isDark ? "bg-slate-800" : "bg-blue-100"
            }`}
          >
            <button
              onClick={() => setIsBusinessMode(false)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
                !isBusinessMode
                  ? "bg-blue-600 text-white shadow-lg"
                  : isDark
                    ? "text-slate-300 hover:text-white"
                    : "text-blue-600 hover:text-blue-800"
              }`}
            >
              <User className="w-4 h-4 inline mr-2" />
              CPF
            </button>
            <button
              onClick={() => setIsBusinessMode(true)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
                isBusinessMode
                  ? "bg-blue-600 text-white shadow-lg"
                  : isDark
                    ? "text-slate-300 hover:text-white"
                    : "text-blue-600 hover:text-blue-800"
              }`}
            >
              <Building className="w-4 h-4 inline mr-2" />
              CNPJ
            </button>
          </div>

          {/* Controles do Header */}
          <div className="flex items-center gap-4">
            {/* Toggle Dark/Light */}
            <div className="flex items-center gap-2">
              <Sun className={`w-4 h-4 ${isDark ? "text-slate-400" : "text-yellow-500"}`} />
              <Switch checked={isDark} onCheckedChange={setIsDark} />
              <Moon className={`w-4 h-4 ${isDark ? "text-blue-400" : "text-slate-400"}`} />
            </div>

            <Button
              variant="outline"
              size="sm"
              className={isDark ? "border-slate-600 text-slate-300 hover:bg-slate-800" : ""}
              onClick={() => router.push("/auth/login")}
            >
              Login
            </Button>
          </div>
        </div>
      </motion.header>

      {/* Conteúdo Principal */}
      <main className="pt-20">
        <AnimatePresence mode="wait">
          {!isBusinessMode ? (
            <motion.div
              key="cpf"
              initial={{ opacity: 0, x: -100 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 100 }}
              transition={{ duration: 0.5 }}
            >
              {/* Hero CPF */}
              <section className="py-20 px-4">
                <div className="container mx-auto text-center">
                  <motion.div
                    variants={staggerContainer}
                    initial="initial"
                    animate="animate"
                    className="max-w-4xl mx-auto"
                  >
                    <motion.h1
                      variants={fadeInUp}
                      className={`text-5xl md:text-7xl font-bold mb-6 ${isDark ? "text-white" : "text-slate-900"}`}
                    >
                      Milhares de Contatos Reais,{" "}
                      <span className="bg-gradient-to-r from-blue-600 to-blue-400 bg-clip-text text-transparent">
                        Prontos para Comprar
                      </span>
                    </motion.h1>

                    <motion.p
                      variants={fadeInUp}
                      className={`text-xl md:text-2xl mb-8 ${isDark ? "text-slate-300" : "text-slate-600"}`}
                    >
                      Acesse uma base qualificada de pessoas físicas com interesse em produtos e serviços. Todos ativos
                      no WhatsApp.
                    </motion.p>

                    <motion.div variants={fadeInUp}>
                      <Button
                        size="lg"
                        className="bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 text-white px-8 py-4 text-lg rounded-full shadow-xl hover:shadow-2xl transition-all duration-300"
                        onClick={() => router.push("/auth/register")}
                      >
                        Começar Gratuitamente
                        <ChevronRight className="ml-2 w-5 h-5" />
                      </Button>
                    </motion.div>
                  </motion.div>
                </div>
              </section>

              {/* Benefícios CPF */}
              <section className="py-20 px-4">
                <div className="container mx-auto">
                  <motion.div
                    initial={{ opacity: 0, y: 50 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.3 }}
                    transition={{ duration: 0.6 }}
                    className="grid md:grid-cols-3 gap-8"
                  >
                    {[
                      {
                        icon: Target,
                        title: "Leads Segmentados",
                        description: "Por nicho de interesse específico",
                      },
                      {
                        icon: CheckCircle,
                        title: "Verificados no WhatsApp",
                        description: "Todos os contatos são ativos",
                      },
                      {
                        icon: Smartphone,
                        title: "Otimizado para Vendas",
                        description: "Produto, info, afiliado",
                      },
                    ].map((benefit, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, y: 50 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.3 }}
                        transition={{ duration: 0.6, delay: index * 0.1 }}
                        whileHover={{ y: -10 }}
                      >
                        <Card
                          className={`h-full transition-all duration-300 hover:shadow-xl ${
                            isDark
                              ? "bg-slate-800/50 border-slate-700 hover:bg-slate-800"
                              : "bg-white/80 border-blue-100 hover:bg-white"
                          }`}
                        >
                          <CardHeader className="text-center">
                            <benefit.icon className="w-12 h-12 mx-auto mb-4 text-blue-600" />
                            <CardTitle className={isDark ? "text-white" : "text-slate-900"}>{benefit.title}</CardTitle>
                          </CardHeader>
                          <CardContent>
                            <CardDescription className={`text-center ${isDark ? "text-slate-300" : "text-slate-600"}`}>
                              {benefit.description}
                            </CardDescription>
                          </CardContent>
                        </Card>
                      </motion.div>
                    ))}
                  </motion.div>
                </div>
              </section>

              {/* Como Funciona CPF */}
              <section className={`py-20 px-4 ${isDark ? "bg-slate-800/30" : "bg-blue-50/50"}`}>
                <div className="container mx-auto">
                  <motion.h2
                    initial={{ opacity: 0, y: 50 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.3 }}
                    className={`text-4xl font-bold text-center mb-16 ${isDark ? "text-white" : "text-slate-900"}`}
                  >
                    Como Funciona
                  </motion.h2>

                  <div className="grid md:grid-cols-4 gap-8">
                    {[
                      "Escolha seu plano",
                      "Acesse o painel de leads",
                      "Aplique filtros por nicho",
                      "Inicie sua prospecção pelo WhatsApp",
                    ].map((step, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, x: -50 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true, amount: 0.3 }}
                        transition={{ duration: 0.6, delay: index * 0.2 }}
                        className="text-center"
                      >
                        <div className="w-16 h-16 bg-gradient-to-r from-blue-600 to-blue-500 rounded-full flex items-center justify-center text-white font-bold text-xl mx-auto mb-4">
                          {index + 1}
                        </div>
                        <h3 className={`text-lg font-semibold ${isDark ? "text-white" : "text-slate-900"}`}>{step}</h3>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </section>

              {/* Planos CPF */}
              <section className="py-20 px-4">
                <div className="container mx-auto">
                  <motion.h2
                    initial={{ opacity: 0, y: 50 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.3 }}
                    className={`text-4xl font-bold text-center mb-16 ${isDark ? "text-white" : "text-slate-900"}`}
                  >
                    Escolha seu Plano
                  </motion.h2>

                  <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
                    {[
                      {
                        name: "Start",
                        price: "R$ 0",
                        leads: "10 leads/mês",
                        features: ["Acesso básico", "Suporte por email", "Filtros simples"],
                        popular: false,
                        planType: "free",
                      },
                      {
                        name: "Pro",
                        price: "R$ 59",
                        leads: "200 leads/mês",
                        features: ["Filtros avançados", "Suporte prioritário", "Exportação CSV", "Analytics básico"],
                        popular: false,
                        planType: "pro",
                      },
                      {
                        name: "Premium",
                        price: "R$ 99",
                        leads: "1.000+ leads/mês",
                        features: [
                          "Filtros ilimitados",
                          "Suporte 24/7",
                          "API access",
                          "Analytics avançado",
                          "Integração WhatsApp",
                        ],
                        popular: true,
                        planType: "premium",
                      },
                    ].map((plan, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, y: 50 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.3 }}
                        transition={{ duration: 0.6, delay: index * 0.1 }}
                        whileHover={{ y: -10 }}
                      >
                        <Card
                          className={`h-full relative transition-all duration-300 hover:shadow-xl ${
                            plan.popular
                              ? "border-blue-500 shadow-lg scale-105"
                              : isDark
                                ? "bg-slate-800/50 border-slate-700"
                                : "bg-white border-blue-100"
                          }`}
                        >
                          {plan.popular && (
                            <Badge className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-gradient-to-r from-blue-600 to-blue-500 text-white">
                              <Star className="w-3 h-3 mr-1" />
                              Mais Popular
                            </Badge>
                          )}
                          <CardHeader className="text-center">
                            <CardTitle className={`text-2xl ${isDark ? "text-white" : "text-slate-900"}`}>
                              {plan.name}
                            </CardTitle>
                            <div className="text-4xl font-bold text-blue-600 my-4">{plan.price}</div>
                            <CardDescription className={`text-lg ${isDark ? "text-slate-300" : "text-slate-600"}`}>
                              {plan.leads}
                            </CardDescription>
                          </CardHeader>
                          <CardContent>
                            <ul className="space-y-3 mb-6">
                              {plan.features.map((feature, featureIndex) => (
                                <li
                                  key={featureIndex}
                                  className={`flex items-center ${isDark ? "text-slate-300" : "text-slate-600"}`}
                                >
                                  <CheckCircle className="w-5 h-5 text-green-500 mr-3" />
                                  {feature}
                                </li>
                              ))}
                            </ul>
                            <Button
                              className={`w-full ${
                                plan.popular
                                  ? "bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 text-white"
                                  : "variant-outline"
                              }`}
                              onClick={() => handlePlanSelect(plan.planType)}
                            >
                              {plan.planType === "free" ? "Começar Grátis" : "Assinar Agora"}
                            </Button>
                          </CardContent>
                        </Card>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </section>
            </motion.div>
          ) : (
            <motion.div
              key="cnpj"
              initial={{ opacity: 0, x: 100 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -100 }}
              transition={{ duration: 0.5 }}
            >
              {/* Hero CNPJ */}
              <section className="py-20 px-4">
                <div className="container mx-auto text-center">
                  <motion.div
                    variants={staggerContainer}
                    initial="initial"
                    animate="animate"
                    className="max-w-4xl mx-auto"
                  >
                    <motion.h1
                      variants={fadeInUp}
                      className={`text-5xl md:text-7xl font-bold mb-6 ${isDark ? "text-white" : "text-slate-900"}`}
                    >
                      Conecte-se com{" "}
                      <span className="bg-gradient-to-r from-blue-600 to-blue-400 bg-clip-text text-transparent">
                        Empresas que Precisam
                      </span>{" "}
                      do seu Produto
                    </motion.h1>

                    <motion.p
                      variants={fadeInUp}
                      className={`text-xl md:text-2xl mb-8 ${isDark ? "text-slate-300" : "text-slate-600"}`}
                    >
                      Encontre empresas filtradas por segmento, localidade e porte. Dados completos e prontos para
                      prospecção.
                    </motion.p>

                    <motion.div variants={fadeInUp}>
                      <Button
                        size="lg"
                        className="bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 text-white px-8 py-4 text-lg rounded-full shadow-xl hover:shadow-2xl transition-all duration-300"
                        onClick={() => router.push("/auth/register")}
                      >
                        Começar Gratuitamente
                        <ChevronRight className="ml-2 w-5 h-5" />
                      </Button>
                    </motion.div>
                  </motion.div>
                </div>
              </section>

              {/* Benefícios CNPJ */}
              <section className="py-20 px-4">
                <div className="container mx-auto">
                  <motion.div
                    initial={{ opacity: 0, y: 50 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.3 }}
                    transition={{ duration: 0.6 }}
                    className="grid md:grid-cols-3 gap-8"
                  >
                    {[
                      {
                        icon: Building2,
                        title: "Leads Empresariais",
                        description: "Com dados completos e atualizados",
                      },
                      {
                        icon: MapPin,
                        title: "Filtros Avançados",
                        description: "Por cidade, estado, segmento (CNAE)",
                      },
                      {
                        icon: Briefcase,
                        title: "Ideal para B2B",
                        description: "Softwares, serviços e consultorias",
                      },
                    ].map((benefit, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, y: 50 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.3 }}
                        transition={{ duration: 0.6, delay: index * 0.1 }}
                        whileHover={{ y: -10 }}
                      >
                        <Card
                          className={`h-full transition-all duration-300 hover:shadow-xl ${
                            isDark
                              ? "bg-slate-800/50 border-slate-700 hover:bg-slate-800"
                              : "bg-white/80 border-blue-100 hover:bg-white"
                          }`}
                        >
                          <CardHeader className="text-center">
                            <benefit.icon className="w-12 h-12 mx-auto mb-4 text-blue-600" />
                            <CardTitle className={isDark ? "text-white" : "text-slate-900"}>{benefit.title}</CardTitle>
                          </CardHeader>
                          <CardContent>
                            <CardDescription className={`text-center ${isDark ? "text-slate-300" : "text-slate-600"}`}>
                              {benefit.description}
                            </CardDescription>
                          </CardContent>
                        </Card>
                      </motion.div>
                    ))}
                  </motion.div>
                </div>
              </section>

              {/* Como Funciona CNPJ */}
              <section className={`py-20 px-4 ${isDark ? "bg-slate-800/30" : "bg-blue-50/50"}`}>
                <div className="container mx-auto">
                  <motion.h2
                    initial={{ opacity: 0, y: 50 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.3 }}
                    className={`text-4xl font-bold text-center mb-16 ${isDark ? "text-white" : "text-slate-900"}`}
                  >
                    Como Funciona
                  </motion.h2>

                  <div className="grid md:grid-cols-4 gap-8">
                    {[
                      "Escolha seu plano",
                      "Acesse a base corporativa",
                      "Filtre por região, porte ou atividade",
                      "Envie propostas, agende reuniões, feche vendas",
                    ].map((step, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, x: -50 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true, amount: 0.3 }}
                        transition={{ duration: 0.6, delay: index * 0.2 }}
                        className="text-center"
                      >
                        <div className="w-16 h-16 bg-gradient-to-r from-blue-600 to-blue-500 rounded-full flex items-center justify-center text-white font-bold text-xl mx-auto mb-4">
                          {index + 1}
                        </div>
                        <h3 className={`text-lg font-semibold ${isDark ? "text-white" : "text-slate-900"}`}>{step}</h3>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </section>

              {/* Planos CNPJ */}
              <section className="py-20 px-4">
                <div className="container mx-auto">
                  <motion.h2
                    initial={{ opacity: 0, y: 50 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.3 }}
                    className={`text-4xl font-bold text-center mb-16 ${isDark ? "text-white" : "text-slate-900"}`}
                  >
                    Planos Corporativos
                  </motion.h2>

                  <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
                    {[
                      {
                        name: "Start",
                        price: "R$ 0",
                        leads: "5 leads/mês",
                        features: ["Acesso básico", "Suporte por email", "Filtros simples"],
                        popular: false,
                        planType: "free",
                      },
                      {
                        name: "Pro",
                        price: "R$ 100",
                        leads: "50 leads/mês",
                        features: ["Filtros avançados", "Suporte prioritário", "Exportação CSV", "Analytics básico"],
                        popular: false,
                        planType: "pro",
                      },
                      {
                        name: "Premium",
                        price: "R$ 129",
                        leads: "200 leads/mês",
                        features: [
                          "Filtros ilimitados",
                          "Suporte 24/7",
                          "API access",
                          "Analytics avançado",
                          "Integração CRM",
                        ],
                        popular: true,
                        planType: "premium",
                      },
                    ].map((plan, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, y: 50 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.3 }}
                        transition={{ duration: 0.6, delay: index * 0.1 }}
                        whileHover={{ y: -10 }}
                      >
                        <Card
                          className={`h-full relative transition-all duration-300 hover:shadow-xl ${
                            plan.popular
                              ? "border-blue-500 shadow-lg scale-105"
                              : isDark
                                ? "bg-slate-800/50 border-slate-700"
                                : "bg-white border-blue-100"
                          }`}
                        >
                          {plan.popular && (
                            <Badge className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-gradient-to-r from-blue-600 to-blue-500 text-white">
                              <Star className="w-3 h-3 mr-1" />
                              Mais Popular
                            </Badge>
                          )}
                          <CardHeader className="text-center">
                            <CardTitle className={`text-2xl ${isDark ? "text-white" : "text-slate-900"}`}>
                              {plan.name}
                            </CardTitle>
                            <div className="text-4xl font-bold text-blue-600 my-4">{plan.price}</div>
                            <CardDescription className={`text-lg ${isDark ? "text-slate-300" : "text-slate-600"}`}>
                              {plan.leads}
                            </CardDescription>
                          </CardHeader>
                          <CardContent>
                            <ul className="space-y-3 mb-6">
                              {plan.features.map((feature, featureIndex) => (
                                <li
                                  key={featureIndex}
                                  className={`flex items-center ${isDark ? "text-slate-300" : "text-slate-600"}`}
                                >
                                  <CheckCircle className="w-5 h-5 text-green-500 mr-3" />
                                  {feature}
                                </li>
                              ))}
                            </ul>
                            <Button
                              className={`w-full ${
                                plan.popular
                                  ? "bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 text-white"
                                  : "variant-outline"
                              }`}
                              onClick={() => handlePlanSelect(plan.planType)}
                            >
                              {plan.planType === "free" ? "Começar Grátis" : "Assinar Agora"}
                            </Button>
                          </CardContent>
                        </Card>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </section>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer
        className={`py-12 px-4 border-t transition-colors duration-500 ${
          isDark ? "bg-slate-900/50 border-slate-700" : "bg-white/80 border-blue-100"
        }`}
      >
        <div className="container mx-auto text-center">
          <div className="text-2xl font-bold bg-gradient-to-r from-blue-900 to-blue-600 bg-clip-text text-transparent mb-4">
            Infinity Leads
          </div>
          <p className={`${isDark ? "text-slate-400" : "text-slate-600"}`}>
            © 2024 Infinity Leads. Todos os direitos reservados.
          </p>
        </div>
      </footer>

      {/* Botão Voltar ao Topo */}
      <AnimatePresence>
        {showBackToTop && (
          <motion.button
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0 }}
            onClick={scrollToTop}
            className="fixed bottom-8 right-8 w-12 h-12 bg-gradient-to-r from-blue-600 to-blue-500 text-white rounded-full shadow-lg hover:shadow-xl transition-all duration-300 z-50 flex items-center justify-center"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            <ArrowUp className="w-6 h-6" />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  )
}
