"use client";

import { useState, useMemo, useCallback } from "react";
import { useStudents } from "@/hooks/useStudents";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { DataTable } from "./data-table";
import { getColumns, type ApplicationWithStudentInfo } from "./columns";
import { EditApplicationDialog } from "./EditApplicationDialog";
import { DeleteApplicationDialog } from "./DeleteApplicationDialog";
import { useUIStore } from "@/store/useUIStore";
import type { Application } from "@/lib/types";

export default function AdmissionsManagementPage() {
  const { students, updateStudent } = useStudents();
  const { toast } = useToast();
  const openModal = useUIStore((state) => state.openModal);

  const [editingApplication, setEditingApplication] = useState<ApplicationWithStudentInfo | null>(null);
  const [deletingApplication, setDeletingApplication] = useState<ApplicationWithStudentInfo | null>(null);

  const applications = useMemo((): ApplicationWithStudentInfo[] => {
    if (!students) return [];
    return students.flatMap(student =>
      (student.applications || []).map(app => ({
        ...app,
        studentId: student.id,
        studentName: student.name,
        studentEmail: student.email,
      }))
    );
  }, [students]);

  const handleUpdateApplication = async (studentId: string, updatedApp: Application) => {
    const student = students.find(s => s.id === studentId);
    if (!student || !student.applications) return;

    const updatedApplications = student.applications.map(app =>
      app.id === updatedApp.id ? updatedApp : app
    );

    await updateStudent(studentId, { applications: updatedApplications });
    setEditingApplication(null);
    toast({ title: "Application Updated", description: `Application for ${student.name} has been updated.` });
  };

  const handleDeleteApplication = async () => {
    if (!deletingApplication) return;

    const { studentId, id: appId, studentName } = deletingApplication;
    const student = students.find(s => s.id === studentId);
    if (!student || !student.applications) return;

    const updatedApplications = student.applications.filter(app => app.id !== appId);
    await updateStudent(studentId, { applications: updatedApplications });

    setDeletingApplication(null);
    toast({ title: "Application Deleted", description: `Application for ${studentName} has been deleted.` });
  };

  const columns = useMemo(() => getColumns(setEditingApplication, setDeletingApplication), []);

  return (
    <div className="p-4 md:p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-medium tracking-tight">Admissions Management</h1>
          <p className="text-muted-foreground">View, filter, and manage all student applications.</p>
        </div>
        <Button onClick={() => openModal('create-application')} className="rounded-full shadow-md gap-2 pl-4 pr-5 h-11 bg-primary text-on-primary">
          <Plus className="w-5 h-5" />
          New Application
        </Button>
      </div>

      <DataTable columns={columns} data={applications} />

      <EditApplicationDialog application={editingApplication} isOpen={!!editingApplication} onClose={() => setEditingApplication(null)} onUpdate={handleUpdateApplication} />
      <DeleteApplicationDialog application={deletingApplication} isOpen={!!deletingApplication} onClose={() => setDeletingApplication(null)} onConfirm={handleDeleteApplication} />
    </div>
  );
}