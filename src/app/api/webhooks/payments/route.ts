
import { NextRequest, NextResponse } from 'next/server';
import { financeService } from '@/services/firebase/financeService';
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
  apiVersion: '2025-01-27-preview',
});

/**
 * Global Payment Webhook Terminal
 * Handles automated settlement verification for external gateways.
 */
export async function POST(req: NextRequest) {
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
