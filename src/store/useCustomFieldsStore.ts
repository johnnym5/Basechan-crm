import { create } from "zustand";
import { produce } from "immer";

export type FieldType = "text" | "email" | "select" | "date" | "phone";

export interface CustomField {
  id: string;
  label: string;
  key: string;
  type: FieldType;
  isRequired: boolean;
  isVisibleInTable: boolean;
}

interface CustomFieldsState {
  fields: CustomField[];
  addField: (field: Omit<CustomField, "id">) => void;
  updateField: (id: string, data: Partial<Omit<CustomField, "id">>) => void;
  deleteField: (id: string) => void;
}

const initialFields: CustomField[] = [
  {
    id: "f-1",
    label: "Full Name",
    key: "name",
    type: "text",
    isRequired: true,
    isVisibleInTable: true,
  },
  {
    id: "f-2",
    label: "Email Address",
    key: "email",
    type: "email",
    isRequired: true,
    isVisibleInTable: true,
  },
  {
    id: "f-3",
    label: "Lead Status",
    key: "status",
    type: "select",
    isRequired: true,
    isVisibleInTable: true,
  },
  {
    id: "f-4",
    label: "Acquisition Source",
    key: "source",
    type: "select",
    isRequired: false,
    isVisibleInTable: true,
  },
  {
    id: "f-5",
    label: "Mobile Phone",
    key: "mobile",
    type: "phone",
    isRequired: false,
    isVisibleInTable: false,
  },
  {
    id: "f-6",
    label: "Birthday",
    key: "birthday",
    type: "date",
    isRequired: false,
    isVisibleInTable: false,
  },
];

export const useCustomFieldsStore = create<CustomFieldsState>((set) => ({
  fields: initialFields,

  addField: (field) =>
    set(
      produce((state: CustomFieldsState) => {
        const newField: CustomField = {
          ...field,
          id: `f-${Date.now()}`,
        };
        state.fields.push(newField);
      })
    ),

  updateField: (id, data) =>
    set(
      produce((state: CustomFieldsState) => {
        const index = state.fields.findIndex((f) => f.id === id);
        if (index !== -1) {
          state.fields[index] = {
            ...state.fields[index],
            ...data,
          };
        }
      })
    ),

  deleteField: (id) =>
    set(
      produce((state: CustomFieldsState) => {
        state.fields = state.fields.filter((f) => f.id !== id);
      })
    ),
}));
