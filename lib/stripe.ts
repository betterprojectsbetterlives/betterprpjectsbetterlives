import Stripe from "stripe"

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2024-06-20",
})

// IDs dos produtos reais do Stripe - agora funcionando com as env vars
export const STRIPE_PLANS = {
  pro: "price_1RSr7HAn3GaxCyCeOrZCkCc4", // R$ 59/mês
  premium: "price_1RSr8NAn3GaxCyCeFe1zqQQY", // R$ 99/mês
}

export { stripe }
