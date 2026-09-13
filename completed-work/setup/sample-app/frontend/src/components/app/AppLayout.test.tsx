import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { AppLayout } from "./AppLayout";

afterEach(cleanup);

it("keeps navigation named when mobile layout hides its text", () => {
  render(<AppLayout activePage="dashboard" onNavigate={vi.fn()}><p>Content</p></AppLayout>);
  const navigation = screen.getByRole("navigation", { name: "Primary navigation" });
  for (const span of navigation.querySelectorAll("button span")) {
    (span as HTMLElement).hidden = true;
  }
  for (const name of ["Dashboard", "Course Guide", "Catalog", "Customers", "Orders"]) {
    const button = within(navigation).getByRole("button", { name });
    expect(button.getAttribute("aria-label")).toBe(name);
    expect(button.getAttribute("title")).toBe(name);
  }
});
