"use client";

import { useMemo, useState } from "react";
import { CheckCircle2, Landmark, Pencil, Plus, Star, Trash2, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  MaterialPopUpCard,
  MaterialPopUpCardBody,
  MaterialPopUpCardContent,
  MaterialPopUpCardDescription,
  MaterialPopUpCardFooter,
  MaterialPopUpCardHeader,
  MaterialPopUpCardTitle,
} from "@/components/ui/material-pop-up-card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";

interface BankAccount {
  id: string;
  bankName: string;
  accountName: string;
  accountNumber: string;
  currency: string;
  branch: string;
  isDefault: boolean;
  status: "Active" | "Draft";
}

interface ManageBankAccountsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const initialBankAccounts: BankAccount[] = [
  {
    id: "bank_zenith_ngn",
    bankName: "Zenith Bank",
    accountName: "Basechan International Ltd",
    accountNumber: "0123456789",
    currency: "NGN",
    branch: "Lagos",
    isDefault: true,
    status: "Active",
  },
  {
    id: "bank_gt_usd",
    bankName: "GTBank",
    accountName: "Basechan International Ltd",
    accountNumber: "9876543210",
    currency: "USD",
    branch: "Victoria Island",
    isDefault: false,
    status: "Active",
  },
  {
    id: "bank_sterling_gbp",
    bankName: "Sterling Bank",
    accountName: "Basechan Student Services",
    accountNumber: "1122334455",
    currency: "GBP",
    branch: "Abuja",
    isDefault: false,
    status: "Draft",
  },
];

const emptyForm = {
  bankName: "",
  accountName: "",
  accountNumber: "",
  currency: "NGN",
  branch: "",
};

function createAccountId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }

  return `bank_${Date.now()}`;
}

