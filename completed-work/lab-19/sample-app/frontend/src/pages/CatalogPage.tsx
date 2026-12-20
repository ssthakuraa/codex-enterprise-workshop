import { Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useEffectivePrice, useItems, usePriceListLines, usePriceLists } from "../api/queries";
import type { Item, PriceListLine } from "../api/client";
import { Badge } from "../components/ui/Badge";
import { DataTable, type DataTableColumn } from "../components/ui/DataTable";
import { EmptyState } from "../components/ui/EmptyState";
import { MaintenancePage } from "../components/ui/MaintenancePage";
import { Modal } from "../components/ui/Modal";
import { Select } from "../components/ui/Select";
import { Spinner } from "../components/ui/Spinner";
import { TableToolbar } from "../components/ui/TableToolbar";

function money(amount: number, currency: string) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(amount);
}

const priceColumns = (currency?: string): DataTableColumn<PriceListLine>[] => [
  { key: "sku", header: "SKU", render: (line) => line.sku },
  { key: "name", header: "Item", render: (line) => line.itemName },
  { key: "price", header: "Unit Price", render: (line) => currency ? money(line.unitPrice, currency) : "—" },
  { key: "start", header: "Start", render: (line) => line.effectiveStartDate },
  { key: "end", header: "End", render: (line) => line.effectiveEndDate ?? "Open" }
];

