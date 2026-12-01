import { describe, expect, it } from "vitest";
import type { ServiceRequest } from "@/lib/types";
import { getStudentServiceRequests, getServiceRequestState, normalizeServiceRequestDetails } from "./services";

const request = (id: string, studentId: string, status: ServiceRequest["status"], createdAt: number): ServiceRequest => ({
  id,
  agencyId: "agency",
  studentId,
  type: "Accommodation",
  status,
  createdAt,
  updatedAt: createdAt,
});

describe("student services", () => {
  it("scopes request history to the student and sorts newest first", () => {
    expect(getStudentServiceRequests([
      request("old", "student-1", "New", 1),
      request("other", "student-2", "New", 3),
      { ...request("wrong-agency", "student-1", "New", 4), agencyId: "agency-b" },
      request("new", "student-1", "In Progress", 2),
    ], "student-1", "agency").map(({ id }) => id)).toEqual(["new", "old"]);
  });

  it("handles empty history and missing student identity", () => {
    expect(getStudentServiceRequests([], "student-1")).toEqual([]);
    expect(getStudentServiceRequests([request("one", "student-1", "New", 1)], "")).toEqual([]);
  });

  it("maps request statuses to honest presentation states", () => {
    expect(getServiceRequestState("New")).toBe("submitted");
    expect(getServiceRequestState("In Progress")).toBe("in-progress");
    expect(getServiceRequestState("Fulfilled")).toBe("complete");
    expect(getServiceRequestState("Cancelled")).toBe("cancelled");
  });

  it("normalizes only fields supported by each request type", () => {
    expect(normalizeServiceRequestDetails("Travel", {
      airport: " LHR ", arrivalDate: "2030-01-12", pickupRequired: "on", agencyId: "forged", status: "Fulfilled",
    })).toEqual({ airport: "LHR", arrivalDate: "2030-01-12", pickupRequired: true, insuranceRequired: false });
    expect(normalizeServiceRequestDetails("Accommodation", {
      accommodationType: "Shared", universityId: " Coventry ", budget: "£800", arrivalDate: "2030-01-12",
    })).toEqual({ accommodationType: "Shared", universityId: "Coventry", budget: "£800", arrivalDate: "2030-01-12" });
    expect(normalizeServiceRequestDetails("Visa", { destinationCountry: " United Kingdom " }))
      .toEqual({ destinationCountry: "United Kingdom" });
  });

  it("rejects unsupported accommodation options, missing dates, and malformed date values", () => {
    expect(() => normalizeServiceRequestDetails("Accommodation", { accommodationType: "Unknown", arrivalDate: "2030-01-12" })).toThrow();
    expect(() => normalizeServiceRequestDetails("Travel", { airport: "LHR" })).toThrow("An arrival date is required.");
    expect(() => normalizeServiceRequestDetails("Visa", { destinationCountry: "x".repeat(301) })).toThrow();
    expect(() => normalizeServiceRequestDetails("Travel", { airport: "LHR", arrivalDate: "2030-02-30" })).toThrow("Enter a valid arrival date.");
  });
});
