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
  Plus,
  Mail,
  ShieldAlert
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { dbOps } from "@/lib/db";

export default function SettingsPage() {
  const { toast } = useToast();
  const [isSyncing, setIsSyncing] = useState(false);
  const [staff] = useState([
    { id: '1', name: 'Authorized Admin', email: 'admin@bsihub.com', role: 'SuperAdmin', status: 'Active' },
    { id: '2', name: 'Lagos Counselor', email: 'counselor1@bsihub.com', role: 'Counselor', status: 'Active' },
    { id: '3', name: 'Abuja Admissions', email: 'staff@bsihub.com', role: 'Admin', status: 'Active' },
  ]);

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

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Agency Control Center</h1>
          <p className="text-muted-foreground">Manage organization profile, pipeline architecture, and security nodes.</p>
        </div>
        <div className="flex items-center gap-2">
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
          <TabsTrigger value="security" className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent rounded-none px-0 h-full font-bold uppercase text-[10px] tracking-widest">Personnel Command</TabsTrigger>
          <TabsTrigger value="data" className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent rounded-none px-0 h-full font-bold uppercase text-[10px] tracking-widest">Data Transmission</TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="space-y-6 mt-0">
          <Card className="border-none shadow-sm">
            <CardHeader className="bg-slate-50/50 rounded-t-lg">
              <CardTitle className="flex items-center gap-2 text-md">
                <Building2 className="w-5 h-5 text-primary" />
                Organization Dossier
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6 pt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label className="text-[10px] uppercase font-black tracking-widest">Agency Name</Label>
                  <Input defaultValue="Basechan International CRM" className="h-11" />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] uppercase font-black tracking-widest">Contact Email</Label>
                  <Input defaultValue="admin@bsihub.com" className="h-11" />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security" className="space-y-6 mt-0">
          <Card className="border-none shadow-sm">
            <CardHeader className="bg-slate-50/50 rounded-t-lg flex flex-row items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2 text-md">
                  <Shield className="w-5 h-5 text-primary" />
                  Staff Authorization Terminal
                </CardTitle>
                <CardDescription className="text-[10px] uppercase font-bold tracking-tight">Manage agency personnel and security tokens.</CardDescription>
              </div>
              <Button size="sm" className="gap-2 text-[10px] font-black uppercase">
                <Plus className="w-3 h-3" />
                Invite Staff
              </Button>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="space-y-3">
                {staff.map((user) => (
                  <div key={user.id} className="flex items-center justify-between p-4 border rounded-2xl hover:bg-slate-50 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                        <User className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-900">{user.name}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="outline" className="text-[9px] font-black uppercase tracking-tighter bg-white">{user.role}</Badge>
                          <span className="text-[10px] text-muted-foreground">{user.email}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className="bg-green-100 text-green-700 hover:bg-green-100 border-none text-[9px] uppercase font-black">Active</Badge>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400">
                        <ShieldAlert className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="data" className="space-y-6 mt-0">
          <Card className="border-none shadow-sm">
            <CardHeader className="bg-slate-50/50 rounded-t-lg">
              <CardTitle className="flex items-center gap-2 text-md">
                <Download className="w-5 h-5 text-primary" />
                Data Custody & Export
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-6">
              <div className="p-6 border rounded-2xl bg-primary/5 border-primary/10">
                <h4 className="text-sm font-black text-primary mb-2 uppercase tracking-wide">Full Agency Manifest Export</h4>
                <p className="text-xs text-slate-600 mb-6 leading-relaxed">
                  Generate a high-fidelity JSON manifest containing all student dossiers, task histories, and interaction logs. Suitable for authorized auditing and disaster recovery.
                </p>
                <Button className="bg-primary hover:bg-primary/90 font-black uppercase text-[10px] tracking-widest px-8" onClick={handleExportData}>
                  Initialize Export Sequence
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

import { User } from "lucide-react";
