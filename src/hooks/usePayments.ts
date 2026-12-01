"use client";

import { useToast } from '@/hooks/use-toast';

/** External payment processing is intentionally unavailable until an integration is approved. */
export function usePayments() {
  const { toast } = useToast();

  const processGatewayPayment = async (_invoiceId: string, _email: string) => {
    toast({
      variant: 'destructive',
      title: 'Online payment unavailable',
      description: 'No payment provider is configured. No payment was started.',
    });
    return null;
  };

  const handlePaymentSuccess = async (_invoiceId: string, _amount: number, _reference: string) => {
    toast({
      variant: 'destructive',
      title: 'Payment not verified',
      description: 'There is no configured payment provider to verify this transaction.',
    });
    return false;
  };

  return { processing: false, processGatewayPayment, handlePaymentSuccess };
}
