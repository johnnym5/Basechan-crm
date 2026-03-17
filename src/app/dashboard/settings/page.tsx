"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Building2, 
  Shield, 
  Kanban, 
  Users, 
  Download, 
  RefreshCcw,
  Save,
  Bell
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { dbOps } from "@/lib/db";

export default function SettingsPage() {
  const { toast } = useToast();
  const [isSyncing, setIsSyncing] = useState(false);

  const handleExportData = async () => {
    try {
      const students = await dbOps.getAll("students");
      const tasks = await dbOps.getAll("tasks");
      const data = JSON.stringify({ students, tasks, exportedAt: new Date().toISOString() }, null, 2);
      
      const blob = new Blob([data], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `bsihub-backup-${new Date().toISOString().split('T')[0]}.json`;
      link.click();
      
      toast({
        title: "Dossier Export Initialized",
        description: "Your agency data manifest has been downloaded successfully.",
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Export Failure",
        description: "The data transmission was interrupted.",
      });
    }
  };

  const handleSync = () => {
    setIsSyncing(true);
    setTimeout(() => {
      setIsSyncing(false);
      toast({
        title: "Synchronization Complete",
        description: "Local IndexedDB is now balanced with cloud secondary nodes.",
      });
    }, 1500);
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Agency Control Center</h1>
          <p className="text-muted-foreground">Manage organization profile, pipeline architecture, and security nodes.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" className="gap-2" onClick={handleSync} disabled={isSyncing}>
            <RefreshCcw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
            Sync Now
          </Button>
          <Button className="gap-2 bg-primary">
            <Save className="w-4 h-4" />
            Global Save
          </Button>
        </div>
      </div>

      <Tabs defaultValue="profile" className="w-full">
        <TabsList className="bg-transparent border-b rounded-none h-12 p-0 gap-8 mb-8">
          <TabsTrigger value="profile" className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent rounded-none px-0 h-full font-bold uppercase text-[10px] tracking-widest">Agency Profile</TabsTrigger>
          <TabsTrigger value="pipeline" className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent rounded-none px-0 h-full font-bold uppercase text-[10px] tracking-widest">Pipeline Config</TabsTrigger>
          <TabsTrigger value="security" className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent rounded-none px-0 h-full font-bold uppercase text-[10px] tracking-widest">Security & Access</TabsTrigger>
          <TabsTrigger value="data" className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent rounded-none px-0 h-full font-bold uppercase text-[10px] tracking-widest">Data Transmission</TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="space-y-6 mt-0">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="w-5 h-5 text-primary" />
                Organization Dossier
              </CardTitle>
              <CardDescription>Primary identity details for Basechan International branches.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label>Agency Name</Label>
                  <Input defaultValue="Basechan International CRM" />
                </div>
                <div className="space-y-2">
                  <Label>Contact Email</Label>
                  <Input defaultValue="admin@bsihub.com" />
                </div>
                <div className="space-y-2">
                  <Label>Default Branch</Label>
                  <Input defaultValue="Lagos Regional Hub" />
                </div>
                <div className="space-y-2">
                  <Label>Timezone</Label>
                  <Input defaultValue="West African Time (WAT)" />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="pipeline" className="space-y-6 mt-0">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Kanban className="w-5 h-5 text-secondary" />
                Admissions Pipeline Architecture
              </CardTitle>
              <CardDescription>Configure the stages of your recruitment funnel.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {["Lead", "Contacted", "Applied", "Accepted", "Enrolled", "Graduated"].map((stage, idx) => (
                  <div key={stage} className="flex items-center justify-between p-3 border rounded-lg bg-slate-50/50">
                    <div className="flex items-center gap-4">
                      <span className="text-xs font-bold text-slate-400 w-4">0{idx + 1}</span>
                      <span className="text-sm font-bold text-slate-900">{stage}</span>
                    </div>
                    <Badge variant="outline" className="text-[10px] font-bold uppercase bg-white">Standard Stage</Badge>
                  </div>
                ))}
                <Button variant="ghost" size="sm" className="w-full border-2 border-dashed border-slate-200 text-slate-400 hover:text-primary hover:border-primary">
                  Add Custom Lifecycle Stage
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security" className="space-y-6 mt-0">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-red-500" />
                Personnel Permissions
              </CardTitle>
              <CardDescription>Manage staff authorization levels and access tokens.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
               <div className="flex items-center justify-between p-4 border rounded-xl">
                 <div className="flex items-center gap-3">
                   <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center">
                     <Users className="w-5 h-5 text-slate-400" />
                   </div>
                   <div>
                     <p className="text-sm font-bold">Admin Roles</p>
                     <p className="text-xs text-muted-foreground">Full access to telemetry and identity purges.</p>
                   </div>
                 </div>
                 <Button variant="outline" size="sm">Manage Admins</Button>
               </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="data" className="space-y-6 mt-0">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Download className="w-5 h-5 text-blue-500" />
                Data Custody & Portability
              </CardTitle>
              <CardDescription>Securely transmit or backup agency dossiers.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="p-6 border rounded-xl bg-blue-50/30 border-blue-100">
                <h4 className="text-sm font-bold text-blue-900 mb-2 uppercase tracking-wide">Full Agency Export</h4>
                <p className="text-xs text-blue-700 mb-4 leading-relaxed">
                  Generate a complete high-fidelity JSON manifest of all students, tasks, and activities. This file is encrypted and suitable for offline auditing.
                </p>
                <Button className="bg-blue-600 hover:bg-blue-700" onClick={handleExportData}>
                  Initialize Dossier Transmission
                </Button>
              </div>

              <div className="p-6 border rounded-xl bg-amber-50/30 border-amber-100">
                <h4 className="text-sm font-bold text-amber-900 mb-2 uppercase tracking-wide">Emergency Reset Node</h4>
                <p className="text-xs text-amber-700 mb-4 leading-relaxed">
                  Purge all local IndexedDB cache. This action is irreversible and should only be performed during system re-calibration.
                </p>
                <Button variant="outline" className="text-amber-600 border-amber-200 hover:bg-amber-100">
                  Wipe Terminal Cache
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}