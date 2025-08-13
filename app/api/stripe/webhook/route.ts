import { type NextRequest, NextResponse } from "next/server"
import { stripe } from "@/lib/stripe"
import { sql } from "@/lib/db"

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!

export async function POST(request: NextRequest) {
  try {
    const body = await request.text()
    const signature = request.headers.get("stripe-signature")!

    // Verificar se o webhook secret está configurado
    if (!webhookSecret) {
      console.log("STRIPE_WEBHOOK_SECRET não configurado")
      return NextResponse.json({ received: true })
    }

    const event = stripe.webhooks.constructEvent(body, signature, webhookSecret)

    switch (event.type) {
      case "checkout.session.completed":
        const session = event.data.object
        const userId = session.metadata?.userId
        const plan = session.metadata?.plan

        if (userId && plan) {
          await sql`
            UPDATE users 
            SET plano = ${plan}, 
                stripe_customer_id = ${session.customer},
                stripe_subscription_id = ${session.subscription}
            WHERE id = ${Number.parseInt(userId)}
          `
          console.log(`Usuário ${userId} atualizado para plano ${plan}`)
        }
        break

      case "customer.subscription.deleted":
        const subscription = event.data.object
        await sql`
          UPDATE users 
          SET plano = 'free', stripe_subscription_id = NULL
          WHERE stripe_subscription_id = ${subscription.id}
        `
        console.log(`Assinatura ${subscription.id} cancelada`)
        break

      case "invoice.payment_failed":
        const invoice = event.data.object
        console.log(`Pagamento falhou para assinatura: ${invoice.subscription}`)
        break
    }

    return NextResponse.json({ received: true })
  } catch (error) {
    console.error("Erro no webhook:", error)
    return NextResponse.json({ error: "Webhook error" }, { status: 400 })
  }
}
