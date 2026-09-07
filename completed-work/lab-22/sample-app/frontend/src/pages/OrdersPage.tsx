import { Eye, Plus, Search } from "lucide-react";
import { useMemo, useState } from "react";
import type { FormEvent } from "react";
import { Badge } from "../components/ui/Badge";
import { DataTable, type DataTableColumn } from "../components/ui/DataTable";
import { EmptyState } from "../components/ui/EmptyState";
import { MaintenancePage } from "../components/ui/MaintenancePage";
import { Modal } from "../components/ui/Modal";
import { Select } from "../components/ui/Select";
import { Spinner } from "../components/ui/Spinner";
import { TableToolbar } from "../components/ui/TableToolbar";
import { useItems, useOrder, useOrders, usePriceLists, useSubmitOrder } from "../api/queries";
import type { Item, OrderLineDetail, OrderSummary } from "../api/client";

type DraftLine = {
  itemId: number;
  quantity: number;
};

const orderStatuses = ["ALL", "SUBMITTED", "PENDING_APPROVAL"] as const;
type OrderStatusFilter = (typeof orderStatuses)[number];

function newOrderKey() {
  const randomId = crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  return `ui-order-${randomId}`;
}

export function OrdersPage() {
  const orders = useOrders();
  const items = useItems();
  const priceLists = usePriceLists();
  const submitOrder = useSubmitOrder();
  const [query, setQuery] = useState("");
  const [selectedOrderId, setSelectedOrderId] = useState<number | null>(null);
  const [submitModalOpen, setSubmitModalOpen] = useState(false);
  const [lastSubmittedOrderNumber, setLastSubmittedOrderNumber] = useState<string | null>(null);
  const [idempotencyKey, setIdempotencyKey] = useState(newOrderKey);
  const [customerId, setCustomerId] = useState(1);
  const [priceListId, setPriceListId] = useState(2001);
  const [draftLines, setDraftLines] = useState<DraftLine[]>([{ itemId: 1001, quantity: 1 }]);
  const [statusFilter, setStatusFilter] = useState<OrderStatusFilter>("ALL");
  const selectedOrder = useOrder(selectedOrderId);
  const orderRows = orders.data ?? [];
  const normalizedQuery = query.trim().toLowerCase();
  const filteredOrders = orderRows.filter((order) => {
    const matchesStatus = statusFilter === "ALL" || order.status === statusFilter;
    const matchesQuery =
      !normalizedQuery ||
      `${order.orderNumber} ${order.customerName} ${order.status} ${order.currency}`
        .toLowerCase()
        .includes(normalizedQuery);
    return matchesStatus && matchesQuery;
  });
  const usdRevenue = orderRows
    .filter((order) => order.currency === "USD")
    .reduce((total, order) => total + order.orderTotal, 0);
  const pendingApprovalCount = orderRows.filter((order) => order.status === "PENDING_APPROVAL").length;

  const orderColumns = useMemo<DataTableColumn<OrderSummary>[]>(
    () => [
      { key: "number", header: "Order", render: (order) => order.orderNumber },
      { key: "customer", header: "Customer", render: (order) => order.customerName },
      { key: "date", header: "Date", render: (order) => order.orderDate },
      {
        key: "status",
        header: "Status",
        render: (order) => <Badge tone={order.status === "SUBMITTED" ? "success" : "neutral"}>{order.status}</Badge>
      },
      { key: "total", header: "Total", render: (order) => `${order.currency} ${order.orderTotal.toFixed(2)}` },
      {
        key: "actions",
        header: "Actions",
        render: (order) => (
          <button
            aria-label={`View ${order.orderNumber}`}
            className="icon-button table-icon-action"
            type="button"
            onClick={() => setSelectedOrderId(order.orderId)}
          >
            <Eye aria-hidden="true" size={16} />
          </button>
        )
      }
    ],
    []
  );

  const lineColumns = useMemo<DataTableColumn<OrderLineDetail>[]>(
    () => [
      { key: "sku", header: "SKU", render: (line) => line.sku },
      { key: "item", header: "Item", render: (line) => line.itemName },
      { key: "quantity", header: "Qty", render: (line) => line.quantity },
      { key: "price", header: "Unit", render: (line) => `$${line.unitPrice.toFixed(2)}` },
      { key: "lineTotal", header: "Line Total", render: (line) => `$${line.lineTotal.toFixed(2)}` }
    ],
    []
  );

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      const order = await submitOrder.mutateAsync({
        idempotencyKey,
        request: {
          customerId,
          priceListId,
          lines: draftLines.map((line) => ({ itemId: line.itemId, quantity: line.quantity }))
        }
      });
      setSelectedOrderId(order.orderId);
      setLastSubmittedOrderNumber(order.orderNumber);
      setSubmitModalOpen(false);
      setIdempotencyKey(newOrderKey());
    } catch {
      // React Query owns the visible error state; avoid an unhandled browser-console error.
    }
  }

  function addLine() {
    const firstUnused = items.data?.find((item) => !draftLines.some((line) => line.itemId === item.itemId));
    if (firstUnused) {
      setDraftLines((current) => [...current, { itemId: firstUnused.itemId, quantity: 1 }]);
    }
  }

  function updateLine(index: number, next: DraftLine) {
    setDraftLines((current) => current.map((line, lineIndex) => (lineIndex === index ? next : line)));
  }

  function removeLine(index: number) {
    setDraftLines((current) => current.filter((_line, lineIndex) => lineIndex !== index));
  }

  const itemOptions = (items.data ?? []).map((item: Item) => ({
    value: String(item.itemId),
    label: `${item.sku} - ${item.itemName}`
  }));

  const priceListOptions = (priceLists.data ?? []).map((priceList) => ({
    value: String(priceList.priceListId),
    label: `${priceList.name} (${priceList.currency})`
  }));

  return (
    <MaintenancePage
      className="orders-page"
      eyebrow="Order workflow"
      title="Orders"
      description="Search seeded orders and submit new orders while the server owns pricing, totals, status, and order numbers."
      searchTitle="Order Search"
      searchDescription="Search by order, customer, status, or currency"
      searchControl={
        <label className="field search-field">
          <span>Search</span>
          <input
            value={query}
            placeholder="Search orders or customers..."
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
      }
      filters={
        <div className="filter-toolbar">
          <div className="filter-chip-row" aria-label="Order status filters">
            <Search aria-hidden="true" size={16} />
            {orderStatuses.map((status) => (
              <button
                className={`filter-chip ${statusFilter === status ? "active" : ""}`}
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
              >
                {status === "ALL" ? "All orders" : status.replace("_", " ")}
              </button>
            ))}
          </div>
          <button className="primary-action" type="button" onClick={() => setSubmitModalOpen(true)}>
            <Plus aria-hidden="true" size={16} />
            Submit Order
          </button>
        </div>
      }
    >
      <div className="content-grid">
        <section className="metric-strip" aria-label="Order metrics">
          <div><span>Open orders</span><strong>{orderRows.length}</strong></div>
          <div><span>USD order value</span><strong>{formatUsd(usdRevenue)}</strong></div>
          <div><span>Pending approval</span><strong>{pendingApprovalCount}</strong></div>
        </section>

        <section className="panel">
          <TableToolbar resultLabel={`${filteredOrders.length} of ${orderRows.length} orders`} />
          {lastSubmittedOrderNumber ? (
            <div className="success-note" role="status">Submitted {lastSubmittedOrderNumber}</div>
          ) : null}
          {orders.isLoading ? <Spinner /> : null}
          {orders.isError ? <EmptyState title="Orders unavailable" message={(orders.error as Error).message} /> : null}
          {orders.data && filteredOrders.length > 0 ? (
            <DataTable columns={orderColumns} rows={filteredOrders} getRowKey={(order) => order.orderId} selectable />
          ) : null}
          {orders.data && filteredOrders.length === 0 ? (
            <EmptyState title="No orders found" message="Change the search text or status filter." />
          ) : null}
        </section>
      </div>

      {selectedOrderId ? (
        <Modal
          title={selectedOrder.data?.orderNumber ?? "Order Detail"}
          description="Review server-priced order lines and totals."
          onClose={() => setSelectedOrderId(null)}
        >
          {selectedOrder.isLoading ? <Spinner /> : null}
          {selectedOrder.isError ? <EmptyState title="Order unavailable" message={(selectedOrder.error as Error).message} /> : null}
          {selectedOrder.data ? (
            <>
              <div className="price-summary">
                <div><span>Status</span><strong>{selectedOrder.data.status}</strong></div>
                <div><span>Total</span><strong>{selectedOrder.data.currency} {selectedOrder.data.orderTotal.toFixed(2)}</strong></div>
                <div><span>Customer</span><strong>{selectedOrder.data.customerName}</strong></div>
              </div>
              <DataTable columns={lineColumns} rows={selectedOrder.data.lines} getRowKey={(line) => line.orderLineId} />
            </>
          ) : null}
        </Modal>
      ) : null}

      {submitModalOpen ? (
        <Modal
          title="Submit Order"
          description="Create an order request; the backend calculates trusted prices and totals."
          onClose={() => setSubmitModalOpen(false)}
        >
          <form className="order-form" onSubmit={submit}>
            <div className="form-row">
              <label className="field">
                <span>Customer ID</span>
                <input type="number" min="1" value={customerId} onChange={(event) => setCustomerId(Number(event.target.value))} />
              </label>
              <Select
                label="Price list"
                value={String(priceListId)}
                options={priceListOptions}
                onChange={(event) => setPriceListId(Number(event.target.value))}
              />
            </div>
            {draftLines.map((line, index) => (
              <div className="form-row order-line-editor" key={index}>
                <Select
                  label={`Item ${index + 1}`}
                  value={String(line.itemId)}
                  options={itemOptions}
                  onChange={(event) => updateLine(index, { ...line, itemId: Number(event.target.value) })}
                />
                <label className="field">
                  <span>Quantity</span>
                  <input
                    type="number"
                    min="1"
                    max="999"
                    value={line.quantity}
                    onChange={(event) => updateLine(index, { ...line, quantity: Number(event.target.value) })}
                  />
                </label>
                <button className="secondary-action" type="button" disabled={draftLines.length === 1} onClick={() => removeLine(index)}>
                  Remove
                </button>
              </div>
            ))}
            <div className="button-row">
              <button className="secondary-action" type="button" onClick={addLine} disabled={(items.data?.length ?? 0) <= draftLines.length}>
                Add Line
              </button>
              <button className="primary-action" disabled={submitOrder.isPending}>
                {submitOrder.isPending ? "Submitting" : "Submit Order"}
              </button>
            </div>
            {submitOrder.isError ? (
              <div role="alert">
                <EmptyState title="Order was not submitted" message={(submitOrder.error as Error).message} />
              </div>
            ) : null}
          </form>
        </Modal>
      ) : null}
    </MaintenancePage>
  );
}

function formatUsd(value: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);
}
