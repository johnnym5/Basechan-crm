// @vitest-environment jsdom
import React, { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Lead } from "./LeadProfileModal";

(globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

vi.mock("@/hooks/use-toast", () => ({ toast: vi.fn() }));

import { StudentInfoTab } from "./LeadProfileTabs";

describe("StudentInfoTab", () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
  });

  it("resets edit values when the open profile changes to another lead", async () => {
    const firstLead = { id: "lead-a", name: "Ada Applicant", email: "ada@example.test", phone: "+234800000001" } as Lead;
    const secondLead = { id: "lead-b", name: "Bola Applicant", email: "bola@example.test", phone: "+234800000002" } as Lead;

    await act(async () => { root.render(<StudentInfoTab lead={firstLead} />); });
    const editButton = [...container.querySelectorAll("button")].find((button) => button.textContent?.includes("Edit Student Info"));
    expect(editButton).toBeDefined();
    await act(async () => { editButton?.click(); });
    await act(async () => { await new Promise((resolve) => setTimeout(resolve, 300)); });

    expect(container.querySelector<HTMLInputElement>('input[type="email"]')?.value).toBe(firstLead.email);

    await act(async () => { root.render(<StudentInfoTab lead={secondLead} />); });
    await act(async () => { await new Promise((resolve) => setTimeout(resolve, 300)); });
    const secondEditButton = [...container.querySelectorAll("button")].find((button) => button.textContent?.includes("Edit Student Info"));
    await act(async () => { secondEditButton?.click(); });
    await act(async () => { await new Promise((resolve) => setTimeout(resolve, 300)); });

    expect(container.querySelector<HTMLInputElement>('input[type="email"]')?.value).toBe(secondLead.email);
    expect(container.querySelector<HTMLInputElement>('input[placeholder="e.g. Female"]')?.value).toBe("");
  });

  it("prefills legacy aliases and keeps the canonical name and contact fields synchronized", async () => {
    const legacyLead = {
      id: "lead-legacy", name: "Ada Legacy Applicant", email: "ada@example.test", mobile: "+234800000001", testscore: "IELTS 7.5",
    } as Lead;
    const onUpdate = vi.fn();

    await act(async () => { root.render(<StudentInfoTab lead={legacyLead} onUpdate={onUpdate} />); });
    const editButton = [...container.querySelectorAll("button")].find((button) => button.textContent?.includes("Edit Student Info"));
    await act(async () => { editButton?.click(); });
    await act(async () => { await new Promise((resolve) => setTimeout(resolve, 300)); });

    expect(container.querySelector<HTMLInputElement>('input[name="phone"]')?.value).toBe(legacyLead.mobile);
    expect(container.querySelector<HTMLInputElement>('input[name="testScore"]')?.value).toBe(legacyLead.testscore);

    const setInput = (name: string, value: string) => {
      const input = container.querySelector<HTMLInputElement>(`input[name="${name}"]`);
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set;
      setter?.call(input, value);
      input?.dispatchEvent(new Event("input", { bubbles: true }));
      input?.dispatchEvent(new Event("change", { bubbles: true }));
    };
    await act(async () => {
      setInput("firstName", "Ayo");
      setInput("lastName", "Bassey");
      setInput("phone", "+2348012345678");
    });

    const form = container.querySelector("#student-info-form");
    await act(async () => {
      form?.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
      await Promise.resolve();
    });

    expect(onUpdate).toHaveBeenCalledWith(expect.objectContaining({
      name: "Ayo Bassey", phone: "+2348012345678", mobile: "+2348012345678", testScore: "IELTS 7.5", testscore: "IELTS 7.5",
    }));
  });
});
