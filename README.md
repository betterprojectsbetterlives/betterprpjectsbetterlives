# Infinity Leads SaaS

Sistema completo de geração e venda de leads com integração Stripe.

## 🚀 Configuração

### 1. Variáveis de Ambiente

Crie um arquivo `.env.local` com:

\`\`\`env
# JWT para autenticação
JWT_SECRET=pH10-INFINITYLEADS-10*

# Stripe keys
STRIPE_SECRET_KEY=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
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_51RSqtFAn3GaxCyCeGMyTmaOubdUD53bPyRLM8KmmWewr4IpcUFU3pxzE5wtGqK1AbNwREpauICgCfg3lVoiktes100T2Rrny8a

# URL da aplicação
NEXT_PUBLIC_URL=http://localhost:3000

# Webhook Stripe (configurar depois)
STRIPE_WEBHOOK_SECRET=LATER
\`\`\`

### 2. Configurar Produtos no Stripe

1. Acesse o [Stripe Dashboard](https://dashboard.stripe.com)
2. Vá em **Produtos** → **Criar produto**
3. Crie dois produtos:
   - **Pro**: R$ 59/mês (recorrente)
   - **Premium**: R$ 99/mês (recorrente)
4. Copie os IDs dos preços e substitua em `lib/stripe.ts`:

\`\`\`typescript
export const STRIPE_PLANS = {
  pro: "price_SEU_ID_PRO_AQUI",
  premium: "price_SEU_ID_PREMIUM_AQUI",
}
\`\`\`

### 3. Configurar Webhook

1. No Stripe Dashboard, vá em **Desenvolvedores** → **Webhooks**
2. Clique em **Adicionar endpoint**
3. URL: `https://seu-dominio.com/api/stripe/webhook`
4. Eventos para escutar:
   - `checkout.session.completed`
   - `customer.subscription.deleted`
   - `invoice.payment_failed`
5. Copie o **Signing secret** e atualize `STRIPE_WEBHOOK_SECRET`

## 🔐 Credenciais de Acesso

- **Admin**: `adminoagra@gmail.com` / `il900AGRA`
- **Usuários**: Registro livre

## 📊 Funcionalidades

- ✅ Autenticação completa
- ✅ Dashboard de leads com blur/desbloqueio
- ✅ Controle de limites por plano
- ✅ Integração Stripe para pagamentos
- ✅ Painel admin completo
- ✅ Exportação CSV
- ✅ Sistema de webhooks

## 🎯 Planos

- **Free**: 10 leads/mês
- **Pro**: 200 leads/mês (R$ 59)
- **Premium**: 1000 leads/mês (R$ 99)