export function ManageBankAccountsDialog({ open, onOpenChange }: ManageBankAccountsDialogProps) {
  const [accounts, setAccounts] = useState<BankAccount[]>(initialBankAccounts);
  const [isAdding, setIsAdding] = useState(false);
  const [form, setForm] = useState(emptyForm);

  const activeCount = useMemo(
    () => accounts.filter((account) => account.status === "Active").length,
    [accounts]
  );

  const canAdd =
    form.bankName.trim() &&
    form.accountName.trim() &&
    form.accountNumber.trim() &&
    form.currency.trim();

  const updateForm = (key: keyof typeof emptyForm, value: string) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const handleAddAccount = () => {
    if (!canAdd) return;

    const nextAccount: BankAccount = {
      id: createAccountId(),
      bankName: form.bankName.trim(),
      accountName: form.accountName.trim(),
      accountNumber: form.accountNumber.trim(),
      currency: form.currency.trim().toUpperCase(),
      branch: form.branch.trim() || "Unassigned",
      isDefault: accounts.length === 0,
      status: "Active",
    };

    setAccounts((current) => [...current, nextAccount]);
    setForm(emptyForm);
    setIsAdding(false);
  };

  const handleSetDefault = (accountId: string) => {
    setAccounts((current) =>
      current.map((account) => ({
        ...account,
        isDefault: account.id === accountId,
      }))
    );
  };

  const handleRemove = (accountId: string) => {
    setAccounts((current) => {
      const next = current.filter((account) => account.id !== accountId);
      if (next.some((account) => account.isDefault) || next.length === 0) return next;
      return next.map((account, index) => ({ ...account, isDefault: index === 0 }));
    });
  };

  return (
    <MaterialPopUpCard open={open} onOpenChange={onOpenChange}>
      <MaterialPopUpCardContent size="xl" className="max-h-[88vh]">
        <MaterialPopUpCardHeader className="bg-[#FFF8E6] pr-16">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-[22px] bg-[#F8E6B8] text-[#725B00]">
            <Landmark className="h-6 w-6" />
          </div>
          <MaterialPopUpCardTitle>Bank Accounts</MaterialPopUpCardTitle>
          <MaterialPopUpCardDescription>
            Manage settlement accounts, default payout routing, and account readiness from one pop-up card.
          </MaterialPopUpCardDescription>
        </MaterialPopUpCardHeader>

        <MaterialPopUpCardBody className="relative max-h-[62vh] bg-[#FFFBFE] pb-24">
          <div className="mb-5 grid gap-3 sm:grid-cols-3">
            <div className="rounded-[24px] bg-[#F7F2FA] p-4">
              <p className="text-xs font-medium text-slate-500">Accounts</p>
              <p className="mt-1 text-2xl font-semibold text-slate-950">{accounts.length}</p>
            </div>
            <div className="rounded-[24px] bg-[#EFF5EF] p-4">
              <p className="text-xs font-medium text-slate-500">Active</p>
              <p className="mt-1 text-2xl font-semibold text-slate-950">{activeCount}</p>
            </div>
            <div className="rounded-[24px] bg-[#FFF8E6] p-4">
              <p className="text-xs font-medium text-slate-500">Default</p>
              <p className="mt-1 truncate text-lg font-semibold text-slate-950">
                {accounts.find((account) => account.isDefault)?.currency ?? "None"}
              </p>
            </div>
          </div>

          {isAdding && (
            <div className="mb-5 rounded-[28px] bg-[#F7F2FA] p-4 ring-1 ring-[#E7E0EC]">
              <div className="mb-4 flex items-center justify-between gap-3">
                <div>
                  <h3 className="font-semibold text-slate-950">Add bank account</h3>
                  <p className="text-sm text-slate-500">Create a local shell record for finance setup.</p>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="rounded-full"
                  onClick={() => setIsAdding(false)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="bank-name">Bank name</Label>
                  <Input
                    id="bank-name"
                    value={form.bankName}
                    onChange={(event) => updateForm("bankName", event.target.value)}
                    className="h-11 rounded-full bg-white"
                    placeholder="Access Bank"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="account-name">Account name</Label>
                  <Input
                    id="account-name"
                    value={form.accountName}
                    onChange={(event) => updateForm("accountName", event.target.value)}
                    className="h-11 rounded-full bg-white"
                    placeholder="Basechan International Ltd"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="account-number">Account number</Label>
                  <Input
                    id="account-number"
                    value={form.accountNumber}
                    onChange={(event) => updateForm("accountNumber", event.target.value)}
                    className="h-11 rounded-full bg-white"
                    placeholder="0000000000"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label htmlFor="account-currency">Currency</Label>
                    <Input
                      id="account-currency"
                      value={form.currency}
                      onChange={(event) => updateForm("currency", event.target.value)}
                      className="h-11 rounded-full bg-white"
                      placeholder="NGN"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="account-branch">Branch</Label>
                    <Input
                      id="account-branch"
                      value={form.branch}
                      onChange={(event) => updateForm("branch", event.target.value)}
                      className="h-11 rounded-full bg-white"
                      placeholder="Lagos"
                    />
                  </div>
                </div>
              </div>

              <div className="mt-4 flex justify-end">
                <Button
                  type="button"
                  onClick={handleAddAccount}
                  disabled={!canAdd}
                  className="h-11 rounded-full bg-[#4F378B] px-6 text-white hover:bg-[#3D286F]"
                >
                  <Plus className="h-4 w-4" />
                  Add account
                </Button>
              </div>
            </div>
          )}

          <div className="overflow-hidden rounded-[28px] bg-white ring-1 ring-slate-200/70">
            <Table>
              <TableHeader className="bg-slate-50">
                <TableRow className="border-slate-100 hover:bg-slate-50">
                  <TableHead className="px-5 text-xs font-semibold text-slate-500">Bank</TableHead>
                  <TableHead className="text-xs font-semibold text-slate-500">Account</TableHead>
                  <TableHead className="text-xs font-semibold text-slate-500">Currency</TableHead>
                  <TableHead className="text-xs font-semibold text-slate-500">Status</TableHead>
                  <TableHead className="text-right text-xs font-semibold text-slate-500">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {accounts.map((account) => (
                  <TableRow key={account.id} className="border-slate-100 hover:bg-[#F7F2FA]/70">
                    <TableCell className="px-5">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FFF8E6] text-[#725B00]">
                          <Landmark className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="font-semibold text-slate-900">{account.bankName}</p>
                          <p className="text-xs text-slate-500">{account.branch}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <p className="font-medium text-slate-900">{account.accountName}</p>
                      <p className="text-xs text-slate-500">{account.accountNumber}</p>
                    </TableCell>
                    <TableCell>
                      <Badge className="rounded-full border-0 bg-[#EADDFF] px-3 py-1 text-[#4F378B]">
                        {account.currency}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge
                          className={cn(
                            "rounded-full border-0 px-3 py-1",
                            account.status === "Active"
                              ? "bg-[#DDEEDC] text-[#2D6A3E]"
                              : "bg-slate-100 text-slate-600"
                          )}
                        >
                          {account.status}
                        </Badge>
                        {account.isDefault && (
                          <Badge className="rounded-full border-0 bg-[#F8E6B8] px-3 py-1 text-[#725B00]">
                            <Star className="mr-1 h-3 w-3" />
                            Default
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="rounded-full hover:bg-[#EADDFF]"
                          onClick={() => handleSetDefault(account.id)}
                        >
                          <CheckCircle2 className="h-4 w-4" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="rounded-full hover:bg-slate-100"
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="rounded-full text-red-600 hover:bg-red-50 hover:text-red-700"
                          onClick={() => handleRemove(account.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <Button
            type="button"
            onClick={() => setIsAdding(true)}
            className="absolute bottom-5 right-6 h-14 w-14 rounded-full bg-[#4F378B] p-0 text-white shadow-[0_8px_24px_rgba(79,55,139,0.24)] hover:bg-[#3D286F]"
          >
            <Plus className="h-6 w-6" />
            <span className="sr-only">Add bank account</span>
          </Button>
        </MaterialPopUpCardBody>

        <MaterialPopUpCardFooter className="bg-[#FFFBFE]">
          <Button
            type="button"
            variant="ghost"
            className="rounded-full"
            onClick={() => onOpenChange(false)}
          >
            Close
          </Button>
        </MaterialPopUpCardFooter>
      </MaterialPopUpCardContent>
    </MaterialPopUpCard>
  );
}
