import { describe, expect, it } from "vitest";
import { classifySignupAccount, isTrustedAccountRoleAllowed } from "./account-classification";

describe("signup account classification", () => {
  it("recognizes only the designated staff mailbox and company domain", () => {
    expect(classifySignupAccount("BASECHANINTERNATIONAL@gmail.com")).toBe("counselor");
    expect(classifySignupAccount("person@basechaninternational.com")).toBe("admin");
    expect(classifySignupAccount("person@notbasechaninternational.com")).toBe("student");
  });

  it("recognizes explicitly whitelisted partner agents and defaults others to students", () => {
    expect(classifySignupAccount("agent@partner.org", [" Agent@Partner.org "])).toBe("agent");
    expect(classifySignupAccount("new@student.com")).toBe("student");
  });

  it("requires trusted roles to match the email policy and partner agency", () => {
    expect(isTrustedAccountRoleAllowed("user@basechaninternational.com", "admin")).toBe(true);
    expect(isTrustedAccountRoleAllowed("user@basechaninternational.com", "superadmin")).toBe(false);
    expect(isTrustedAccountRoleAllowed("basechaninternational@gmail.com", "counselor")).toBe(true);
    expect(isTrustedAccountRoleAllowed("agent@partner.org", "agent", "agency-a", "agency-a")).toBe(true);
    expect(isTrustedAccountRoleAllowed("agent@partner.org", "agent", "agency-a", "agency-b")).toBe(false);
    expect(isTrustedAccountRoleAllowed("user@example.org", "student")).toBe(true);
  });
});
