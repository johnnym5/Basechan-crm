"use client";

import { useState, useMemo } from "react";
import { 
  Send, 
  ShieldCheck, 
  Users, 
  MessageSquare, 
  Phone, 
  Mail, 
  Search,
  MoreVertical,
  Plus,
  BookMarked,
  Info,
  CheckCheck,
  UserCircle,
  RefreshCw
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { useMessages } from "@/hooks/useMessages";
import { useAuth } from "@/context/AuthContext";
import { useStudents } from "@/hooks/useStudents";
import { StudentConversationsWorkspace } from "@/components/student-portal/StudentConversationsWorkspace";
import { Loader2 } from "lucide-react";
import { useLinkedPortalStudents } from "@/hooks/useLinkedPortalStudents";
import { PortalStudentPicker } from "@/components/student-portal/PortalStudentPicker";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel
} from "@/components/ui/dropdown-menu";

const MESSAGE_TEMPLATES = [
  { id: 1, title: "Doc Request", text: "Hello! We are currently missing your Passport Copy for your application. Please upload it to the vault." },
  { id: 2, title: "Offer Update", text: "Great news! Your application at [University] has been updated to 'Conditional Offer'." },
  { id: 3, title: "IHS Payment", text: "Please ensure your IHS payment is completed before your biometrics appointment." },
  { id: 4, title: "Welcome Note", text: "Welcome to Basechan International! I will be your primary counselor throughout your academic journey." }
];

/**
 * Advanced Communication Hub
 * Multi-thread inbox for internal collaboration and student engagement.
 */
