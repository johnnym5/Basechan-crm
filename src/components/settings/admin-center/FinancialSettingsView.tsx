"use client";

import {
  BadgeDollarSign,
  Banknote,
  ChevronRight,
  CreditCard,
  Landmark,
  Percent,
  ReceiptText,
  ShieldCheck,
  TicketPercent,
  WalletCards,
  type LucideIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { AdminSettingGroup, AdminSettingItem } from "./AdminCenterLayout";

interface FinancialSettingsViewProps {
  group: AdminSettingGroup;
  onManageItem: (item: AdminSettingItem) => void;
}

const financialIconMap: Record<string, LucideIcon> = {
  "bank-accounts": Landmark,
  "payment-types": CreditCard,
  "invoice-reasons": ReceiptText,
  taxes: Percent,
  budget: WalletCards,
  discounts: BadgeDollarSign,
  vouchers: TicketPercent,
  "voucher-type": ShieldCheck,
  "update-categories": Banknote,
};

const statusMap: Record<string, { label: string; className: string }> = {
  "bank-accounts": {
    label: "Core",
    className: "bg-[#DDEEDC] text-[#2D6A3E]",
  },
  taxes: {
    label: "Review",
    className: "bg-[#F8E6B8] text-[#725B00]",
  },
  vouchers: {
    label: "Active",
    className: "bg-[#EADDFF] text-[#4F378B]",
  },
};

export function FinancialSettingsView({ group, onManageItem }: FinancialSettingsViewProps) {
  return (
    <section className="rounded-[32px] bg-[#FFF8E6] p-4 sm:p-6">
      <div className="mb-6 grid gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="rounded-[28px] bg-white p-5 ring-1 ring-[#F1E5C5]">
          <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-[22px] bg-[#F8E6B8] text-[#725B00]">
            <Landmark className="h-6 w-6" />
          </div>
          <h2 className="text-2xl font-semibold tracking-tight text-slate-950">
            {group.title}
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
            {group.description}
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Badge className="rounded-full border-0 bg-[#F8E6B8] px-3 py-1 text-[#725B00]">
              Bank-ready controls
            </Badge>
            <Badge className="rounded-full border-0 bg-[#DDEEDC] px-3 py-1 text-[#2D6A3E]">
              Local-first shell
            </Badge>
            <Badge className="rounded-full border-0 bg-white px-3 py-1 text-slate-600 ring-1 ring-slate-200">
              {group.items.length} settings
            </Badge>
          </div>
        </div>

        <div className="rounded-[28px] bg-[#2F2A15] p-5 text-white">
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-white/60">
            Finance posture
          </p>
          <p className="mt-4 text-3xl font-semibold">Configured</p>
          <p className="mt-2 text-sm leading-6 text-white/70">
            Use pop-up cards to maintain financial lists while keeping the
            admin context visible behind each operation.
          </p>
        </div>
      </div>

      <div className="grid gap-3 xl:grid-cols-3">
        {group.items.map((item) => {
          const Icon = financialIconMap[item.id] ?? Banknote;
          const status = statusMap[item.id] ?? {
            label: "Manage",
            className: "bg-slate-100 text-slate-600",
          };

          return (
            <article
              key={item.id}
              className={cn(
                "flex min-h-[220px] flex-col justify-between rounded-[28px] bg-white p-5 ring-1 ring-[#F1E5C5] transition",
                "hover:-translate-y-0.5 hover:ring-[#D7C58D]"
              )}
            >
              <div>
                <div className="mb-5 flex items-center justify-between gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-[20px] bg-[#FFF1C2] text-[#725B00]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <Badge className={cn("rounded-full border-0 px-3 py-1", status.className)}>
                    {status.label}
                  </Badge>
                </div>
                <h3 className="text-lg font-semibold text-slate-950">{item.label}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{item.description}</p>
              </div>

              <Button
                type="button"
                variant="outline"
                onClick={() => onManageItem(item)}
                className="mt-6 h-11 justify-between rounded-full border-[#E8D8A8] bg-[#FFF8E6] px-5 text-[#4F4320] hover:bg-[#F8E6B8]"
              >
                Manage
                <ChevronRight className="h-4 w-4" />
              </Button>
            </article>
          );
        })}
      </div>
    </section>
  );
}
