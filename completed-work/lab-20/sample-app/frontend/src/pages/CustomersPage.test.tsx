import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CustomersPage } from "./CustomersPage";

const customerSummary = {
  customerId: 1,
  customerNumber: "CUST-00001",
  displayName: "Northstar Coffee",
  email: "buyer@northstar.example",
  status: "ACTIVE",
  region: "CA"
};

const customerDetail = {
  ...customerSummary,
  billingAddress: {
    line1: "100 Market Street",
    city: "San Francisco",
    region: "CA",
    postalCode: "94105",
    countryCode: "US"
  }
};

function envelope(data: unknown) {
  return {
    success: true,
    data,
    message: null,
    timestamp: "2026-08-31T00:00:00Z"
  };
}

function renderPage() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false
      }
    }
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <CustomersPage />
    </QueryClientProvider>
  );
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("CustomersPage read workflow", () => {
  it("requests status and every supported seeded region filter", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => envelope([customerSummary])
    });
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();

    renderPage();
    await screen.findByText("Northstar Coffee");

    const status = screen.getByRole("combobox", { name: "Status" });
    const region = screen.getByRole("combobox", { name: "Region" });
    expect(within(region).getByRole("option", { name: "ON" })).toBeInTheDocument();
    expect(within(region).getByRole("option", { name: "ENG" })).toBeInTheDocument();

    await user.selectOptions(status, "ON_HOLD");
    await user.selectOptions(region, "ON");

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith("/api/customers?q=&status=ON_HOLD&region=ON");
    });
  });

  it("shows the filter-aware empty state", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
      ok: true,
      json: async () => envelope([])
    }));

    renderPage();

    expect(await screen.findByText("No customer found")).toBeInTheDocument();
    expect(screen.getByText("Adjust the search or filters and try again.")).toBeInTheDocument();
  });

  it("shows a visible search error", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
      ok: false,
      status: 503
    }));

    renderPage();

    expect(await screen.findByText("Search failed")).toBeInTheDocument();
    expect(screen.getByText("Request failed with status 503")).toBeInTheDocument();
  });

  it("opens details and closes them with keyboard activation", async () => {
    const fetchMock = vi.fn().mockImplementation(async (path: string) => ({
      ok: true,
      json: async () => envelope(path === "/api/customers/1" ? customerDetail : [customerSummary])
    }));
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();

    renderPage();
    await user.click(await screen.findByRole("button", { name: "View details for CUST-00001" }));

    const dialog = await screen.findByRole("dialog", { name: "Customer CUST-00001" });
    expect(within(dialog).getByText("100 Market Street, San Francisco, CA 94105, US")).toBeInTheDocument();

    const close = within(dialog).getByRole("button", { name: "Close" });
    close.focus();
    await user.keyboard("{Enter}");

    expect(screen.queryByRole("dialog", { name: "Customer CUST-00001" })).not.toBeInTheDocument();
  });
});

