"use client";

import { useState, useEffect } from "react";
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Link2, Copy, Check, ShieldAlert, Power, Calendar } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { AGENCY_ID } from "@/lib/agency";

interface TrackingTabContentProps {
  studentId: string;
  agencyId: string;
}

export function TrackingTabContent({ studentId, agencyId }: TrackingTabContentProps) {
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [toggling, setToggling] = useState(false);
  const [copied, setCopied] = useState(false);

  const [activeLink, setActiveLink] = useState<string | null>(null);
  const [tokenId, setTokenId] = useState<string | null>(null);
  const [expiresAt, setExpiresAt] = useState<number | null>(null);
  const [isActive, setIsActive] = useState(false);
  const [expiryDays, setExpiryDays] = useState("30");

  const { toast } = useToast();

  const fetchActiveTrackingToken = async () => {
    setLoading(true);
    try {
      const q = query(
        collection(db, "tracking_tokens"),
        where("studentId", "==", studentId),
        where("active", "==", true)
      );
      const snap = await getDocs(q);
      if (!snap.empty) {
        const docData = snap.docs[0].data();
        setTokenId(snap.docs[0].id);
        setExpiresAt(docData.expiresAt);
        setIsActive(docData.active);
        setActiveLink(`${window.location.origin}/track/${snap.docs[0].id}`);
      } else {
        setActiveLink(null);
        setTokenId(null);
        setExpiresAt(null);
        setIsActive(false);
      }
    } catch (e) {
      console.error("Fetch tracking token err:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (studentId) {
      fetchActiveTrackingToken();
    }
  }, [studentId]);

  const generateLink = async () => {
    setGenerating(true);
    try {
      // Deactivate existing tokens for this student
      const tokensRef = collection(db, "tracking_tokens");
      const q = query(tokensRef, where("studentId", "==", studentId), where("active", "==", true));
      const activeTokensSnap = await getDocs(q);

      const { doc: firestoreDoc, setDoc, updateDoc } = await import("firebase/firestore");

      const deactivatePromises = activeTokensSnap.docs.map(tokenDoc =>
        updateDoc(firestoreDoc(db, "tracking_tokens", tokenDoc.id), { active: false })
      );
      await Promise.all(deactivatePromises);

      const tokenId = crypto.randomUUID();
      const now = Date.now();
      const expiresAt = now + parseInt(expiryDays) * 24 * 60 * 60 * 1000;

      await setDoc(firestoreDoc(db, "tracking_tokens", tokenId), {
        id: tokenId,
        studentId,
        agencyId: agencyId || AGENCY_ID,
        createdAt: now,
        expiresAt,
        active: true,
      });

      const trackingUrl = `${window.location.origin}/track/${tokenId}`;
      setActiveLink(trackingUrl);
      setTokenId(tokenId);
      setExpiresAt(expiresAt);
      setIsActive(true);
      toast({ title: "Link Created", description: "Secure tracking link generated successfully." });
    } catch (e: any) {
      toast({ variant: "destructive", title: "Protocol Fault", description: e.message });
    } finally {
      setGenerating(false);
    }
  };

  const toggleLinkStatus = async () => {
    if (!tokenId) return;
    setToggling(true);
    try {
      const { doc: firestoreDoc, updateDoc } = await import("firebase/firestore");
      await updateDoc(firestoreDoc(db, "tracking_tokens", tokenId), { active: false });
      setIsActive(false);
      setActiveLink(null);
      setTokenId(null);
      setExpiresAt(null);
      toast({ title: "Link Disabled", description: "The student tracking link has been instantly revoked." });
    } catch (e: any) {
      toast({ variant: "destructive", title: "Action Denied", description: e.message });
    } finally {
      setToggling(false);
    }
  };

  const copyToClipboard = () => {
    if (!activeLink) return;
    navigator.clipboard.writeText(activeLink);
    setCopied(true);
    toast({ title: "Copied", description: "Tracking URL copied to clipboard." });
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return (
      <div className="py-12 flex justify-center items-center">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <Card className="border border-white/40 dark:border-white/10 bg-white/50 dark:bg-black/10 backdrop-blur-md rounded-2xl shadow-sm overflow-hidden animate-in fade-in zoom-in-95 duration-300">
      <CardHeader className="bg-muted/10 pb-4 border-b border-slate-100 dark:border-white/5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <CardTitle className="text-sm font-black uppercase tracking-widest text-slate-900 dark:text-white flex items-center gap-2">
              <Link2 className="w-4 h-4 text-primary" /> Secure Tracking Protocol
            </CardTitle>
            <CardDescription className="text-[10px] font-bold uppercase mt-1">
              Replace traditional login credentials with ex-pirable, read-only tracking links.
            </CardDescription>
          </div>
          {isActive && expiresAt && expiresAt > Date.now() ? (
            <Badge className="bg-green-500/10 text-green-700 dark:text-green-300 border-none font-black uppercase text-[9px] w-fit px-3 py-1">
              Active Access
            </Badge>
          ) : (
            <Badge variant="outline" className="text-slate-400 font-black uppercase text-[9px] w-fit px-3 py-1">
              No Active Link
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="pt-6 space-y-6">
        {activeLink && isActive ? (
          <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2">
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-black/30 border border-slate-100 dark:border-white/5 flex items-center justify-between gap-4">
              <div className="min-w-0 flex-1">
                <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground mb-1">Shareable tracking url</p>
                <p className="text-xs font-mono font-bold truncate text-primary select-all">{activeLink}</p>
              </div>
              <Button
                onClick={copyToClipboard}
                variant="outline"
                size="icon"
                className="rounded-xl bg-white dark:bg-slate-800 shadow-sm shrink-0 border-slate-200"
              >
                {copied ? <Check className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4" />}
              </Button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 p-2">
              <div className="flex items-center gap-2 text-muted-foreground text-[10px] font-black uppercase tracking-widest">
                <Calendar className="w-4 h-4 text-slate-400" />
                Expires: {new Date(expiresAt!).toLocaleDateString(undefined, { dateStyle: 'medium' })}
              </div>
              <Button
                onClick={toggleLinkStatus}
                disabled={toggling}
                variant="destructive"
                className="font-black uppercase text-[10px] tracking-widest h-10 px-4 rounded-xl gap-2 shadow-sm"
              >
                {toggling ? <Loader2 className="w-4 h-4 animate-spin" /> : <Power className="w-4 h-4" />}
                Revoke Link Instantly
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4 py-2 animate-in fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="flex-1 space-y-1.5">
                <label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">Access expiration timeline</label>
                <Select value={expiryDays} onValueChange={setExpiryDays}>
                  <SelectTrigger className="h-12 border-slate-200 font-black uppercase text-[10px] rounded-xl bg-white dark:bg-slate-900">
                    <SelectValue placeholder="Choose expiration period..." />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl">
                    <SelectItem value="7" className="font-black uppercase text-[10px]">7 Days (Short-term Audit)</SelectItem>
                    <SelectItem value="30" className="font-black uppercase text-[10px]">30 Days (Standard Cycle)</SelectItem>
                    <SelectItem value="90" className="font-black uppercase text-[10px]">90 Days (Full Intake Phase)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button
                onClick={generateLink}
                disabled={generating}
                className="sm:mt-5 font-black uppercase text-[10px] tracking-widest h-12 px-6 rounded-xl gap-2 shadow-lg bg-primary shrink-0 text-white"
              >
                {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Link2 className="w-4 h-4" />}
                Generate Tracking Link
              </Button>
            </div>

            <div className="p-3 bg-amber-500/5 rounded-xl border border-amber-500/10 flex items-start gap-3">
              <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <p className="text-[10px] font-medium text-amber-700 dark:text-amber-400 uppercase tracking-wide leading-relaxed">
                Generating a new link automatically deactivates any previous tracking URLs for this specific student. Ensure the candidate receives the freshly minted token key.
              </p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
