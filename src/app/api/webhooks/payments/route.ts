
import { NextRequest, NextResponse } from 'next/server';
import { financeService } from '@/services/firebase/financeService';
import Stripe from 'stripe';

/**
 * Global Payment Webhook Terminal
 * Handles automated settlement verification for external gateways.
 * 
 * Marked as dynamic to prevent build-time initialization errors when
 * environment variables are missing.
 */
export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const stripeSecretKey = process.env.STRIPE_SECRET_KEY;

  if (!stripeSecretKey) {
    console.error(`[Webhook Fault] STRIPE_SECRET_KEY is not defined in the environment.`);
    return NextResponse.json({ error: 'Configuration Fault' }, { status: 500 });
  }

  const stripe = new Stripe(stripeSecretKey, {
    apiVersion: '2025-01-27-preview',
  });

  const body = await req.text();
  const signature = req.headers.get('stripe-signature') as string;

  let event: Stripe.Event;

  try {
    // Verify Webhook Authenticity
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET || ''
    );
  } catch (err: any) {
    console.error(`[Webhook Fault] Signature verification failed: ${err.message}`);
    return NextResponse.json({ error: 'Unauthorized Node' }, { status: 400 });
  }

  // Protocol: Checkout Completed
  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.Checkout.Session;
    const metadata = session.metadata;

    if (metadata?.invoiceId) {
      console.log(`[Settlement Node] Processing Payment for Invoice: ${metadata.invoiceId}`);
      
      try {
        // Committing the transaction to the Firestore registry
        await financeService.updateInvoiceStatus(
          metadata.invoiceId, 
          'Paid', 
          session.payment_intent as string || session.id
        );
        
        return NextResponse.json({ received: true, status: 'Registry Updated' });
      } catch (error) {
        console.error(`[Registry Error] Failed to update settlement:`, error);
        return NextResponse.json({ error: 'Internal Link Fault' }, { status: 500 });
      }
    }
  }

  return NextResponse.json({ received: true });
}
