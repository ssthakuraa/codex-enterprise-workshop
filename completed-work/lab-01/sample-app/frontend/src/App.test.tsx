import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { App } from "./App";

const fetchMock = vi.fn();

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
  vi.stubGlobal("fetch", fetchMock);
  fetchMock.mockImplementation((path: string) => {
    const responses: Record<string, unknown> = {
      "/api/catalog/items": [
        { itemId: 1001, sku: "SKU-COFFEE-001", itemName: "Arabica Coffee Beans", active: true }
      ],
      "/api/catalog/price-lists": [{ priceListId: 2001, name: "Standard US Price List", currency: "USD" }],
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
        currency: "USD",
        itemId: 1001,
        sku: "SKU-COFFEE-001",
        itemName: "Arabica Coffee Beans",
        unitPrice: 18.99,
        asOfDate: "2026-08-31",
        effectiveStartDate: "2026-01-01",
        effectiveEndDate: null
      }
    };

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
  vi.unstubAllGlobals();
  fetchMock.mockReset();
});

describe("App", () => {
  it("renders catalog data from the API envelope", async () => {
    const user = userEvent.setup();
    renderApp();

    await user.click(screen.getByRole("button", { name: "Catalog" }));
    expect(screen.getByRole("heading", { name: "Items and Price Lists" })).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getAllByText("Arabica Coffee Beans")).toHaveLength(2);
    });

    expect(await screen.findByText("Standard US Price List (USD)")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Check effective price for SKU-COFFEE-001" }));
    expect(await screen.findByText("Effective Price")).toBeInTheDocument();
    expect(await screen.findAllByText("$18.99")).toHaveLength(2);
  });
});
