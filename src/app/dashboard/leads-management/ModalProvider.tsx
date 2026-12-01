'use client';

import { useUIStore } from '@/store/useUIStore';
import { StudentProfileModal } from '@/components/modals/StudentProfileModal';
import { ConvertLeadModal } from '@/components/modals/ConvertLeadModal';
import { ConfirmDeleteModal } from '@/components/modals/ConfirmDeleteModal';
import { AssignLeadsModal } from '@/components/modals/AssignLeadsModal';
import { AddLeadModal } from '@/components/modals/AddLeadModal';
import { StandardSettingModal } from '@/components/modals/StandardSettingModal';
import { CustomFieldsManagerModal } from '@/components/modals/CustomFieldsManagerModal';
import { SchemaConfigurationModal } from '@/components/modals/SchemaConfigurationModal';
import { CreateApplicationModal } from '@/components/modals/CreateApplicationModal';
import { EditApplicationModal } from '@/components/modals/EditApplicationModal';
import { LeadProfileModal } from '@/components/modals/LeadProfileModal';
import { UserManagementModal } from '@/components/settings/UserManagementModal';
import { BookSessionModal } from '@/components/modals/BookSessionModal';
import { SessionDetailsModal } from '@/components/modals/SessionDetailsModal';
import { leadService, type LeadWithAgent } from './leadService';
import { useLeadStore } from './useLeadStore';

export function ModalProvider() {
  const { modalType, modalData, closeModal } = useUIStore();

  if (!modalType) {
    return null;
  }

  const renderModal = () => {
    switch (modalType) {
      case 'student-profile':
      case 'lead-profile':
        return <LeadProfileModal
          isOpen={true}
          onClose={closeModal}
          lead={modalData?.lead}
          onSave={async (updatedLead) => {
            if (!updatedLead.id) return;
            await leadService.updateLead(updatedLead.id, updatedLead as Partial<LeadWithAgent>);
            useLeadStore.getState().updateLead(updatedLead.id, updatedLead as Partial<LeadWithAgent>);
          }}
        />;
      case 'convert-lead':
        return (
          <ConvertLeadModal
            isOpen={true}
            onClose={closeModal}
            lead={modalData.lead}
          />
        );
      case 'confirm-delete':
        return (
          <ConfirmDeleteModal
            isOpen={true}
            onClose={closeModal}
            onConfirm={() => {
              modalData?.onConfirm?.();
              closeModal();
            }}
            title={modalData?.title}
            description={modalData?.description}
          />
        );
      case 'assign-leads':
        return (
          <AssignLeadsModal
            isOpen={true}
            onClose={closeModal}
            leadIds={modalData?.leadIds || []}
          />
        );
      case 'add-lead':
        return (
          <AddLeadModal
            isOpen={true}
            onClose={closeModal}
            onLeadCreate={async (leadData) => {
              const created = await leadService.createLead(leadData as Omit<LeadWithAgent, 'id'>);
              useLeadStore.getState().setLeads([created, ...useLeadStore.getState().leads]);
            }}
          />
        );
      case 'add-application':
      case 'create-application':
        return <CreateApplicationModal isOpen={true} onClose={closeModal} />;
      case 'edit-application':
        return modalData?.application ? <EditApplicationModal
          application={modalData.application}
          open={true}
          onOpenChange={(open) => !open && closeModal()}
          onSave={(application) => modalData?.onUpdate?.(application)}
        /> : null;
      case 'user-management':
        return <UserManagementModal open={true} onOpenChange={(open) => !open && closeModal()} />;
      case 'schema-config':
      case 'stage-settings':
        return <SchemaConfigurationModal isOpen={true} onClose={closeModal} />;
      case 'custom-fields':
      case 'lead-csv-fields':
      case 'agent-csv-fields':
        return <CustomFieldsManagerModal isOpen={true} onClose={closeModal} />;
      case 'admin-setting':
      case 'standard-setting':
        return <StandardSettingModal isOpen={true} onClose={closeModal} />;
      case 'book-session':
        return <BookSessionModal isOpen={true} onClose={closeModal} />;
      case 'session-details':
        return modalData?.session
          ? <SessionDetailsModal isOpen={true} onClose={closeModal} session={modalData.session} />
          : null;
      default:
        return null;
    }
  };

  return <>{renderModal()}</>;
}
