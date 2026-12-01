"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { collection, getDocs, query, where } from "firebase/firestore";
import { dbOps } from "@/lib/db";
import { db } from "@/lib/firebase";
import type { ServiceRequest, Student } from "@/lib/types";
import { useAuth } from "@/context/AuthContext";
import { canReadStudent } from "@/lib/security/student-access";
import { getStudentServiceRequests, normalizeServiceRequestDetails } from "@/lib/student-portal/services";

type ServiceRequestInput = { type: ServiceRequest["type"] } & Record<string, unknown>;
const staffRoles = new Set(["admin", "superadmin", "counselor", "operations"]);

function timestampToMillis(value: unknown): number {
  if (typeof value === "number") return value;
  if (typeof value === "object" && value !== null && "toMillis" in value && typeof value.toMillis === "function") {
    return value.toMillis();
  }
  return 0;
}

export function useServiceRequests(studentId?: string, includeAll = false) {
  const queryClient = useQueryClient();
  const { trustedIdentity } = useAuth();
  const identity = trustedIdentity;

  const { data: requests = [], isLoading: loading, error, refetch: refresh } = useQuery({
    queryKey: ["serviceRequests", identity?.uid, identity?.agencyId, studentId, includeAll],
    queryFn: async () => {
      if (!identity) return [];
      if (studentId) {
        const target = await dbOps.getById<Student>("students", studentId);
        if (!target || !canReadStudent(target, identity)) return [];
        const local = await dbOps.getAllFromIndex<ServiceRequest>("serviceRequests", "studentId", studentId);
        const scopedLocal = local.filter((request) => request.agencyId === identity.agencyId && request.studentId === studentId);

        if ((identity.role === "student" || identity.role === "parent") && typeof navigator !== "undefined" && navigator.onLine) {
          try {
            const remote = await getDocs(query(
              collection(db, "serviceRequests"),
              where("agencyId", "==", identity.agencyId),
              where("studentId", "==", studentId),
            ));
            const remoteRecords = getStudentServiceRequests(remote.docs.map((snapshot) => {
              const data = snapshot.data();
              return {
                ...data,
                id: snapshot.id,
                createdAt: timestampToMillis(data.createdAt),
                updatedAt: timestampToMillis(data.updatedAt),
              } as ServiceRequest;
            }), studentId, identity.agencyId);
            for (const request of remoteRecords) await dbOps.save("serviceRequests", request, true);
            return Array.from(new Map([...scopedLocal, ...remoteRecords].map((request) => [request.id, request])).values())
              .sort((left, right) => right.createdAt - left.createdAt);
          } catch {
            // Preserve locally queued history when the online read is unavailable.
          }
        }
        return scopedLocal.sort((left, right) => right.createdAt - left.createdAt);
      }

      if (!includeAll || !staffRoles.has(identity.role)) return [];
      const all = await dbOps.getAll<ServiceRequest>("serviceRequests");
      const accessible = await Promise.all(all.map(async (request) => {
        if (request.agencyId !== identity.agencyId) return null;
        const student = await dbOps.getById<Student>("students", request.studentId);
        return student && canReadStudent(student, identity) ? request : null;
      }));
      return accessible.filter((request): request is ServiceRequest => Boolean(request))
        .sort((left, right) => right.createdAt - left.createdAt);
    },
    enabled: Boolean(identity) && (Boolean(studentId) || (includeAll && Boolean(identity && staffRoles.has(identity.role)))),
  });

  const addRequestMutation = useMutation({
    mutationFn: async (requestData: ServiceRequestInput) => {
      if (!identity || !studentId || !["student", "parent"].includes(identity.role)) {
        throw new Error("Service requests are only available to a linked student or parent account.");
      }
      const student = await dbOps.getById<Student>("students", studentId);
      if (!student || !canReadStudent(student, identity) || student.agencyId !== identity.agencyId) {
        throw new Error("This student record is not linked to the active account.");
      }
      if (!["Accommodation", "Travel", "Visa"].includes(requestData.type)) {
        throw new Error("Choose a supported service request.");
      }

      const now = Date.now();
      const newRequest: ServiceRequest = {
        ...normalizeServiceRequestDetails(requestData.type, requestData),
        id: crypto.randomUUID(),
        agencyId: identity.agencyId,
        studentId: student.id,
        type: requestData.type,
        status: "New",
        createdAt: now,
        updatedAt: now,
      };
      await dbOps.save("serviceRequests", newRequest);
      return newRequest;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["serviceRequests", identity?.uid] }),
  });

  const updateRequestMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<ServiceRequest> }) => {
      if (!identity || !staffRoles.has(identity.role)) throw new Error("Request updates are not available to this account.");
      const existing = await dbOps.getById<ServiceRequest>("serviceRequests", id);
      if (!existing || existing.agencyId !== identity.agencyId) throw new Error("Request is unavailable to this account.");
      const student = await dbOps.getById<Student>("students", existing.studentId);
      if (!student || !canReadStudent(student, identity)) throw new Error("Request is unavailable to this account.");
      if (!updates.status || !["New", "In Progress", "Fulfilled", "Cancelled"].includes(updates.status)) {
        throw new Error("Choose a valid request status.");
      }
      const updated = { ...existing, status: updates.status, updatedAt: Date.now() };
      await dbOps.save("serviceRequests", updated);
      return updated;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["serviceRequests", identity?.uid] }),
  });

  return {
    requests,
    loading,
    error,
    addRequest: addRequestMutation.mutateAsync,
    updateRequest: (id: string, updates: Partial<ServiceRequest>) => updateRequestMutation.mutateAsync({ id, updates }),
    refresh,
  };
}
