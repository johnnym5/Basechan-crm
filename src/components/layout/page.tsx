"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import { DataTable } from "@/components/leads/data-table";
import { getColumns, Lead } from "@/components/leads/columns";
import { EditLeadDialog } from "@/components/leads/edit-lead-dialog";
import { DeleteLeadDialog } from "@/components/leads/delete-lead-dialog";
import { Table as ReactTable } from "@tanstack/react-table";

// Mock data fetching function
async function getLeads(): Promise<Lead[]> {
    // In a real app, you'd fetch this from your API
    return [
        { id: "LEAD-001", name: "John Doe", email: "john.d@example.com", status: "New", source: "Website" },
        { id: "LEAD-002", name: "Jane Smith", email: "jane.s@example.com", status: "Contacted", source: "Referral" },
        { id: "LEAD-003", name: "Peter Jones", email: "peter.j@example.com", status: "Qualified", source: "Cold Call" },
        { id: "LEAD-004", name: "Mary Johnson", email: "mary.j@example.com", status: "New", source: "Website" },
        { id: "LEAD-005", name: "David Williams", email: "david.w@example.com", status: "Unqualified", source: "Event" },
    ];
}

export default function LeadsManagementPage() {
    const [data, setData] = useState<Lead[]>([]);
    const [editingLead, setEditingLead] = useState<Lead | null>(null);
    const [leadsToDelete, setLeadsToDelete] = useState<Lead[]>([]);
    const tableRef = useRef<ReactTable<Lead> | null>(null);

    useEffect(() => {
        getLeads().then(setData);
    }, []);

    const handleUpdateLead = (updatedLead: Lead) => {
        setData(currentData =>
            currentData.map(lead => (lead.id === updatedLead.id ? updatedLead : lead))
        );
        setEditingLead(null);
        // In a real app, you'd also make an API call here.
        alert(`Lead ${updatedLead.name} updated!`);
    };

    const handleDeleteLeads = () => {
        const idsToDelete = leadsToDelete.map(lead => lead.id);
        setData(currentData =>
            currentData.filter(lead => !idsToDelete.includes(lead.id))
        );
        setLeadsToDelete([]);
        tableRef.current?.resetRowSelection();
        // In a real app, you'd also make an API call here.
        alert(`${idsToDelete.length} lead(s) deleted!`);
    };

    const handleMarkLeadsAs = (leadsToMark: Lead[], status: Lead['status']) => {
        const leadIdsToMark = leadsToMark.map(lead => lead.id);
        setData(currentData =>
            currentData.map(lead =>
                leadIdsToMark.includes(lead.id) ? { ...lead, status } : lead
            )
        );
        // In a real app, you'd also make an API call here.
        alert(`${leadsToMark.length} lead(s) marked as ${status}.`);
    };

    const columns = useMemo(() => getColumns(setEditingLead, (lead) => setLeadsToDelete([lead]), (lead, status) => handleMarkLeadsAs([lead], status)), []);

    const handleBulkDelete = (leads: Lead[], table: ReactTable<Lead>) => {
        tableRef.current = table;
        setLeadsToDelete(leads);
    };

    const handleBulkMarkAs = (leads: Lead[], status: Lead['status'], table: ReactTable<Lead>) => {
        handleMarkLeadsAs(leads, status);
        table.resetRowSelection();
    };

    return (
        <div className="container mx-auto py-10">
            <EditLeadDialog lead={editingLead} open={!!editingLead} onOpenChange={(isOpen) => !isOpen && setEditingLead(null)} onLeadUpdate={handleUpdateLead} />
            <DeleteLeadDialog leads={leadsToDelete} open={leadsToDelete.length > 0} onOpenChange={(isOpen) => !isOpen && setLeadsToDelete([])} onConfirm={handleDeleteLeads} />
            <DataTable columns={columns} data={data} onDeleteSelected={handleBulkDelete} onMarkSelectedAs={handleBulkMarkAs} />
        </div>
    );
}