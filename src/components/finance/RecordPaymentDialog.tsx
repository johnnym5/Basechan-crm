"use client";

import { useEffect, useState, type FormEvent } from "react";
import type { Invoice } from "@/lib/types";
import { financeService } from "@/services/firebase/financeService";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Loader2 } from "lucide-react";

interface RecordPaymentDialogProps {
  invoice: Invoice | null;
  onOpenChange: (open: boolean) => void;
  onSaved: () => Promise<void>;
}

export function RecordPaymentDialog({ invoice, onOpenChange, onSaved }: RecordPaymentDialogProps) {
  const { toast } = useToast();
  const [amount, setAmount] = useState("");
  const [reference, setReference] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const outstanding = invoice ? Math.max(0, invoice.amount - (invoice.paidAmount || 0)) : 0;

  useEffect(() => {
    if (invoice) {
      setAmount("");
      setReference("");
      setError("");
    }
  }, [invoice]);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!invoice) return;
    const numericAmount = Number(amount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setError("Enter an amount greater than zero.");
      return;
    }
    if (numericAmount > outstanding) {
      setError(`Amount cannot exceed the outstanding balance of ${invoice.currency} ${outstanding.toLocaleString()}.`);
      return;
    }

    setSaving(true);
    setError("");
    try {
      await financeService.recordPayment(invoice.id, numericAmount, reference.trim() || undefined);
      await onSaved();
      toast({ title: "Payment recorded", description: "The ledger update is saved locally and queued to sync." });
      onOpenChange(false);
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : "The payment could not be recorded.";
      setError(message);
      toast({ variant: "destructive", title: "Payment not recorded", description: message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={!!invoice} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-2xl sm:max-w-md">
        <form onSubmit={submit} className="space-y-5">
          <DialogHeader>
            <DialogTitle>Record payment</DialogTitle>
            <DialogDescription>
              {invoice ? `${invoice.currency} ${outstanding.toLocaleString()} remains on invoice ${invoice.id.slice(0, 8)}.` : "Select an invoice."}
            </DialogDescription>
          </DialogHeader>
          {invoice?.paymentHistory?.length ? (
            <section aria-label="Payment history" className="max-h-36 space-y-2 overflow-y-auto rounded-xl bg-muted/50 p-3">
              <h3 className="text-xs font-semibold text-muted-foreground">Payment history</h3>
              {[...invoice.paymentHistory].reverse().map((payment) => (
                <div key={payment.id} className="flex items-start justify-between gap-3 text-xs">
                  <div className="min-w-0">
                    <p className="font-medium">{payment.reference || "Payment recorded"}</p>
                    <p className="text-muted-foreground">
                      {new Date(payment.recordedAt).toLocaleString()} · Staff {payment.recordedBy}
                    </p>
                  </div>
                  <span className="shrink-0 font-semibold">{invoice.currency} {payment.amount.toLocaleString()}</span>
                </div>
              ))}
            </section>
          ) : null}
          <div className="space-y-2">
            <Label htmlFor="ledger-payment-amount">Payment amount ({invoice?.currency || ""})</Label>
            <Input
              id="ledger-payment-amount"
              type="number"
              inputMode="decimal"
              min="0.01"
              max={outstanding}
              step="0.01"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="ledger-payment-reference">Payment reference <span className="text-muted-foreground">(optional)</span></Label>
            <Input id="ledger-payment-reference" value={reference} onChange={(event) => setReference(event.target.value)} maxLength={120} />
          </div>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <DialogFooter>
            <Button type="button" variant="outline" className="rounded-full" onClick={() => onOpenChange(false)} disabled={saving}>Cancel</Button>
            <Button type="submit" className="rounded-full" disabled={saving || !invoice || outstanding <= 0}>
              {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Save payment
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
