import { describe, expect, it } from "vitest";
import { classifyEmailAccess, isEmailRoleCompatible } from "./email-access";

describe("email access classification", () => {
  it("classifies the designated Basechan Gmail account as counselor staff", () => {
    expect(classifyEmailAccess(" BasechanInternational@gmail.com ")).toEqual({ kind: "staff", role: "counselor" });
  });

  it("classifies only an exact basechaninternational.com domain as an admin candidate", () => {
    expect(classifyEmailAccess("person@basechaninternational.com")).toEqual({ kind: "admin", role: "admin" });
    expect(classifyEmailAccess("person@basechaninternational.com.attacker.test").kind).toBe("unlisted");
  });

  it("does not grant a role to arbitrary Gmail or malformed addresses", () => {
    expect(classifyEmailAccess("person@gmail.com")).toEqual({ kind: "unlisted", role: null });
    expect(classifyEmailAccess("@basechaninternational.com")).toEqual({ kind: "unlisted", role: null });
    expect(classifyEmailAccess(null)).toEqual({ kind: "unlisted", role: null });
  });

  it("requires staff/admin claims to match the email policy while retaining partner and student roles", () => {
    expect(isEmailRoleCompatible("basechaninternational@gmail.com", "counselor")).toBe(true);
    expect(isEmailRoleCompatible("basechaninternational@gmail.com", "admin")).toBe(false);
    expect(isEmailRoleCompatible("person@basechaninternational.com", "admin")).toBe(true);
    expect(isEmailRoleCompatible("person@basechaninternational.com", "superadmin")).toBe(false);
    expect(isEmailRoleCompatible("person@basechaninternational.com", "counselor")).toBe(false);
    expect(isEmailRoleCompatible("person@gmail.com", "counselor")).toBe(false);
    expect(isEmailRoleCompatible("student@gmail.com", "student")).toBe(true);
    expect(isEmailRoleCompatible("partner@gmail.com", "agent")).toBe(true);
  });
});
