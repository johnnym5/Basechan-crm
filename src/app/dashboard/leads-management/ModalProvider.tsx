'use client';

import { useUIStore } from '@/store/useUIStore';
import { StudentProfileModal } from '@/components/modals/StudentProfileModal';
import { ConvertLeadModal } from '@/components/modals/ConvertLeadModal';
import { ConfirmDeleteModal } from '@/components/modals/ConfirmDeleteModal';
import { AssignLeadsModal } from '@/components/modals/AssignLeadsModal';
import { AddLeadModal } from '@/components/modals/AddLeadModal';

export function ModalProvider() {
  const { modalType, modalData, closeModal } = useUIStore();

  if (!modalType) {
    return null;
  }

  const renderModal = () => {
    switch (modalType) {
      case 'student-profile':
        return (
          <StudentProfileModal
            isOpen={true}
            onClose={closeModal}
            lead={modalData.lead}
          />
        );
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
              modalData.onConfirm();
              closeModal();
            }}
            title={modalData.title}
            description={modalData.description}
          />
        );
      case 'assign-leads':
        return (
          <AssignLeadsModal
            isOpen={true}
            onClose={closeModal}
            leadIds={modalData.leadIds}
          />
        );
      case 'add-lead':
        return (
          <AddLeadModal isOpen={true} onClose={closeModal} />
        );
      default:
        return null;
    }
  };

  return <>{renderModal()}</>;
}