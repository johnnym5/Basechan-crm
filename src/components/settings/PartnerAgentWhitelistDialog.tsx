"use client";

import { useEffect, useState } from "react";
import { collection, deleteDoc, doc, onSnapshot, query, setDoc, where } from "firebase/firestore";
import { Building2, Loader2, Plus, Trash2 } from "lucide-react";
import { db } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

interface PartnerEntry { id: string; email: string; organisationName: string; createdAt: number; }

export function PartnerAgentWhitelistDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const { agencyId, user } = useAuth();
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [organisationName, setOrganisationName] = useState("");
  const [entries, setEntries] = useState<PartnerEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open || !agencyId) return;
    setLoading(true);
    const listQuery = query(collection(db, "partnerAgentWhitelist"), where("agencyId", "==", agencyId));
    return onSnapshot(listQuery, (snapshot) => {
      setEntries(snapshot.docs.map((item) => ({ id: item.id, ...item.data() } as PartnerEntry)));
      setLoading(false);
    }, () => {
      setLoading(false);
      toast({ variant: "destructive", title: "Could not load partner access list" });
    });
  }, [open, agencyId, toast]);

  const addEntry = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!agencyId || !user || saving) return;
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail.includes("@") || !organisationName.trim()) return;
    setSaving(true);
    try {
      await setDoc(doc(db, "partnerAgentWhitelist", normalizedEmail), {
        email: normalizedEmail,
        organisationName: organisationName.trim(),
        agencyId,
        role: "agent",
        active: true,
        createdBy: user.uid,
        createdAt: Date.now(),
      });
      setEmail("");
      setOrganisationName("");
      toast({ title: "Partner email added", description: "This address will be classified as a pending agent account when it joins." });
    } catch {
      toast({ variant: "destructive", title: "Could not add partner email", description: "Check your admin access and try again." });
    } finally {
      setSaving(false);
    }
  };

  const removeEntry = async (entry: PartnerEntry) => {
    try {
      await deleteDoc(doc(db, "partnerAgentWhitelist", entry.id));
      toast({ title: "Partner access removed" });
    } catch {
      toast({ variant: "destructive", title: "Could not remove partner access" });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl rounded-3xl">
        <DialogHeader><DialogTitle>Partner agent access</DialogTitle><DialogDescription>Whitelist external agency emails for this organization. New accounts remain pending until trusted access is provisioned.</DialogDescription></DialogHeader>
        <form onSubmit={addEntry} className="grid gap-3 rounded-2xl bg-slate-50 p-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
          <div className="space-y-2"><Label htmlFor="partner-email">Agent email</Label><Input id="partner-email" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="agent@partner.org" /></div>
          <div className="space-y-2"><Label htmlFor="partner-org">Agency name</Label><Input id="partner-org" required value={organisationName} onChange={(event) => setOrganisationName(event.target.value)} placeholder="Partner agency" /></div>
          <Button type="submit" disabled={saving || !agencyId} className="rounded-full"><Plus className="mr-1 size-4" />Add</Button>
        </form>
        <div className="max-h-72 space-y-2 overflow-y-auto">
          {loading ? <div className="flex justify-center py-8"><Loader2 className="size-5 animate-spin text-primary" /></div> : entries.length ? entries.map((entry) => (
            <div key={entry.id} className="flex items-center gap-3 rounded-2xl bg-white px-3 py-3 ring-1 ring-slate-100">
              <span className="flex size-9 items-center justify-center rounded-xl bg-blue-50 text-blue-700"><Building2 className="size-4" /></span>
              <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium text-slate-900">{entry.email}</p><p className="truncate text-xs text-slate-500">{entry.organisationName}</p></div>
              <Button type="button" variant="ghost" size="icon" aria-label={`Remove ${entry.email}`} onClick={() => void removeEntry(entry)}><Trash2 className="size-4 text-red-600" /></Button>
            </div>
          )) : <p className="py-8 text-center text-sm text-slate-500">No partner agent emails added.</p>}
        </div>
      </DialogContent>
    </Dialog>
  );
}
