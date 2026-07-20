"use client";

import { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { DataTable } from "./data-table";
import { getColumns, Lead } from "./columns";
import { EditLeadDialog } from "@/components/layout/edit-lead-dialog";
import { DeleteLeadDialog } from "@/components/layout/delete-lead-dialog";
import { CreateLeadDialog } from "@/components/layout/create-lead-dialog";
import { AssignLeadsModal } from "./AssignLeadsModal";
import { LeadsFloatingActionBar } from "./LeadsFloatingActionBar";
import { Table as ReactTable } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { useLeadStore } from "./useLeadStore";
import { leadService, LeadWithAgent } from "./leadService";
import { useUIStore } from "@/stores/useUIStore";
import { useToast } from "@/hooks/use-toast";


export default function LeadsManagementPage() {
  const { leads, setLeads, updateLead, deleteLeads } = useLeadStore();
  const [isCreateLeadOpen, setIsCreateLeadOpen] = useState(false);
  const [isAssignLeadsOpen, setIsAssignLeadsOpen] = useState(false);
  const [editingLead, setEditingLead] = useState<Lead | null>(null);
  const [leadsToDelete, setLeadsToDelete] = useState<Lead[]>([]);
  const tableRef = useRef<ReactTable<Lead> | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    leadService.getLeads().then(setLeads);
  }, [setLeads]);

  const handleCreateLead = (newLeadData: Omit<LeadWithAgent, 'id'>) => {
    const newLead: LeadWithAgent = {
      id: `LEAD-${String(leads.length + 1).padStart(3, '0')}`,
      ...newLeadData,
    };
    setLeads([newLead, ...leads]);
    toast({ title: "Lead Created", description: `Lead "${newLead.name}" has been successfully created.` });
  };

  const handleUpdateLead = (updatedLead: Lead) => {
    updateLead(updatedLead.id, updatedLead);
    setEditingLead(null);
    toast({ title: "Lead Updated", description: `Lead "${updatedLead.name}" has been successfully updated.` });
  };

  const handleStatusUpdate = async (leadId: string, status: Lead['status']) => {
    try {
      const updated = await leadService.updateLeadStatus(leadId, status);
      updateLead(leadId, { status });
      toast({ title: "Status Updated", description: `Lead status changed to "${status}".` });
      if (status === 'Converted') {
        useUIStore.getState().openModal('convert-lead', { lead: updated });
      }
    } catch (error) {
      toast({ variant: "destructive", title: "Update Failed", description: "Could not update lead status." });
    }
  };

  const handleDeleteLeads = () => {
    const idsToDelete = leadsToDelete.map(lead => lead.id);
    leadService.batchDeleteLeads(idsToDelete).then(() => {
      deleteLeads(idsToDelete);
      setLeadsToDelete([]);
      tableRef.current?.resetRowSelection();
      toast({ title: "Leads Deleted", description: `${idsToDelete.length} lead(s) have been deleted.` });
    });
  };

  const handleMarkLeadsAs = (leadsToMark: Lead[], status: Lead['status']) => {
    const leadIds = leadsToMark.map(l => l.id);
    leadService.batchUpdateLeadStatus(leadIds, status).then(() => {
      leadIds.forEach(id => updateLead(id, { status }));
      tableRef.current?.resetRowSelection();
      toast({ title: "Status Updated", description: `${leadIds.length} lead(s) marked as ${status}.` });
    });
  };

  const openDeleteConfirmation = useCallback((lead: Lead) => {
    setLeadsToDelete([lead]);
  }, []);

  const columns = useMemo(
    () => getColumns(setEditingLead, handleStatusUpdate, openDeleteConfirmation), 
    [handleStatusUpdate, openDeleteConfirmation]);

  const selectedRows = tableRef.current?.getFilteredSelectedRowModel().rows || [];

  return (
    <div className="p-4 md:p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-medium tracking-tight">Leads Management</h1>
          <p className="text-muted-foreground">
            View, filter, and manage all prospective students in the pipeline.
          </p>
        </div>
        <Button onClick={() => setIsCreateLeadOpen(true)} className="rounded-full shadow-md gap-2 pl-4 pr-5 h-11 bg-primary text-on-primary">
          <Plus className="w-5 h-5" />
          Create Lead
        </Button>
      </div>

      <CreateLeadDialog open={isCreateLeadOpen} onOpenChange={setIsCreateLeadOpen} onLeadCreate={handleCreateLead} />
      <EditLeadDialog lead={editingLead} open={!!editingLead} onOpenChange={(isOpen) => !isOpen && setEditingLead(null)} onLeadUpdate={handleUpdateLead} />
      <DeleteLeadDialog leads={leadsToDelete} open={leadsToDelete.length > 0} onOpenChange={(isOpen) => !isOpen && setLeadsToDelete([])} onConfirm={handleDeleteLeads} />
      {isAssignLeadsOpen && (
        <AssignLeadsModal
          isOpen={isAssignLeadsOpen}
          onClose={() => setIsAssignLeadsOpen(false)}
          leadIds={selectedRows.map(r => r.original.id)}
        />
      )}

      <DataTable
        columns={columns}
        data={leads}
        setTable={table => tableRef.current = table}
      />

      <LeadsFloatingActionBar
        selectedCount={selectedRows.length}
        onAssign={() => setIsAssignLeadsOpen(true)}
        onStatusChange={(status) => handleMarkLeadsAs(selectedRows.map(r => r.original), status)}
        onDelete={() => setLeadsToDelete(selectedRows.map(r => r.original))}
        onClearSelection={() => tableRef.current?.resetRowSelection()}
      />
    </div>
  );
}
