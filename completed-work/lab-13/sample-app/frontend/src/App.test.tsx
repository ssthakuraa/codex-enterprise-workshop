import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { App } from "./App";

const fetchMock = vi.fn();
let listCurrency = "USD";

function renderApp() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false
      }
    }
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  );
}

beforeEach(() => {
  listCurrency = "USD";
  vi.stubGlobal("fetch", fetchMock);
  fetchMock.mockImplementation((path: string, _init?: RequestInit) => {
    const responses: Record<string, unknown> = {
      "/api/catalog/items": [
        { itemId: 1001, sku: "SKU-COFFEE-001", itemName: "Arabica Coffee Beans", active: true }
      ],
      "/api/catalog/price-lists": [{ priceListId: 2001, name: "Standard US Price List", currency: listCurrency }],
      "/api/catalog/price-lists/2001/lines": [
        {
          priceListLineId: 3001,
          priceListId: 2001,
          itemId: 1001,
          sku: "SKU-COFFEE-001",
          itemName: "Arabica Coffee Beans",
          unitPrice: 18.99,
          effectiveStartDate: "2026-01-01",
          effectiveEndDate: null
        }
      ],
      "/api/catalog/price-lists/2001/items/1001/effective-price?asOfDate=2026-08-31": {
        priceListId: 2001,
        priceListName: "Standard US Price List",
        currency: listCurrency,
        itemId: 1001,
        sku: "SKU-COFFEE-001",
        itemName: "Arabica Coffee Beans",
        unitPrice: 18.99,
        asOfDate: "2026-08-31",
        effectiveStartDate: "2026-01-01",
        effectiveEndDate: null
      },
      "/api/customers?q=&status=&region=": [
        {
          customerId: 1,
          customerNumber: "CUST-00001",
          displayName: "Northstar Coffee",
          email: "buyer@northstar.example",
          status: "ACTIVE",
          region: "CA"
        }
      ],
      "/api/customers/1": {
        customerId: 1,
        customerNumber: "CUST-00001",
        displayName: "Northstar Coffee",
        email: "buyer@northstar.example",
        status: "ACTIVE",
        billingAddress: {
          line1: "100 Market Street",
          city: "San Francisco",
          region: "CA",
          postalCode: "94105",
          countryCode: "US"
        }
      }
    };

    if (path === "/api/customers") {
      return Promise.resolve({
        ok: true,
        json: () =>
          Promise.resolve({
            success: true,
            data: {
              customerId: 5001,
              customerNumber: "CUST-05001",
              displayName: "Northstar Coffee",
              email: "buyer@northstar.example",
              status: "ACTIVE",
              billingAddress: {
                line1: "100 Market Street",
                city: "San Francisco",
                region: "CA",
                postalCode: "94105",
                countryCode: "US"
              }
            },
            message: "Customer created.",
            timestamp: "2026-08-31T00:00:00Z"
          })
      });
    }

    if (path.startsWith("/api/customers?")) {
      return Promise.resolve({
        ok: true,
        json: () =>
          Promise.resolve({
            success: true,
            data: responses["/api/customers?q=&status=&region="],
            message: null,
            timestamp: "2026-08-31T00:00:00Z"
          })
      });
    }

    return Promise.resolve({
      ok: true,
      json: () =>
        Promise.resolve({
          success: true,
          data: responses[path],
          message: null,
          timestamp: "2026-08-31T00:00:00Z"
        })
    });
  });
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  fetchMock.mockReset();
});

describe("App", () => {
  it.each([["USD", "$18.99"], ["EUR", "€18.99"]])("renders %s catalog prices", async (currency, amount) => {
    listCurrency = currency;
    const user = userEvent.setup();
    renderApp();

    await user.click(screen.getByRole("button", { name: "Catalog" }));
    expect(screen.getByRole("heading", { name: "Items and Price Lists" })).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getAllByText("Arabica Coffee Beans")).toHaveLength(2);
    });

    expect(await screen.findByText(`Standard US Price List (${currency})`)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Check effective price for SKU-COFFEE-001" }));
    expect(await screen.findByText("Effective Price")).toBeInTheDocument();
    await waitFor(() => expect(screen.getAllByText(amount)).toHaveLength(2));
  });

  it("creates a customer from the customer page", async () => {
    const user = userEvent.setup();
    renderApp();

    await user.click(screen.getByRole("button", { name: "Customers" }));
    expect(screen.getByRole("heading", { name: "Customers" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Create Customer" }));
    await user.click(within(screen.getByRole("dialog", { name: "Create Customer" })).getByRole("button", { name: "Create Customer" }));

    expect(await screen.findByText("Created CUST-05001")).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/customers",
      expect.objectContaining({
        method: "POST",
        headers: expect.objectContaining({
          "Idempotency-Key": expect.stringMatching(/^ui-customer-/)
        })
      })
    );
  });

  it("shows customer details from the detail API", async () => {
    const user = userEvent.setup();
    renderApp();

    await user.click(screen.getByRole("button", { name: "Customers" }));
    await user.click(await screen.findByRole("button", { name: "View details for CUST-00001" }));

    expect(await screen.findByText("100 Market Street, San Francisco, CA 94105, US")).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith("/api/customers/1");
  });
});
