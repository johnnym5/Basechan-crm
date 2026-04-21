
"use client";

import { useState } from 'react';
import { financeService } from '@/services/firebase/financeService';
import { useToast } from '@/hooks/use-toast';

/**
 * Universal Payment Abstraction Hook
 * Orchestrates transactions between BSIhub and Paystack Gateway.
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
      // 1. Prepare Transaction Node
      const transactionData = await financeService.initializeGatewayPayment(invoiceId, email);
      
      console.log("[Paystack Protocol] Initializing transaction:", transactionData);
      
      // 2. Logic for Paystack-Inline popup would go here
      // For Phase 4, we simulate success
      toast({
        title: "Payment Gateway Active",
        description: "Paystack node initialized. Awaiting user authorization.",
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
   * Callback for Paystack success event.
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
