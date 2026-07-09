"use client";

import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const filters = ["United Kingdom", "Canada", "January Intake", "Low Tuition", "Scholarship Open"];

export function ProgramFinder() {
  return (
    <section className="rounded-[32px] bg-[#FFFBFE] p-5 ring-1 ring-[#E7E0EC]">
      <div className="mb-5">
        <h2 className="text-xl font-semibold tracking-tight text-slate-950">Program Finder & Institution Hub</h2>
        <p className="mt-1 text-sm text-slate-500">Search universities, intakes, tuition bands, and programme availability.</p>
      </div>

      <div className="flex min-h-14 items-center rounded-full bg-[#F7F2FA] px-4">
        <Search className="mr-3 h-5 w-5 text-slate-400" />
        <Input
          placeholder="Search by institution, program, country, or intake..."
          className="border-0 bg-transparent px-0 shadow-none focus-visible:ring-0"
        />
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {filters.map((filter) => (
          <Button key={filter} type="button" variant="ghost" className="rounded-full bg-[#F7F2FA] px-4 text-slate-700 hover:bg-[#EADDFF] hover:text-[#21005D]">
            {filter}
          </Button>
        ))}
      </div>
    </section>
  );
}
