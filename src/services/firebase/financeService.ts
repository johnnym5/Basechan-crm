'use server';
/**
 * @fileOverview BSIhub Financial Ledger Service.
 * 
 * Manages invoice processing, partial payments, and clinical financial routing.
 */

import { BaseService } from './baseService';
import { Invoice } from '@/lib/types';

class FinanceService extends BaseService<Invoice> {
  constructor() {
    super('invoices');
  }

  /**
   * Records a settlement against an existing invoice.
   * Automatically updates status to 'Partial' or 'Paid' based on magnitude.
   */
  async recordPayment(invoiceId: string, amount: number) {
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
      updatedAt: Date.now()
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
}

export const financeService = new FinanceService();
