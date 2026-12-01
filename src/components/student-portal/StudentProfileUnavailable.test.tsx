import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { StudentProfileUnavailable } from "./StudentProfileUnavailable";

describe("StudentProfileUnavailable", () => {
  it("explains when a student profile is not linked", () => {
    const markup = renderToStaticMarkup(<StudentProfileUnavailable />);

    expect(markup).toContain("Student profile not linked");
    expect(markup).toContain("contact your adviser");
  });

  it("renders a loading state without falsely claiming the profile is missing", () => {
    const markup = renderToStaticMarkup(<StudentProfileUnavailable loading />);

    expect(markup).toContain("Loading your profile");
    expect(markup).not.toContain("Student profile not linked");
  });
});
