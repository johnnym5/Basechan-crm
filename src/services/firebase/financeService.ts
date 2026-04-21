
/**
 * @fileOverview BSIhub Financial Ledger Service.
 * 
 * Manages invoice processing, partial payments, and clinical financial routing.
 */

import { BaseService } from './baseService';
import { Invoice, FeeStructure } from '@/lib/types';

class FinanceService extends BaseService<Invoice> {
  constructor() {
    super('invoices');
  }

  /**
   * Records a settlement against an existing invoice.
   * Automatically updates status to 'Partial' or 'Paid' based on magnitude.
   */
  async recordPayment(invoiceId: string, amount: number, reference?: string) {
    const invoice = await this.getById(invoiceId);
    if (!invoice) throw new Error('Invoice not identified in registry.');

    const currentPaid = invoice.paidAmount || 0;
    const newPaidAmount = currentPaid + amount;
    
    let newStatus: Invoice['status'] = 'Partial';
    if (newPaidAmount >= invoice.amount) {
      newStatus = 'Paid';
    }

    const updated: Invoice = {
      ...invoice,
      paidAmount: newPaidAmount,
      status: newStatus,
      updatedAt: Date.now(),
      paymentReference: reference || invoice.paymentReference
    };

    await this.save(updated);
    return updated;
  }

  /**
   * Generates a new fee structure/invoice for a student.
   */
  async generateInvoice(data: Omit<Invoice, 'id' | 'createdAt' | 'updatedAt' | 'paidAmount'>) {
    const now = Date.now();
    const invoice: Invoice = {
      ...data,
      id: crypto.randomUUID(),
      paidAmount: 0,
      createdAt: now,
      updatedAt: now
    };

    await this.save(invoice);
    return invoice;
  }

  /**
   * PAYSTACK ABSTRACTION HOOK (STUB)
   * Prepares the clinical metadata for an external Paystack transaction.
   */
  async initializeGatewayPayment(invoiceId: string, studentEmail: string) {
    const invoice = await this.getById(invoiceId);
    if (!invoice) throw new Error('Invoice required for gateway initialization.');

    // In a real implementation, this would call Paystack API
    return {
      reference: `BSI-${Date.now()}-${invoiceId.slice(0, 4)}`,
      amount: invoice.amount * 100, // Paystack uses kobo/cents
      email: studentEmail,
      currency: invoice.currency
    };
  }

  /**
   * Global Fee Structures Registry
   */
  async getFeeRegistry(): Promise<FeeStructure[]> {
    // Phase 4: Retrieve standard fee definitions from global registry
    return [
      { id: '1', label: 'Application Service Charge', amount: 150, currency: 'GBP', category: 'Admission', updatedAt: Date.now() },
      { id: '2', label: 'Visa Application Charge', amount: 490, currency: 'GBP', category: 'Immigration', updatedAt: Date.now() },
      { id: '3', label: 'SOP Review Fee', amount: 50, currency: 'GBP', category: 'Service', updatedAt: Date.now() },
    ];
  }
}

export const financeService = new FinanceService();
