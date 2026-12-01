"use client";

import { useState, useEffect } from "react";
import { useStudents } from "@/hooks/useStudents";
import { attendanceService } from "@/services/firebase/attendanceService";
import { AGENCY_ID } from "@/lib/agency";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { 
  CheckCircle2, 
  XCircle, 
  Clock, 
  AlertTriangle, 
  Calendar as CalendarIcon,
  Search,
  RefreshCw,
  Users,
  ChevronLeft,
  ChevronRight,
  Save
} from "lucide-react";
import { format, startOfDay } from "date-fns";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/context/AuthContext";
import { Card } from "@/components/ui/card";

/**
 * SIS Bulk Attendance Terminal
 */
export default function AttendancePage() {
  const { students, loading: studentsLoading } = useStudents();
  const { profile } = useAuth();
  const { toast } = useToast();
  
  const [date, setDate] = useState<Date>(new Date());
  const [searchQuery, setSearchQuery] = useState("");
  const [attendance, setAttendance] = useState<Record<string, 'Present' | 'Absent' | 'Late' | 'Excused'>>({});
  const [loading, setLoading] = useState(false);

  const startOfSelectedDay = startOfDay(date).getTime();

  useEffect(() => {
    const fetchExisting = async () => {
      setLoading(true);
      try {
        const records = await attendanceService.getAttendanceByDate(startOfSelectedDay);
        const map: Record<string, any> = {};
        records.forEach(r => { map[r.studentId] = r.status; });
        setAttendance(map);
      } finally {
        setLoading(false);
      }
    };
    fetchExisting();
  }, [startOfSelectedDay]);

  const filteredStudents = students.filter(s => 
    s.status === 'Enrolled' && 
    (s.name || "").toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleStatusChange = (studentId: string, status: 'Present' | 'Absent' | 'Late' | 'Excused') => {
    setAttendance(prev => ({ ...prev, [studentId]: status }));
  };

  const handleMarkAll = (status: 'Present' | 'Absent') => {
    const update: Record<string, any> = {};
    filteredStudents.forEach(s => { update[s.id] = status; });
    setAttendance(prev => ({ ...prev, ...update }));
  };

  const saveAttendance = async () => {
    setLoading(true);
    try {
      const promises = Object.entries(attendance).map(([studentId, status]) => 
        attendanceService.markAttendance({
          studentId,
          status,
          date: startOfSelectedDay,
          schoolId: students.find(s => s.id === studentId)?.schoolId || 'default',
          markedById: profile?.uid || 'system',
          agencyId: profile?.agencyId || AGENCY_ID
        })
      );
      await Promise.all(promises);
      toast({ title: "Attendance Synchronized", description: `Record for ${format(date, 'MMM d, yyyy')} has been committed.` });
    } catch (error) {
      toast({ variant: "destructive", title: "Sync Fault", description: "Could not establish connection to the ledger." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tighter text-foreground uppercase flex items-center gap-3">
            <Users className="w-7 h-7 text-primary" />
            Attendance Ledger
          </h1>
          <p className="text-muted-foreground text-xs font-bold uppercase tracking-widest mt-1">Bulk daily marking for enrolled students.</p>
        </div>
        <div className="flex items-center gap-3">
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className="h-11 px-4 gap-2 font-black uppercase text-[10px] tracking-widest border-border bg-input">
                <CalendarIcon className="w-4 h-4" />
                {format(date, 'MMM d, yyyy')}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0 border-none shadow-2xl" align="end">
              <Calendar mode="single" selected={date} onSelect={(d) => d && setDate(d)} initialFocus />
            </PopoverContent>
          </Popover>
          <Button onClick={saveAttendance} disabled={loading || Object.keys(attendance).length === 0} className="h-11 px-6 font-black uppercase text-[10px] tracking-widest gap-2 shadow-lg shadow-primary/20">
            {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Commit Ledger
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-4">
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <div className="relative flex-1 w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input 
                placeholder="Search enrollment list..." 
                className="pl-10 h-11 bg-input border-none rounded-xl text-sm font-bold"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="flex gap-2">
              <Button variant="ghost" size="sm" onClick={() => handleMarkAll('Present')} className="text-[9px] font-black uppercase text-green-600 hover:bg-green-50 px-3">Mark All Present</Button>
              <Button variant="ghost" size="sm" onClick={() => handleMarkAll('Absent')} className="text-[9px] font-black uppercase text-red-600 hover:bg-red-50 px-3">Mark All Absent</Button>
            </div>
          </div>

          <div className="bg-card border rounded-2xl shadow-sm overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/30">
                  <TableHead className="text-[10px] font-black uppercase tracking-widest h-14">Student Name</TableHead>
                  <TableHead className="text-[10px] font-black uppercase tracking-widest h-14">Current Status</TableHead>
                  <TableHead className="text-right text-[10px] font-black uppercase tracking-widest h-14">Marking Command</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {studentsLoading ? (
                  <TableRow><TableCell colSpan={3} className="h-32 text-center"><RefreshCw className="w-5 h-5 animate-spin mx-auto text-primary" /></TableCell></TableRow>
                ) : filteredStudents.length === 0 ? (
                  <TableRow><TableCell colSpan={3} className="h-32 text-center text-[10px] font-black uppercase text-slate-400">No enrolled students identified.</TableCell></TableRow>
                ) : filteredStudents.map((s) => (
                  <TableRow key={s.id} className="hover:bg-muted/10 transition-colors">
                    <TableCell>
                      <p className="text-sm font-black text-foreground uppercase">{s.name}</p>
                      <p className="text-[9px] font-bold text-muted-foreground uppercase">{s.program}</p>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {attendance[s.id] ? (
                          <div className={cn(
                            "px-2 py-0.5 rounded-full text-[8px] font-black uppercase",
                            attendance[s.id] === 'Present' ? "bg-green-100 text-green-700" :
                            attendance[s.id] === 'Absent' ? "bg-red-100 text-red-700" :
                            attendance[s.id] === 'Late' ? "bg-amber-100 text-amber-700" : "bg-blue-100 text-blue-700"
                          )}>
                            {attendance[s.id]}
                          </div>
                        ) : (
                          <span className="text-[8px] font-bold text-slate-300 uppercase">Unmarked</span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1.5">
                        {[
                          { id: 'Present' as const, icon: CheckCircle2, color: 'text-green-600' },
                          { id: 'Absent' as const, icon: XCircle, color: 'text-red-600' },
                          { id: 'Late' as const, icon: Clock, color: 'text-amber-500' },
                          { id: 'Excused' as const, icon: AlertTriangle, color: 'text-blue-500' },
                        ].map(status => (
                          <Button
                            key={status.id}
                            size="icon"
                            variant={attendance[s.id] === status.id ? 'default' : 'ghost'}
                            onClick={() => handleStatusChange(s.id, status.id)}
                            className={cn(
                              "size-9 rounded-xl transition-all",
                              attendance[s.id] === status.id ? "scale-110 shadow-md" : "hover:bg-muted opacity-40 hover:opacity-100"
                            )}
                          >
                            <status.icon className={cn("size-4", attendance[s.id] === status.id ? "text-white" : status.color)} />
                          </Button>
                        ))}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>

        <div className="space-y-6">
          <Card className="border-none shadow-xl bg-slate-900 text-white overflow-hidden relative p-6">
            <div className="absolute top-0 right-0 p-4 opacity-5"><Users className="size-24" /></div>
            <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-primary mb-6">Daily Telemetry</h3>
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-slate-400 uppercase">Total Students</span>
                <span className="text-lg font-black">{filteredStudents.length}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-slate-400 uppercase">Marked Today</span>
                <span className="text-lg font-black text-green-400">{Object.keys(attendance).length}</span>
              </div>
              <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                <div className="h-full bg-primary" style={{ width: `${(Object.keys(attendance).length / (filteredStudents.length || 1)) * 100}%` }} />
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