function StaffChatWorkspace() {
  const [activeTab, setActiveTab] = useState<'internal' | 'students'>('internal');
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [activeChannel, setActiveChannel] = useState<'In-App' | 'WhatsApp' | 'Email'>('In-App');
  
  const { messages: internalMessages, loading: internalLoading, sendMessage: sendInternal } = useMessages(undefined, 'staff-internal');
  const { messages: studentMessages, loading: studentLoading, sendMessage: sendStudent } = useMessages(selectedStudentId || undefined, 'student-staff');
  
  const { students } = useStudents();
  const { profile } = useAuth();
  const [inputText, setInputText] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const activeMessages = activeTab === 'internal' ? internalMessages : studentMessages;
  const activeLoading = activeTab === 'internal' ? internalLoading : studentLoading;

  const filteredStudents = useMemo(() => {
    return students.filter(s => s.name.toLowerCase().includes(searchQuery.toLowerCase())).slice(0, 10);
  }, [students, searchQuery]);

  const handleSend = async () => {
    if (!inputText.trim()) return;
    if (activeTab === 'internal') {
      const result = await sendInternal(inputText, activeChannel);
      if (!result.success) return;
    } else if (selectedStudentId) {
      const result = await sendStudent(inputText, activeChannel);
      if (!result.success) return;
    } else {
      return;
    }
    setInputText("");
  };

  const applyTemplate = (text: string) => {
    const student = students.find(s => s.id === selectedStudentId);
    let processedText = text;
    if (student) {
      processedText = text.replace('[University]', student.university || 'your chosen institution');
    }
    setInputText(processedText);
  };

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'superadmin': return 'bg-red-100 text-red-700';
      case 'admin': return 'bg-blue-100 text-blue-700';
      case 'counselor': return 'bg-green-100 text-green-700';
      default: return 'bg-slate-100 text-slate-700';
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black tracking-tighter text-foreground uppercase flex items-center gap-3">
            <MessageSquare className="w-7 h-7 text-primary" />
            Communication Hub
          </h1>
          <p className="text-muted-foreground text-xs font-bold uppercase tracking-widest mt-1">Unified Message Portal for Students & Staff.</p>
        </div>
        <Badge variant="outline" className="gap-2 px-3 py-1 text-[10px] font-black uppercase tracking-widest bg-card border-primary/20">
          <ShieldCheck className="w-3.5 h-3.5 text-primary" />
          Encrypted Hub Active
        </Badge>
      </div>

      <div className="flex-1 bg-card border rounded-2xl shadow-xl overflow-hidden flex divide-x">
        {/* Left Sidebar: Thread Navigation */}
        <div className="w-80 flex flex-col bg-muted/10">
          <div className="p-4 border-b space-y-4">
            <div className="flex bg-muted p-1 rounded-xl">
              <button 
                onClick={() => setActiveTab('internal')}
                className={cn(
                  "flex-1 py-2 text-[10px] font-black uppercase rounded-lg transition-all",
                  activeTab === 'internal' ? "bg-background shadow-sm text-primary" : "text-muted-foreground"
                )}
              >
                Internal
              </button>
              <button 
                onClick={() => setActiveTab('students')}
                className={cn(
                  "flex-1 py-2 text-[10px] font-black uppercase rounded-lg transition-all",
                  activeTab === 'students' ? "bg-background shadow-sm text-primary" : "text-muted-foreground"
                )}
              >
                Students
              </button>
            </div>
            
            {activeTab === 'students' && (
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                <Input 
                  placeholder="Search Profiles..." 
                  className="pl-9 h-9 text-[10px] font-bold border-none bg-background shadow-sm"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            )}
          </div>

          <ScrollArea className="flex-1">
            <div className="p-2 space-y-1">
              {activeTab === 'internal' ? (
                <button className="w-full flex items-center gap-3 p-3 rounded-xl bg-primary/5 border border-primary/10 text-left">
                  <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-white shadow-lg">
                    <Users className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-black uppercase text-foreground">Agency General</p>
                    <p className="text-[9px] font-bold text-green-600 uppercase">Staff Channel</p>
                  </div>
                </button>
              ) : (
                filteredStudents.map(student => (
                  <button 
                    key={student.id}
                    onClick={() => setSelectedStudentId(student.id)}
                    className={cn(
                      "w-full flex items-center gap-3 p-3 rounded-xl transition-all text-left",
                      selectedStudentId === student.id ? "bg-background shadow-md border border-border" : "hover:bg-muted/50"
                    )}
                  >
                    <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center text-muted-foreground font-black text-xs">
                      {student.name.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-black uppercase text-foreground truncate">{student.name}</p>
                      <p className="text-[9px] font-bold text-muted-foreground uppercase truncate">{student.status}</p>
                    </div>
                  </button>
                ))
              )}
            </div>
          </ScrollArea>
        </div>

        {/* Main: Active Transmission Node */}
        <div className="flex-1 flex flex-col bg-background">
          <div className="p-4 border-b flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-muted border flex items-center justify-center text-primary">
                {activeTab === 'internal' ? <Users className="w-5 h-5" /> : <UserCircle className="w-5 h-5" />}
              </div>
              <div>
                <p className="text-xs font-black uppercase text-foreground">
                  {activeTab === 'internal' ? 'General Agency Stream' : (students.find(s => s.id === selectedStudentId)?.name || 'Select Student')}
                </p>
                <div className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                  <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest">Active Thread</p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm" className="h-9 gap-2 text-[10px] font-black uppercase border-border" disabled={activeTab === 'students' && !selectedStudentId}>
                    <BookMarked className="w-3.5 h-3.5 text-primary" />
                    Templates
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-64 p-2 rounded-xl">
                  <DropdownMenuLabel className="text-[10px] font-black uppercase text-muted-foreground">Counselor Templates</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  {MESSAGE_TEMPLATES.map(t => (
                    <DropdownMenuItem key={t.id} onClick={() => applyTemplate(t.text)} className="text-[10px] font-black uppercase p-3 rounded-lg cursor-pointer">
                      {t.title}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
              <Button variant="ghost" size="icon" className="h-9 w-9 text-muted-foreground">
                <MoreVertical className="w-4 h-4" />
              </Button>
            </div>
          </div>

          <ScrollArea className="flex-1 p-6">
            <div className="space-y-6">
              {activeLoading ? (
                <div className="flex flex-col items-center justify-center py-20 gap-3">
                  <RefreshCw className="w-8 h-8 text-primary animate-spin" />
                  <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Syncing Stream...</p>
                </div>
              ) : activeMessages.length === 0 ? (
                <div className="py-20 text-center">
                  <div className="w-16 h-16 bg-muted/50 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-dashed">
                    <MessageSquare className="w-8 h-8 text-muted-foreground/20" />
                  </div>
                  <p className="text-xs font-black uppercase tracking-widest text-muted-foreground">Empty Thread</p>
                  <p className="text-[9px] text-muted-foreground/60 uppercase mt-1">Initiate collaboration to establish history.</p>
                </div>
              ) : activeMessages.map((msg) => {
                const isMe = msg.senderId === profile?.uid;
                return (
                  <div key={msg.id} className={cn(
                    "flex flex-col max-w-[70%]",
                    isMe ? "ml-auto items-end" : "items-start"
                  )}>
                    {!isMe && (
                      <div className="flex items-center gap-2 mb-1.5 px-1">
                        <span className="text-[10px] font-black text-foreground uppercase">{msg.senderName}</span>
                        <Badge variant="outline" className={cn("text-[8px] font-black uppercase px-1.5 py-0 border-none", getRoleBadgeColor(msg.senderRole))}>
                          {msg.senderRole}
                        </Badge>
                      </div>
                    )}
                    <div className={cn(
                      "px-4 py-3 rounded-2xl text-sm shadow-sm transition-all hover:shadow-md",
                      isMe 
                        ? "bg-primary text-primary-foreground rounded-tr-none" 
                        : "bg-muted text-foreground rounded-tl-none border border-border"
                    )}>
                      {msg.text}
                    </div>
                    <div className="flex items-center gap-2 mt-1.5 px-1">
                      <span className="text-[9px] text-muted-foreground font-bold uppercase tracking-tighter">
                        {format(msg.timestamp, 'h:mm a')}
                      </span>
                      {isMe && <CheckCheck className="w-3 h-3 text-blue-500" />}
                      <Badge variant="outline" className="text-[7px] font-black uppercase h-3.5 px-1 bg-muted/50 border-none text-muted-foreground">{msg.channel}</Badge>
                    </div>
                  </div>
                );
              })}
            </div>
          </ScrollArea>

          <div className="p-4 border-t bg-muted/10 space-y-4">
            <div className="flex items-center gap-2 px-1">
              {[
                { id: 'In-App', icon: MessageSquare, color: 'text-primary' },
                { id: 'WhatsApp', icon: Phone, color: 'text-green-600' },
                { id: 'Email', icon: Mail, color: 'text-blue-600' },
              ].map(ch => (
                <button 
                  key={ch.id}
                  onClick={() => setActiveChannel(ch.id as any)}
                  disabled={ch.id !== 'In-App'}
                  title={ch.id === 'In-App' ? 'In-app messaging is available' : `${ch.id} delivery is not connected yet`}
                  className={cn(
                    "flex items-center gap-2 px-3 py-1.5 rounded-full text-[9px] font-black uppercase transition-all",
                    activeChannel === ch.id ? "bg-background shadow-sm ring-1 ring-border" : "opacity-40 grayscale",
                    ch.id !== 'In-App' && "cursor-not-allowed"
                  )}
                >
                  <ch.icon className={cn("w-3 h-3", ch.color)} />
                  {ch.id}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-3">
              <Input 
                placeholder={activeTab === 'students' && !selectedStudentId ? "Select a profile to message..." : "Enter authorized message..."} 
                className="h-12 bg-background border-border text-sm font-medium px-4 shadow-inner"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                disabled={activeTab === 'students' && !selectedStudentId}
              />
              <Button 
                size="icon" 
                className="h-12 w-12 rounded-xl shrink-0 shadow-lg shadow-primary/20" 
                onClick={handleSend} 
                disabled={!inputText.trim() || (activeTab === 'students' && !selectedStudentId)}
              >
                <Send className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </div>

        {/* Right Sidebar: Thread Details */}
        {activeTab === 'students' && selectedStudentId && (
          <div className="w-72 bg-muted/5 p-6 space-y-8 animate-in slide-in-from-right-2 duration-300">
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-4">Participant Detail</p>
              <div className="flex flex-col items-center text-center space-y-3 p-4 rounded-2xl bg-card border border-border shadow-sm">
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center text-primary font-black text-xl">
                  {students.find(s => s.id === selectedStudentId)?.name.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <p className="text-sm font-black uppercase text-foreground">{students.find(s => s.id === selectedStudentId)?.name}</p>
                  <p className="text-[10px] font-bold text-muted-foreground uppercase">{students.find(s => s.id === selectedStudentId)?.email}</p>
                </div>
                <Button variant="outline" size="sm" className="w-full h-8 text-[9px] font-black uppercase" asChild>
                  <a href={`/dashboard/leads-management/profile/?id=${selectedStudentId}`}>View Profile</a>
                </Button>
              </div>
            </div>

            <div className="space-y-4">
              <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">System Info</p>
              <div className="space-y-3">
                <div className="flex items-center justify-between text-[10px] font-bold">
                  <span className="text-muted-foreground uppercase">Retention Mode</span>
                  <Badge className="bg-green-100 text-green-700 h-4 px-1.5 border-none font-black text-[8px] uppercase">Active</Badge>
                </div>
                <div className="flex items-center justify-between text-[10px] font-bold">
                  <span className="text-muted-foreground uppercase">Last Interaction</span>
                  <span className="text-foreground uppercase">Today</span>
                </div>
              </div>
            </div>

            <div className="p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800 rounded-xl flex gap-3">
              <Info className="w-4 h-4 text-blue-600 shrink-0" />
              <p className="text-[9px] text-blue-700 dark:text-blue-400 font-bold uppercase leading-relaxed">
                Only in-app delivery is currently connected. Email and WhatsApp are unavailable until their providers are configured.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function MessagesPage() {
  const { trustedIdentity } = useAuth();
  const { linkedStudents, student, selectedStudentId, setSelectedStudentId, loading } = useLinkedPortalStudents();
  const isPortalUser = trustedIdentity?.role === "student" || trustedIdentity?.role === "parent";

  if (!isPortalUser) return <StaffChatWorkspace />;
  if (loading) return <div className="flex min-h-[50vh] items-center justify-center gap-2 text-sm text-slate-500"><Loader2 className="size-4 animate-spin" />Loading your conversation…</div>;
  if (!student) return <div className="mx-auto mt-12 max-w-lg rounded-xl border border-slate-200 bg-white p-8 text-center"><MessageSquare className="mx-auto size-8 text-slate-400" /><h1 className="mt-3 text-lg font-semibold text-slate-900">Student profile not linked</h1><p className="mt-2 text-sm text-slate-600">Your account is not linked to a student record yet. Please contact your adviser.</p></div>;
  return <div className="space-y-4"><PortalStudentPicker students={linkedStudents} value={selectedStudentId} onChange={setSelectedStudentId} /><StudentConversationsWorkspace student={student} /></div>;
}

