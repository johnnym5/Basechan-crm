import { create } from "zustand";
import { produce } from "immer";

export interface Field {
  id: string;
  module: "lead" | "application";
  label: string;
  type: string;
  isRequired: boolean;
  isVisibleInTable: boolean;
  isSystemLocked: boolean;
}

interface SchemaState {
  fields: Field[];
  toggleRequiredStatus: (fieldId: string, newStatus: boolean) => void;
  toggleTableVisibility: (fieldId: string, isVisible: boolean) => void;
}

const initialFields: Field[] = [
  // ── Leads Pre-loaded Fields ──
  { id: "lead-1", module: "lead", label: "First Name", type: "Text", isRequired: true, isVisibleInTable: true, isSystemLocked: true },
  { id: "lead-2", module: "lead", label: "Last Name", type: "Text", isRequired: false, isVisibleInTable: false, isSystemLocked: false },
  { id: "lead-3", module: "lead", label: "Email", type: "Email", isRequired: true, isVisibleInTable: true, isSystemLocked: true },
  { id: "lead-4", module: "lead", label: "Mobile", type: "Phone", isRequired: true, isVisibleInTable: false, isSystemLocked: false },
  { id: "lead-5", module: "lead", label: "Birthday", type: "Date", isRequired: false, isVisibleInTable: false, isSystemLocked: false },
  { id: "lead-6", module: "lead", label: "Gender", type: "Select", isRequired: false, isVisibleInTable: false, isSystemLocked: false },
  { id: "lead-7", module: "lead", label: "Country", type: "Select", isRequired: true, isVisibleInTable: false, isSystemLocked: false },
  { id: "lead-8", module: "lead", label: "State", type: "Text", isRequired: false, isVisibleInTable: false, isSystemLocked: false },
  { id: "lead-9", module: "lead", label: "City", type: "Text", isRequired: false, isVisibleInTable: false, isSystemLocked: false },
  { id: "lead-10", module: "lead", label: "Highest Education", type: "Select", isRequired: false, isVisibleInTable: false, isSystemLocked: false },
  { id: "lead-11", module: "lead", label: "Area of Interest", type: "Text", isRequired: false, isVisibleInTable: false, isSystemLocked: false },
  { id: "lead-12", module: "lead", label: "Testscore", type: "Text", isRequired: false, isVisibleInTable: false, isSystemLocked: false },
  { id: "lead-13", module: "lead", label: "Destination Country", type: "Select", isRequired: true, isVisibleInTable: false, isSystemLocked: false },
  { id: "lead-14", module: "lead", label: "UTM Source", type: "Select", isRequired: true, isVisibleInTable: false, isSystemLocked: false },
  { id: "lead-15", module: "lead", label: "Lead Owner", type: "Select", isRequired: false, isVisibleInTable: false, isSystemLocked: false },
  { id: "lead-16", module: "lead", label: "Pipeline Stage", type: "Select", isRequired: false, isVisibleInTable: false, isSystemLocked: false },
  { id: "lead-17", module: "lead", label: "Lead Status", type: "Select", isRequired: false, isVisibleInTable: true, isSystemLocked: false },
  { id: "lead-18", module: "lead", label: "Lead Source", type: "Select", isRequired: false, isVisibleInTable: true, isSystemLocked: false },
  { id: "lead-19", module: "lead", label: "Lead Medium", type: "Select", isRequired: false, isVisibleInTable: false, isSystemLocked: false },

  // ── Applications Pre-loaded Fields ──
  { id: "app-1", module: "application", label: "Student Name", type: "Text", isRequired: true, isVisibleInTable: true, isSystemLocked: true },
  { id: "app-2", module: "application", label: "Destination Country", type: "Select", isRequired: true, isVisibleInTable: true, isSystemLocked: false },
  { id: "app-3", module: "application", label: "Institution", type: "Select", isRequired: true, isVisibleInTable: true, isSystemLocked: false },
  { id: "app-4", module: "application", label: "Campus", type: "Select", isRequired: true, isVisibleInTable: false, isSystemLocked: false },
  { id: "app-5", module: "application", label: "Study Level", type: "Select", isRequired: true, isVisibleInTable: false, isSystemLocked: false },
  { id: "app-6", module: "application", label: "Program", type: "Select", isRequired: true, isVisibleInTable: true, isSystemLocked: false },
  { id: "app-7", module: "application", label: "Intake Month", type: "Select", isRequired: true, isVisibleInTable: false, isSystemLocked: false },
  { id: "app-8", module: "application", label: "Intake Year", type: "Select", isRequired: true, isVisibleInTable: false, isSystemLocked: false },
  { id: "app-9", module: "application", label: "Application Owner", type: "Select", isRequired: false, isVisibleInTable: false, isSystemLocked: false },
  { id: "app-10", module: "application", label: "Application Stage", type: "Select", isRequired: false, isVisibleInTable: false, isSystemLocked: false },
  { id: "app-11", module: "application", label: "Application Status", type: "Select", isRequired: false, isVisibleInTable: true, isSystemLocked: false },
];

export const useSchemaStore = create<SchemaState>((set) => ({
  fields: initialFields,

  toggleRequiredStatus: (fieldId, newStatus) =>
    set(
      produce((state: SchemaState) => {
        const field = state.fields.find((f) => f.id === fieldId);
        if (field && !field.isSystemLocked) {
          field.isRequired = newStatus;
        }
      })
    ),

  toggleTableVisibility: (fieldId, isVisible) =>
    set(
      produce((state: SchemaState) => {
        const field = state.fields.find((f) => f.id === fieldId);
        if (field && !field.isSystemLocked) {
          field.isVisibleInTable = isVisible;
        }
      })
    ),
}));
