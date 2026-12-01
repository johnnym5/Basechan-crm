// @vitest-environment jsdom
import React, { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Student } from "@/lib/types";

const mocks = vi.hoisted(() => ({ updateStudent: vi.fn(), toast: vi.fn() }));
vi.mock("@/hooks/useStudents", () => ({ useStudents: () => ({ updateStudent: mocks.updateStudent }) }));
vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast: mocks.toast }) }));

import { StudentProfileWorkspace } from "./StudentProfileWorkspace";

const student = {
  id: "student-a", agencyId: "agency-a", userId: "student-user", schoolId: "school-a", name: "Ada Student",
  email: "ada@example.test", phone: "+234 800 000 0000", status: "Lead", stage: "Lead", tags: [],
  businessModel: "B2C", createdAt: 1, updatedAt: 1,
} as Student;

describe("StudentProfileWorkspace", () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
    mocks.updateStudent.mockReset();
    mocks.toast.mockReset();
    mocks.updateStudent.mockRejectedValue(new Error("offline write failed"));
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
    vi.restoreAllMocks();
  });

  it("keeps edited values and reports a save failure", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => undefined);
    await act(async () => { root.render(<StudentProfileWorkspace student={student} />); });

    const phone = container.querySelector<HTMLInputElement>("#student-profile-phone");
    const form = container.querySelector("form");
    expect(phone).not.toBeNull();
    expect(form).not.toBeNull();

    await act(async () => {
      const setValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set;
      setValue?.call(phone, "+234 801 222 3333");
      phone?.dispatchEvent(new Event("input", { bubbles: true }));
      phone?.dispatchEvent(new Event("change", { bubbles: true }));
    });
    await act(async () => {
      form?.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
      await Promise.resolve();
    });

    expect(mocks.updateStudent).toHaveBeenCalledWith("student-a", expect.objectContaining({ phone: "+234 801 222 3333" }));
    expect(mocks.toast).toHaveBeenCalledWith(expect.objectContaining({
      variant: "destructive", title: "Profile not saved",
      description: expect.stringContaining("Your entries are still here"),
    }));
    expect(phone?.value).toBe("+234 801 222 3333");
    expect(log).toHaveBeenCalled();
  });
});