export function CatalogPage() {
  const [itemQuery, setItemQuery] = useState("");
  const [itemStatus, setItemStatus] = useState<"ALL" | "ACTIVE" | "INACTIVE">("ALL");
  const [selectedPriceListId, setSelectedPriceListId] = useState<number | null>(null);
  const [selectedItemId, setSelectedItemId] = useState<number | null>(null);
  const [asOfDate, setAsOfDate] = useState("2026-08-31");
  const [priceLookupOpen, setPriceLookupOpen] = useState(false);
  const items = useItems();
  const priceLists = usePriceLists();
  const priceLines = usePriceListLines(selectedPriceListId);
  const effectivePrice = useEffectivePrice(selectedPriceListId, selectedItemId, asOfDate);
  const itemColumns = useMemo<DataTableColumn<Item>[]>(
    () => [
      { key: "sku", header: "SKU", render: (item) => item.sku },
      { key: "name", header: "Item", render: (item) => item.itemName },
      {
        key: "status",
        header: "Status",
        render: (item) => <Badge tone={item.active ? "success" : "neutral"}>{item.active ? "Active" : "Inactive"}</Badge>
      },
      {
        key: "actions",
        header: "Actions",
        render: (item) => (
          <button
            aria-label={`Check effective price for ${item.sku}`}
            className="icon-button table-icon-action"
            type="button"
            onClick={() => {
              setSelectedItemId(item.itemId);
              setPriceLookupOpen(true);
            }}
          >
            <Search aria-hidden="true" size={16} />
          </button>
        )
      }
    ],
    []
  );

  useEffect(() => {
    if (selectedPriceListId === null && priceLists.data?.length) {
      setSelectedPriceListId(priceLists.data[0].priceListId);
    }
  }, [priceLists.data, selectedPriceListId]);

  useEffect(() => {
    if (selectedItemId === null && items.data?.length) {
      setSelectedItemId(items.data[0].itemId);
    }
  }, [items.data, selectedItemId]);

  const priceListOptions = useMemo(
    () =>
      priceLists.data?.map((priceList) => ({
        value: String(priceList.priceListId),
        label: `${priceList.name} (${priceList.currency})`
      })) ?? [],
    [priceLists.data]
  );

  const itemOptions = useMemo(
    () =>
      items.data?.map((item) => ({
        value: String(item.itemId),
        label: `${item.sku} - ${item.itemName}`
      })) ?? [],
    [items.data]
  );

  const isLoading = items.isLoading || priceLists.isLoading || priceLines.isLoading;
  const error = items.error ?? priceLists.error ?? priceLines.error;
  const filteredItems = (items.data ?? []).filter((item) => {
    const matchesQuery = `${item.sku} ${item.itemName}`.toLowerCase().includes(itemQuery.trim().toLowerCase());
    const matchesStatus =
      itemStatus === "ALL" || (itemStatus === "ACTIVE" && item.active) || (itemStatus === "INACTIVE" && !item.active);
    return matchesQuery && matchesStatus;
  });

  return (
    <MaintenancePage
      className="catalog-page"
      eyebrow="Catalog module"
      title="Items and Price Lists"
      description="The first course slice uses a compact catalog surface to practice context, implementation, and evidence."
      searchTitle="Catalog Search"
      searchDescription="Search SKUs and item names"
      searchControl={
        <label className="field search-field">
          <span>Search</span>
          <input
            placeholder="Search by SKU or item..."
            value={itemQuery}
            onChange={(event) => setItemQuery(event.target.value)}
          />
        </label>
      }
      filters={
        <div className="filter-chip-row" aria-label="Item status filters">
          {(["ALL", "ACTIVE", "INACTIVE"] as const).map((status) => (
            <button
              className={`filter-chip ${itemStatus === status ? "active" : ""}`}
              key={status}
              type="button"
              onClick={() => setItemStatus(status)}
            >
              {status === "ALL" ? "All items" : status === "ACTIVE" ? "Active" : "Inactive"}
            </button>
          ))}
        </div>
      }
    >
      {isLoading ? <Spinner /> : null}
      {error ? <EmptyState title="Catalog data is unavailable" message={error.message} /> : null}

      {!isLoading && !error ? (
        <div className="content-grid">
          <section className="panel">
            <TableToolbar resultLabel={`${filteredItems.length} of ${items.data?.length ?? 0} items`} />
            <DataTable columns={itemColumns} rows={filteredItems} getRowKey={(item) => item.itemId} selectable />
          </section>

          <section className="panel">
            <div className="panel-heading controls-heading">
              <div>
                <h2>Price List Lines</h2>
                <span>Child records for the selected price list</span>
              </div>
              <Select
                label="Price list"
                value={selectedPriceListId === null ? "" : String(selectedPriceListId)}
                options={priceListOptions}
                onChange={(event) => setSelectedPriceListId(Number(event.target.value))}
              />
            </div>
            <TableToolbar resultLabel={`${priceLines.data?.length ?? 0} price list lines`} />
            <DataTable columns={priceColumns(priceLists.data?.find((list) => list.priceListId === selectedPriceListId)?.currency)} rows={priceLines.data ?? []} getRowKey={(line) => line.priceListLineId} selectable />
          </section>

          {priceLookupOpen ? (
            <Modal
              title="Effective Price"
              description="Validate the server-selected unit price for an item and as-of date."
              onClose={() => setPriceLookupOpen(false)}
            >
              <div className="modal-controls">
                <Select
                  label="Item"
                  value={selectedItemId === null ? "" : String(selectedItemId)}
                  options={itemOptions}
                  onChange={(event) => setSelectedItemId(Number(event.target.value))}
                />
                <label className="field date-field">
                  <span>As of date</span>
                  <input type="date" value={asOfDate} onChange={(event) => setAsOfDate(event.target.value)} />
                </label>
              </div>
              {effectivePrice.isLoading ? <Spinner /> : null}
              {effectivePrice.isError ? (
                <EmptyState title="Price lookup failed" message={(effectivePrice.error as Error).message} />
              ) : null}
              {effectivePrice.data ? (
                <div className="price-summary">
                  <div>
                    <span>Unit price</span>
                    <strong>{money(effectivePrice.data.unitPrice, effectivePrice.data.currency)}</strong>
                  </div>
                  <div>
                    <span>Price list</span>
                    <strong>{effectivePrice.data.priceListName}</strong>
                  </div>
                  <div>
                    <span>Effective window</span>
                    <strong>
                      {effectivePrice.data.effectiveStartDate} to {effectivePrice.data.effectiveEndDate ?? "Open"}
                    </strong>
                  </div>
                </div>
              ) : null}
            </Modal>
          ) : null}
        </div>
      ) : null}
    </MaintenancePage>
  );
}
