"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { DataTable } from "./data-table";
import { useLeadColumns, Lead } from "./columns";
import { DeleteLeadDialog } from "@/components/layout/delete-lead-dialog";
import { AssignLeadsModal } from "./AssignLeadsModal";
import { LeadsFloatingActionBar } from "./LeadsFloatingActionBar";
import { Table as ReactTable } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { Plus, Settings2 } from "lucide-react";
import { useLeadStore } from "./useLeadStore";
import { leadService, LeadWithAgent } from "./leadService";
import { useUIStore } from "@/store/useUIStore";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/context/AuthContext";

export default function LeadsManagementPage() {
  const { leads, setLeads, updateLead, deleteLeads } = useLeadStore();
  const [isAssignLeadsOpen, setIsAssignLeadsOpen] = useState(false);
  const [leadsToDelete, setLeadsToDelete] = useState<Lead[]>([]);
  const tableRef = useRef<ReactTable<Lead> | null>(null);
  const { toast } = useToast();
  const { isSuperAdmin, profile } = useAuth();

  const isAdmin = isSuperAdmin || profile?.role === "admin";

  useEffect(() => {
    leadService.getLeads().then(setLeads);
  }, [setLeads]);

  const handleCreateLead = (persistedLead: LeadWithAgent) => {
    setLeads([persistedLead, ...leads]);
  };

  const handleStatusUpdate = async (leadId: string, status: Lead["status"]) => {
    try {
      const updated = await leadService.updateLeadStatus(leadId, status);
      updateLead(leadId, { status });
      toast({ title: "Status Updated", description: `Lead status changed to "${status}".` });
      if (status === "Converted") {
        useUIStore.getState().openModal("convert-lead", { lead: updated });
      }
    } catch (error) {
      toast({ variant: "destructive", title: "Update Failed", description: "Could not update lead status." });
    }
  };

  const handleDeleteLeads = () => {
    const idsToDelete = leadsToDelete.map((lead) => lead.id);
    leadService.batchDeleteLeads(idsToDelete).then(() => {
      deleteLeads(idsToDelete);
      setLeadsToDelete([]);
      tableRef.current?.resetRowSelection();
      toast({ title: "Leads Deleted", description: `${idsToDelete.length} lead(s) have been deleted.` });
    });
  };

  const handleMarkLeadsAs = (leadsToMark: Lead[], status: Lead["status"]) => {
    const leadIds = leadsToMark.map((l) => l.id);
    leadService.batchUpdateLeadStatus(leadIds, status).then(() => {
      leadIds.forEach((id) => updateLead(id, { status }));
      tableRef.current?.resetRowSelection();
      toast({ title: "Status Updated", description: `${leadIds.length} lead(s) marked as ${status}.` });
    });
  };

  const openDeleteConfirmation = useCallback((lead: Lead) => {
    setLeadsToDelete([lead]);
  }, []);

  // Reactive dynamic columns from useSchemaStore hook
  const columns = useLeadColumns(openDeleteConfirmation, handleStatusUpdate, openDeleteConfirmation);

  const selectedRows = tableRef.current?.getFilteredSelectedRowModel().rows || [];

  return (
    <div className="p-4 md:p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-medium tracking-tight">Leads Management</h1>
          <p className="text-muted-foreground text-sm">
            View, filter, and manage all prospective students in the pipeline.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {/* Admin-Only Manage Columns Button */}
          {isAdmin && (
            <Button
              variant="outline"
              size="icon"
              onClick={() => useUIStore.getState().openModal("schema-config")}
              title="Manage Schema Columns"
              className="rounded-full h-11 w-11 border-muted/80 hover:bg-muted/50"
            >
              <Settings2 className="w-5 h-5 text-muted-foreground" />
              <span className="sr-only">Manage Columns</span>
            </Button>
          )}

          <Button
            onClick={() => useUIStore.getState().openModal("add-lead", { onLeadCreate: handleCreateLead })}
            className="rounded-full shadow-md gap-2 pl-4 pr-5 h-11 bg-primary text-on-primary font-medium"
          >
            <Plus className="w-5 h-5" />
            Create Lead
          </Button>
        </div>
      </div>

      <DeleteLeadDialog
        leads={leadsToDelete}
        open={leadsToDelete.length > 0}
        onOpenChange={(isOpen) => !isOpen && setLeadsToDelete([])}
        onConfirm={handleDeleteLeads}
      />

      {isAssignLeadsOpen && (
        <AssignLeadsModal
          isOpen={isAssignLeadsOpen}
          onClose={() => setIsAssignLeadsOpen(false)}
          leadIds={selectedRows.map((r) => r.original.id)}
        />
      )}

      <DataTable
        columns={columns}
        data={leads}
        setTable={(table) => (tableRef.current = table)}
        onStatusUpdate={handleStatusUpdate}
        onDelete={openDeleteConfirmation}
      />

      <LeadsFloatingActionBar
        selectedCount={selectedRows.length}
        selectedLeads={selectedRows.map((r) => r.original)}
        onAssign={() => setIsAssignLeadsOpen(true)}
        onStatusChange={(status) => handleMarkLeadsAs(selectedRows.map((r) => r.original), status)}
        onDelete={() => setLeadsToDelete(selectedRows.map((r) => r.original))}
        onClearSelection={() => tableRef.current?.resetRowSelection()}
      />
    </div>
  );
}
