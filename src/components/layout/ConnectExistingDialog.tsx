"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useStudents } from "@/hooks/useStudents";
import { 
  Search, 
  Link as LinkIcon, 
  Receipt, 
  ListTodo, 
  Plane, 
  ArrowRight,
  UserCircle,
  Loader2
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";
import Link from "next/link";

/**
 * Universal Connection Terminal
 * Identify an existing student profile to link with a specific task or financial record.
 */
export function ConnectExistingDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const { students, updateStudent } = useStudents();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  const filtered = searchQuery.length > 1 
    ? students.filter(s => 
        s.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
        s.email.toLowerCase().includes(searchQuery.toLowerCase())
      ).slice(0, 5)
    : [];

  const handlePromoteToVisa = async () => {
    if (!selectedId) return;
    setLoading(true);
    try {
      await updateStudent(selectedId, { status: 'Accepted' as any });
      toast({ title: "Visa Track Active", description: "Student has been added to the Visa Tracker." });
      onOpenChange(false);
      router.push('/dashboard/visa');
    } finally {
      setLoading(false);
    }
  };

  const handleAddAction = (path: string) => {
    if (!selectedId) return;
    onOpenChange(false);
    router.push(`${path}?studentId=${selectedId}`);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] border-none shadow-2xl">
        <DialogHeader>
          <DialogTitle className="text-lg font-black uppercase tracking-widest flex items-center gap-3">
            <LinkIcon className="w-5 h-5 text-primary" />
            Connect Existing Student
          </DialogTitle>
          <DialogDescription className="text-[10px] font-bold uppercase tracking-widest">
            Search for a student profile to link with a specific task or invoice.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Search by name or email..." 
              className="pl-10 h-12 bg-muted/50 border-none font-bold text-sm focus-visible:ring-primary/20"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            {filtered.map(s => (
              <button 
                key={s.id}
                onClick={() => setSelectedId(s.id)}
                className={cn(
                  "w-full flex items-center justify-between p-4 rounded-xl border transition-all text-left",
                  selectedId === s.id ? "bg-primary border-primary text-white shadow-lg" : "bg-card hover:border-primary/30"
                )}
              >
                <div className="flex items-center gap-3">
                  <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center font-black text-xs", selectedId === s.id ? "bg-white/20" : "bg-primary/10 text-primary")}>
                    {s.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm font-black uppercase">{s.name}</p>
                    <p className={cn("text-[9px] font-bold uppercase", selectedId === s.id ? "text-white/70" : "text-muted-foreground")}>{s.email}</p>
                  </div>
                </div>
                {selectedId === s.id && <ArrowRight className="w-4 h-4" />}
              </button>
            ))}
            {searchQuery.length > 1 && filtered.length === 0 && (
              <p className="text-center py-4 text-[10px] font-black uppercase text-muted-foreground">No matching profiles identified.</p>
            )}
          </div>

          {selectedId && (
            <div className="grid grid-cols-2 gap-3 pt-4 border-t animate-in fade-in slide-in-from-bottom-2">
              <Button variant="outline" className="h-14 flex flex-col gap-1 items-center justify-center rounded-xl" onClick={() => handleAddAction('/dashboard/finance')}>
                <Receipt className="w-4 h-4 text-blue-600" />
                <span className="text-[8px] font-black uppercase">Create Invoice</span>
              </Button>
              <Button variant="outline" className="h-14 flex flex-col gap-1 items-center justify-center rounded-xl" onClick={() => handleAddAction('/dashboard/tasks')}>
                <ListTodo className="w-4 h-4 text-amber-600" />
                <span className="text-[8px] font-black uppercase">Assign Task</span>
              </Button>
              <Button variant="outline" className="h-14 flex flex-col gap-1 items-center justify-center rounded-xl" onClick={handlePromoteToVisa} disabled={loading}>
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plane className="w-4 h-4 text-primary" />}
                <span className="text-[8px] font-black uppercase">Add to Visa Tracker</span>
              </Button>
              <Button variant="outline" className="h-14 flex flex-col gap-1 items-center justify-center rounded-xl" asChild>
                <Link href={`/dashboard/students/profile/?id=${selectedId}`} onClick={() => onOpenChange(false)}>
                  <UserCircle className="w-4 h-4 text-slate-600" />
                  <span className="text-[8px] font-black uppercase">View Profile</span>
                </Link>
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
