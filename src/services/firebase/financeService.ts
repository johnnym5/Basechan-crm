/**
 * @fileOverview basechan crm Financial Ledger Service.
 * 
 * Manages invoice processing, partial payments, and clinical financial routing.
 */

import { BaseService } from './baseService';
import type { Invoice } from '@/lib/types';
import { getCurrentTrustedIdentity } from '@/lib/security/client-identity';
import { createInvoice, recordInvoicePayment, type InvoiceCreationInput } from '@/services/invoice-service';

class FinanceService extends BaseService<Invoice> {
  constructor() {
    super('invoices');
  }

  /**
   * Records a settlement against an existing invoice.
   * Automatically updates status to 'Partial' or 'Paid' based on magnitude.
   */
  async recordPayment(invoiceId: string, amount: number, reference?: string) {
    const identity = await getCurrentTrustedIdentity();
    if (!identity) throw new Error('Recording a payment requires an active finance account.');
    return recordInvoicePayment(identity, invoiceId, amount, reference);
  }

  async updateInvoiceStatus(_invoiceId: string, _status: Invoice['status'], _reference: string) {
    throw new Error('Payment-provider status callbacks are unavailable because no provider is configured.');
  }

  /**
   * Generates a new fee structure/invoice for a student.
   */
  async generateInvoice(data: InvoiceCreationInput) {
    const identity = await getCurrentTrustedIdentity();
    return createInvoice(identity, data);
  }

  /** External provider integrations are not part of the local CRM rollout. */
  async initializeGatewayPayment(invoiceId: string, studentEmail: string) {
    void invoiceId;
    void studentEmail;
    throw new Error('Online payment processing is unavailable because no provider is configured.');
  }

}

export const financeService = new FinanceService();
