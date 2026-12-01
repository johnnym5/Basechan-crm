"use client";

import { useState } from "react";
import {
  Building2,
  CalendarDays,
  FileSignature,
  Home,
  PackageCheck,
  Search,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ProgramFinder } from "./ProgramFinder";

interface ServiceModule {
  id: "programs" | "accommodations" | "webinars" | "contracts" | "inventory";
  title: string;
  description: string;
  icon: LucideIcon;
  tone: string;
  iconTone: string;
  available: boolean;
}

const serviceModules: ServiceModule[] = [
  {
    id: "programs",
    title: "Program Finder & Institution Hub",
    description: "Searchable database for universities, intakes, courses, tuition, and eligibility.",
    icon: Building2,
    tone: "bg-[#F7F2FA]",
    iconTone: "bg-[#EADDFF] text-[#4F378B]",
    available: true,
  },
  {
    id: "accommodations",
    title: "Accommodations",
    description: "Track housing options, requests, arrival dates, and student placement status.",
    icon: Home,
    tone: "bg-[#EFF5EF]",
    iconTone: "bg-[#DDEEDC] text-[#2D6A3E]",
    available: false,
  },
  {
    id: "webinars",
    title: "Webinars",
    description: "Schedule marketing events, open days, partner sessions, and attendance follow-up.",
    icon: CalendarDays,
    tone: "bg-[#EEF6F7]",
    iconTone: "bg-[#D7EEF0] text-[#006A6A]",
    available: false,
  },
  {
    id: "contracts",
    title: "Contract Management",
    description: "Manage SLAs, B2B partner agreements, renewal dates, and compliance checkpoints.",
    icon: FileSignature,
    tone: "bg-[#FFF8E6]",
    iconTone: "bg-[#F8E6B8] text-[#725B00]",
    available: false,
  },
  {
    id: "inventory",
    title: "Inventory & Tickets",
    description: "Monitor physical stock, support queues, assigned owners, and resolution state.",
    icon: PackageCheck,
    tone: "bg-[#FCEEEE]",
    iconTone: "bg-[#FFDAD6] text-[#8C1D18]",
    available: false,
  },
];

function PlaceholderModule({ module }: { module: ServiceModule }) {
  return (
    <section className="rounded-[32px] bg-[#FFFBFE] p-5 ring-1 ring-[#E7E0EC]">
      <div className={cn("mb-4 flex h-14 w-14 items-center justify-center rounded-[24px]", module.iconTone)}>
        <module.icon className="h-6 w-6" />
      </div>
      <h2 className="text-xl font-semibold tracking-tight text-slate-950">{module.title}</h2>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
        This module is planned for a later rollout and is not available yet.
      </p>
    </section>
  );
}

export function ServicesHubLayout() {
  const [activeModuleId, setActiveModuleId] = useState<ServiceModule["id"]>("programs");
  const activeModule = serviceModules.find((module) => module.id === activeModuleId) ?? serviceModules[0];

  return (
    <div className="space-y-5">
      <section className="rounded-[36px] bg-[#FFFBFE] p-6 ring-1 ring-[#E7E0EC] sm:p-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-[#EADDFF] px-4 py-2 text-sm font-semibold text-[#4F378B]">
              <Search className="h-4 w-4" />
              Services & Offerings
            </div>
            <h1 className="text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
              Global Services Hub
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">
              Launch ancillary services, institutional discovery, event operations, and support workflows from one Material control surface.
            </p>
          </div>
        </div>
      </section>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        {serviceModules.map((module) => {
          const Icon = module.icon;
          const active = module.id === activeModuleId;

          return (
            <button
              key={module.id}
              type="button"
              onClick={() => setActiveModuleId(module.id)}
              disabled={!module.available}
              aria-disabled={!module.available}
              className={cn(
                "group relative min-h-[220px] overflow-hidden rounded-[32px] p-5 text-left ring-1 ring-black/5 transition-colors disabled:cursor-not-allowed disabled:opacity-70",
                module.tone,
                active && "ring-2 ring-[#4F378B]/30"
              )}
            >
              <div className="absolute inset-0 bg-white/0 transition-colors group-hover:bg-white/35" />
              <div className="relative z-10 flex h-full flex-col">
                <div className={cn("mb-5 flex h-14 w-14 items-center justify-center rounded-[24px]", module.iconTone)}>
                  <Icon className="h-6 w-6" />
                </div>
                <h2 className="text-lg font-semibold leading-tight text-slate-950">{module.title}</h2>
                <p className="mt-3 text-sm leading-6 text-slate-600">{module.description}</p>
                <span className="mt-auto inline-flex w-fit rounded-full bg-white/70 px-3 py-1 text-xs font-semibold text-slate-700">
                  {module.available ? (active ? "Open" : "Available") : "Planned"}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {activeModule.id === "programs" ? <ProgramFinder /> : <PlaceholderModule module={activeModule} />}
    </div>
  );
}
