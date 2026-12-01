"use client";

import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useStudents } from "@/hooks/useStudents";
import { getLinkedPortalStudents } from "@/lib/student-portal/overview";

export function useLinkedPortalStudents() {
  const { trustedIdentity } = useAuth();
  const { students, loading } = useStudents();
  const linkedStudents = useMemo(() => getLinkedPortalStudents(students, trustedIdentity), [students, trustedIdentity]);
  const [selectedStudentId, setSelectedStudentId] = useState("");
  const student = linkedStudents.find((record) => record.id === selectedStudentId) || linkedStudents[0] || null;

  useEffect(() => {
    if (student && !linkedStudents.some((record) => record.id === selectedStudentId)) setSelectedStudentId(student.id);
  }, [linkedStudents, selectedStudentId, student]);

  return { trustedIdentity, linkedStudents, student, selectedStudentId: student?.id || "", setSelectedStudentId, loading };
}
