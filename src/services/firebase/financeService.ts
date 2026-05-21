/**
 * @fileOverview basechan crm Financial Ledger Service.
 * 
 * Manages invoice processing, partial payments, and clinical financial routing.
 */

import { BaseService } from './baseService';
import { Invoice, FeeStructure } from '@/lib/types';
import { doc, updateDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';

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
   * Secure status override for server-side webhook updates.
   * This is used by the payment webhook API route.
   */
  async updateInvoiceStatus(invoiceId: string, status: Invoice['status'], reference: string) {
    const invoiceRef = doc(db, 'invoices', invoiceId);
    await updateDoc(invoiceRef, {
      status,
      paymentReference: reference,
      paidAmount: status === 'Paid' ? 999999 : 0, // Placeholder logic for full payment
      updatedAt: Date.now()
    });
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
   * PAYSTACK/STRIPE ABSTRACTION HOOK
   * Prepares the clinical metadata for an external gateway transaction.
   */
  async initializeGatewayPayment(invoiceId: string, studentEmail: string) {
    const invoice = await this.getById(invoiceId);
    if (!invoice) throw new Error('Invoice required for gateway initialization.');

    const agencyId = typeof window !== 'undefined' ? localStorage.getItem('bsihub_agency_id') : null;

    // Metadata is critical for the webhook to identify the record
    return {
      reference: `BC-${Date.now()}-${invoiceId.slice(0, 4)}`,
      amount: invoice.amount * 100, 
      email: studentEmail,
      currency: invoice.currency,
      metadata: {
        invoiceId,
        studentId: invoice.studentId,
        agencyId
      }
    };
  }

  /**
   * Global Fee Structures Registry
   */
  async getFeeRegistry(): Promise<FeeStructure[]> {
    return [
      { id: '1', label: 'Application Service Charge', amount: 150, currency: 'GBP', category: 'Admission', updatedAt: Date.now(), agencyId: 'default' },
      { id: '2', label: 'Visa Application Charge', amount: 490, currency: 'GBP', category: 'Immigration', updatedAt: Date.now(), agencyId: 'default' },
      { id: '3', label: 'SOP Review Fee', amount: 50, currency: 'GBP', category: 'Service', updatedAt: Date.now(), agencyId: 'default' },
    ];
  }
}

export const financeService = new FinanceService();
