"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { applicationService, type ApplicationWithMeta } from "@/app/dashboard/admissions-management/applicationService";
import { useToast } from "@/hooks/use-toast";

interface EditApplicationModalProps {
  application: ApplicationWithMeta;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (application: ApplicationWithMeta) => void;
}

type ApplicationEditValues = {
  university: string;
  program: string;
  campus: string;
  studyLevel: string;
  intake: string;
  destinationCountry: string;
};

export function EditApplicationModal({ application, open, onOpenChange, onSave }: EditApplicationModalProps) {
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<keyof ApplicationEditValues, string>>>({});
  const { toast } = useToast();
  const [values, setValues] = useState<ApplicationEditValues>({
    university: application.university ?? "",
    program: application.program ?? "",
    campus: application.campus ?? "",
    studyLevel: application.studyLevel ?? "",
    intake: application.intake ?? [application.intakeMonth, application.intakeYear].filter(Boolean).join(" "),
    destinationCountry: application.destinationCountry ?? "",
  });

  useEffect(() => {
    setValues({
      university: application.university ?? "",
      program: application.program ?? "",
      campus: application.campus ?? "",
      studyLevel: application.studyLevel ?? "",
      intake: application.intake ?? [application.intakeMonth, application.intakeYear].filter(Boolean).join(" "),
      destinationCountry: application.destinationCountry ?? "",
    });
    setErrors({});
  }, [application]);

  const update = (field: keyof typeof values, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const normalized = Object.fromEntries(Object.entries(values).map(([key, value]) => [key, value.trim()])) as ApplicationEditValues;
    const requiredFields: (keyof ApplicationEditValues)[] = ["university", "program", "studyLevel", "intake", "destinationCountry"];
    const nextErrors = Object.fromEntries(requiredFields
      .filter((field) => !normalized[field])
      .map((field) => [field, "This field is required."])) as Partial<Record<keyof ApplicationEditValues, string>>;
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setSaving(true);
    try {
      const intakeParts = normalized.intake.match(/^([A-Za-z]+)\s+(\d{4})$/);
      const updated = await applicationService.updateApplication(application.id, {
        ...normalized,
        intakeMonth: intakeParts?.[1] ?? "",
        intakeYear: intakeParts?.[2] ?? "",
      });
      onSave(updated);
      toast({ title: "Application updated", description: "Changes were saved locally and queued to sync." });
      onOpenChange(false);
    } catch {
      toast({ variant: "destructive", title: "Update failed", description: "The application was not changed." });
    } finally {
      setSaving(false);
    }
  };

  const fields: { key: keyof ApplicationEditValues; label: string; required?: boolean }[] = [
    { key: "university", label: "Institution", required: true },
    { key: "program", label: "Program", required: true },
    { key: "campus", label: "Campus" },
    { key: "studyLevel", label: "Study level", required: true },
    { key: "intake", label: "Intake", required: true },
    { key: "destinationCountry", label: "Destination country", required: true },
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto rounded-3xl sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Edit application</DialogTitle>
          <DialogDescription>{application.studentName || "Student"} · Application {application.id.slice(0, 8)}</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            {fields.map(({ key, label, required }) => (
              <div key={key} className="space-y-2">
                <Label htmlFor={`application-${key}`}>{label}{required ? " *" : ""}</Label>
                <Input
                  id={`application-${key}`}
                  value={values[key]}
                  onChange={(event) => update(key, event.target.value)}
                  aria-invalid={Boolean(errors[key])}
                  aria-describedby={errors[key] ? `application-${key}-error` : undefined}
                />
                {errors[key] && <p id={`application-${key}-error`} className="text-sm text-destructive">{errors[key]}</p>}
              </div>
            ))}
          </div>
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)} disabled={saving}>Cancel</Button>
            <Button type="submit" disabled={saving}>
              {saving && <Loader2 className="mr-2 size-4 animate-spin" />}Save changes
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
