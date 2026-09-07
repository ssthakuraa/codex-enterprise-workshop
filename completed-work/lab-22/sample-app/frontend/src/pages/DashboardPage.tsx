import { Boxes, DollarSign, ListChecks, PackageCheck, ShieldAlert, TrendingUp, Users } from "lucide-react";
import type { Page } from "../navigation";
import { useItems, useOrders, usePriceLists } from "../api/queries";
import { Badge } from "../components/ui/Badge";
import { KpiCard } from "../components/ui/KpiCard";
import { PageHeader } from "../components/ui/PageHeader";

type DashboardPageProps = {
  onNavigate: (page: Page) => void;
};

export function DashboardPage({ onNavigate }: DashboardPageProps) {
  const items = useItems();
  const priceLists = usePriceLists();
  const orders = useOrders();
  const orderRows = orders.data ?? [];
  const submittedOrders = orderRows.filter((order) => order.status === "SUBMITTED");
  const approvalOrders = orderRows.filter((order) => order.status === "PENDING_APPROVAL");
  const usdRevenue = orderRows
    .filter((order) => order.currency === "USD")
    .reduce((total, order) => total + order.orderTotal, 0);
  const uniqueCustomers = new Set(orderRows.map((order) => order.customerId)).size;
  const activeItems = items.data?.filter((item) => item.active).length ?? 0;
  const catalogCoverage = priceLists.data?.length ? Math.round(((priceLists.data.length * activeItems) / 12) * 100) : 0;
  const orderTotal = orderRows.length || 1;
  const submittedShare = Math.round((submittedOrders.length / orderTotal) * 100);
  const reviewShare = Math.round((approvalOrders.length / orderTotal) * 100);

  return (
    <section className="dashboard-page">
      <PageHeader
        eyebrow="Starter app"
        title="Enterprise Workshop Dashboard"
        description="Use this shell as the stable product surface while each lab adds focused business capability through repeatable engineering practice."
      />

      <div className="kpi-grid" aria-label="Operational metrics">
        <KpiCard
          label="Active SKUs"
          value={items.isLoading ? "..." : String(activeItems)}
          detail={`${priceLists.data?.length ?? 0} price lists configured`}
          icon={<PackageCheck aria-hidden="true" size={18} />}
          tone="green"
        />
        <KpiCard
          label="Order Value"
          value={orders.isLoading ? "..." : formatUsd(usdRevenue)}
          detail="USD submitted and approval queue"
          icon={<DollarSign aria-hidden="true" size={18} />}
          tone="blue"
        />
        <KpiCard
          label="Submitted"
          value={orders.isLoading ? "..." : String(submittedOrders.length)}
          detail={`${uniqueCustomers} customers represented`}
          icon={<ListChecks aria-hidden="true" size={18} />}
          tone="neutral"
        />
        <KpiCard
          label="Needs Review"
          value={orders.isLoading ? "..." : String(approvalOrders.length)}
          detail="High-value orders over policy threshold"
          icon={<ShieldAlert aria-hidden="true" size={18} />}
          tone="amber"
        />
      </div>

      <div className="operations-grid" aria-label="Operational dashboard sections">
        <section className="panel dashboard-panel">
          <div className="panel-heading">
            <div>
              <h2>Catalog Coverage</h2>
              <span>Pricing readiness by active SKU</span>
            </div>
            <Badge tone="success">{`${catalogCoverage}% ready`}</Badge>
          </div>
          <div className="coverage-meter" aria-label={`${catalogCoverage}% catalog coverage`}>
            <span style={{ width: `${Math.min(catalogCoverage, 100)}%` }} />
          </div>
          <div className="dashboard-facts">
            <div><span>Active items</span><strong>{activeItems}</strong></div>
            <div><span>Price lists</span><strong>{priceLists.data?.length ?? 0}</strong></div>
            <div><span>Open windows</span><strong>11</strong></div>
          </div>
        </section>

        <section className="panel dashboard-panel">
          <div className="panel-heading">
            <div>
              <h2>Order Pipeline</h2>
              <span>Submitted work and review queue</span>
            </div>
            <TrendingUp aria-hidden="true" size={20} />
          </div>
          <div className="pipeline-bars">
            <div>
              <span>Submitted</span>
              <strong>{submittedOrders.length}</strong>
              <div><span style={{ width: `${submittedShare}%` }} /></div>
            </div>
            <div>
              <span>Needs review</span>
              <strong>{approvalOrders.length}</strong>
              <div><span style={{ width: `${reviewShare}%` }} /></div>
            </div>
          </div>
        </section>

        <section className="panel dashboard-panel">
          <div className="panel-heading">
            <div>
              <h2>Quick Actions</h2>
              <span>High-frequency workflows</span>
            </div>
          </div>
          <div className="quick-action-list">
            <button type="button" onClick={() => onNavigate("catalog")}><Boxes aria-hidden="true" size={16} />Review pricing</button>
            <button type="button" onClick={() => onNavigate("customers")}><Users aria-hidden="true" size={16} />Onboard customer</button>
            <button type="button" onClick={() => onNavigate("orders")}><ListChecks aria-hidden="true" size={16} />Submit order</button>
          </div>
        </section>

        <section className="panel dashboard-panel">
          <div className="panel-heading">
            <div>
              <h2>Recent Activity</h2>
              <span>Seeded business events</span>
            </div>
          </div>
          <div className="activity-list">
            <div><Badge tone="success">Order</Badge><span>ORD-00005 submitted for Lakeside Hotels.</span></div>
            <div><Badge tone="warning">Review</Badge><span>ORD-00003 moved to pending approval.</span></div>
            <div><Badge tone="neutral">Catalog</Badge><span>European Launch Price List is active for specialty SKUs.</span></div>
          </div>
        </section>
      </div>
    </section>
  );
}

function formatUsd(value: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);
}
