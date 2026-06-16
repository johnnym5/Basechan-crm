
"use client";

import { useState } from 'react';
import { financeService } from '@/services/firebase/financeService';
import { useToast } from '@/hooks/use-toast';

/**
 * Universal Payment Abstraction Hook
 * Orchestrates transactions between basechan crm and Paystack Gateway.
 */
export function usePayments() {
  const [processing, setProcessing] = useState(false);
  const { toast } = useToast();

  /**
   * Initialize Paystack Transaction
   * @param invoiceId Target invoice ID
   * @param email Student email for receipting
   */
  const processGatewayPayment = async (invoiceId: string, email: string) => {
    setProcessing(true);
    try {
      const transactionData = await financeService.initializeGatewayPayment(invoiceId, email);
      
      console.log("[Paystack Protocol] Initializing transaction:", transactionData);
      
      toast({
        title: "Payment Gateway Active",
        description: "Paystack transaction initialized. Awaiting user authorization.",
      });

      return transactionData;
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Gateway Fault",
        description: "Could not establish connection to Paystack.",
      });
      return null;
    } finally {
      setProcessing(false);
    }
  };

  /**
   * Finalize Transaction
   */
  const handlePaymentSuccess = async (invoiceId: string, amount: number, reference: string) => {
    try {
      await financeService.recordPayment(invoiceId, amount, reference);
      toast({
        title: "Settlement Confirmed",
        description: "Transaction verified and committed to ledger.",
      });
    } catch (error) {
      console.error("[Ledger Error] Failed to finalize payment:", error);
    }
  };

  return {
    processing,
    processGatewayPayment,
    handlePaymentSuccess
  };
}
