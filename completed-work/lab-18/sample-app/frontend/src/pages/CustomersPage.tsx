import { Eye, Plus } from "lucide-react";
import { useMemo, useState } from "react";
import type { FormEvent } from "react";
import { Badge } from "../components/ui/Badge";
import { DataTable } from "../components/ui/DataTable";
import { EmptyState } from "../components/ui/EmptyState";
import { MaintenancePage } from "../components/ui/MaintenancePage";
import { Modal } from "../components/ui/Modal";
import { Spinner } from "../components/ui/Spinner";
import { TableToolbar } from "../components/ui/TableToolbar";
import { useCustomerDetails, useCustomerSearch, useOnboardCustomer } from "../api/queries";
import type { CustomerSummary } from "../api/client";

function newIdempotencyKey() {
  const randomId = crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  return `ui-customer-${randomId}`;
}

type CustomerForm = {
  displayName: string;
  email: string;
  line1: string;
  city: string;
  region: string;
  postalCode: string;
  countryCode: string;
};

type FormErrors = Partial<Record<keyof CustomerForm, string>>;

const customerFilters = [
  { label: "Northstar", email: "buyer@northstar.example" },
  { label: "Riverside", email: "purchasing@riverside.example" },
  { label: "Summit", email: "orders@summitgrocery.example" },
  { label: "Metro", email: "ap@metrooffice.example" },
  { label: "Lakeside", email: "procurement@lakeside.example" }
];

export function CustomersPage() {
  const [idempotencyKey, setIdempotencyKey] = useState(newIdempotencyKey);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [regionFilter, setRegionFilter] = useState("");
  const [form, setForm] = useState({
    displayName: "Northstar Coffee",
    email: "buyer@northstar.example",
    line1: "100 Market Street",
    city: "San Francisco",
    region: "CA",
    postalCode: "94105",
    countryCode: "US"
  });
  const [formErrors, setFormErrors] = useState<FormErrors>({});
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [lastCreatedCustomer, setLastCreatedCustomer] = useState<string | null>(null);
  const [selectedCustomerId, setSelectedCustomerId] = useState<number | null>(null);

  const customers = useCustomerSearch(searchQuery, statusFilter, regionFilter);
  const customerDetails = useCustomerDetails(selectedCustomerId);
  const onboardCustomer = useOnboardCustomer();

  const columns = useMemo(
    () => [
      { key: "number", header: "Number", render: (row: CustomerSummary) => row.customerNumber },
      { key: "name", header: "Name", render: (row: CustomerSummary) => row.displayName },
      { key: "email", header: "Email", render: (row: CustomerSummary) => row.email },
      { key: "status", header: "Status", render: (row: CustomerSummary) => <Badge tone={row.status === "ACTIVE" ? "success" : "neutral"}>{row.status}</Badge> },
      { key: "region", header: "Region", render: (row: CustomerSummary) => row.region },
      {
        key: "actions",
        header: "Actions",
        render: (row: CustomerSummary) => <button aria-label={`View details for ${row.customerNumber}`} className="icon-button table-icon-action" type="button" onClick={() => setSelectedCustomerId(row.customerId)}><Eye aria-hidden="true" size={16} /></button>
      }
    ],
    []
  );

  async function submitCustomer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const errors = validateCustomerForm(form);
    setFormErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }

    const request = {
      displayName: form.displayName,
      email: form.email,
      billingAddress: {
        line1: form.line1,
        city: form.city,
        region: form.region,
        postalCode: form.postalCode,
        countryCode: form.countryCode
      }
    };

    try {
      const created = await onboardCustomer.mutateAsync({ request, idempotencyKey });
      setSearchQuery(form.email);
      setLastCreatedCustomer(created.customerNumber);
      setCreateModalOpen(false);
      setIdempotencyKey(newIdempotencyKey());
    } catch {
      // React Query owns the visible error state; avoid an unhandled browser-console error.
    }
  }

  function updateField(field: keyof CustomerForm, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
    setFormErrors((current) => ({ ...current, [field]: undefined }));
  }

  return (
    <MaintenancePage
      className="customers-page"
      eyebrow="Customer Onboarding"
      title="Customers"
      description="Create a customer with a primary billing address, then search and filter the customer directory without exposing address details in the list."
      searchTitle="Customer Search"
      searchDescription="Name, number, or email"
      searchControl={
        <label className="field search-field">
          <span>Search</span>
          <input placeholder="Search by name, number, or email..." value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} />
        </label>
      }
      filters={
        <div className="filter-toolbar">
          <div className="filter-chip-row" aria-label="Customer examples">
            {customerFilters.map((filter) => (
              <button
                className={`filter-chip ${searchQuery === filter.email ? "active" : ""}`}
                key={filter.email}
                type="button"
                onClick={() => setSearchQuery(filter.email)}
              >
                {filter.label}
              </button>
            ))}
          </div>
          <label className="field compact-field"><span>Status</span><select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}><option value="">All statuses</option><option value="ACTIVE">Active</option><option value="ON_HOLD">On hold / ineligible</option></select></label>
          <label className="field compact-field"><span>Region</span><select value={regionFilter} onChange={(event) => setRegionFilter(event.target.value)}><option value="">All regions</option><option value="CA">CA</option><option value="TX">TX</option><option value="CO">CO</option><option value="ON">ON</option><option value="ENG">ENG</option></select></label>
          <button className="primary-action" type="button" onClick={() => setCreateModalOpen(true)}>
            <Plus aria-hidden="true" size={16} />
            Create Customer
          </button>
        </div>
      }
    >

      <div className="content-grid">
        <section className="metric-strip" aria-label="Customer metrics">
          <div><span>Search matches</span><strong>{customers.data?.length ?? 0}</strong></div>
          <div><span>Onboarding status</span><strong>{onboardCustomer.isPending ? "Submitting" : "Ready"}</strong></div>
          <div><span>Last created</span><strong>{lastCreatedCustomer ?? "None"}</strong></div>
        </section>
        <section className="panel">
          <TableToolbar resultLabel={`${customers.data?.length ?? 0} matching customers`} />
          {lastCreatedCustomer ? (
            <div className="success-note" role="status">Created {lastCreatedCustomer}</div>
          ) : null}

          {customers.isLoading ? <Spinner /> : null}
          {customers.isError ? <EmptyState title="Search failed" message={(customers.error as Error).message} /> : null}
          {customers.data && customers.data.length > 0 ? (
            <DataTable columns={columns} rows={customers.data} getRowKey={(customer) => customer.customerId} selectable />
          ) : null}
          {customers.data && customers.data.length === 0 ? (
            <EmptyState title="No customer found" message="Adjust the search or filters and try again." />
          ) : null}
        </section>
      </div>

      {selectedCustomerId !== null ? (
        <Modal title={customerDetails.data ? `Customer ${customerDetails.data.customerNumber}` : "Customer details"} description="Billing and account details for the selected customer." onClose={() => setSelectedCustomerId(null)}>
          {customerDetails.isLoading ? <Spinner /> : null}
          {customerDetails.isError ? <EmptyState title="Customer details unavailable" message={(customerDetails.error as Error).message} /> : null}
          {customerDetails.data ? (
            <div className="price-summary">
              <div><span>Name</span><strong>{customerDetails.data.displayName}</strong></div>
              <div><span>Email</span><strong>{customerDetails.data.email}</strong></div>
              <div><span>Status</span><strong>{customerDetails.data.status}</strong></div>
              <div><span>Billing address</span><strong>{customerDetails.data.billingAddress.line1}, {customerDetails.data.billingAddress.city}, {customerDetails.data.billingAddress.region} {customerDetails.data.billingAddress.postalCode}, {customerDetails.data.billingAddress.countryCode}</strong></div>
            </div>
          ) : null}
        </Modal>
      ) : null}

      {createModalOpen ? (
        <Modal
          title="Create Customer"
          description="Capture the required customer and billing address fields; the service validates email, address, and idempotency."
          onClose={() => setCreateModalOpen(false)}
        >
          <form className="customer-form" onSubmit={submitCustomer}>
            <div className="form-row">
              <label className="field">
                <span>Display name</span>
                <input
                  aria-invalid={Boolean(formErrors.displayName)}
                  value={form.displayName}
                  onChange={(event) => updateField("displayName", event.target.value)}
                />
                {formErrors.displayName ? <small className="field-error">{formErrors.displayName}</small> : null}
              </label>
              <label className="field">
                <span>Email</span>
                <input
                  aria-invalid={Boolean(formErrors.email)}
                  type="email"
                  value={form.email}
                  onChange={(event) => updateField("email", event.target.value)}
                />
                {formErrors.email ? <small className="field-error">{formErrors.email}</small> : null}
              </label>
            </div>
            <label className="field">
              <span>Address line 1</span>
              <input
                aria-invalid={Boolean(formErrors.line1)}
                value={form.line1}
                onChange={(event) => updateField("line1", event.target.value)}
              />
              {formErrors.line1 ? <small className="field-error">{formErrors.line1}</small> : null}
            </label>
            <div className="form-row">
              <label className="field">
                <span>City</span>
                <input
                  aria-invalid={Boolean(formErrors.city)}
                  value={form.city}
                  onChange={(event) => updateField("city", event.target.value)}
                />
                {formErrors.city ? <small className="field-error">{formErrors.city}</small> : null}
              </label>
              <label className="field">
                <span>Region</span>
                <input value={form.region} onChange={(event) => updateField("region", event.target.value)} />
              </label>
            </div>
            <div className="form-row">
              <label className="field">
                <span>Postal code</span>
                <input
                  aria-invalid={Boolean(formErrors.postalCode)}
                  value={form.postalCode}
                  onChange={(event) => updateField("postalCode", event.target.value)}
                />
                {formErrors.postalCode ? <small className="field-error">{formErrors.postalCode}</small> : null}
              </label>
              <label className="field compact-field">
                <span>Country</span>
                <input
                  aria-invalid={Boolean(formErrors.countryCode)}
                  value={form.countryCode}
                  onChange={(event) => updateField("countryCode", event.target.value)}
                />
                {formErrors.countryCode ? <small className="field-error">{formErrors.countryCode}</small> : null}
              </label>
            </div>

            <div className="button-row">
              <button className="secondary-action" type="button" onClick={() => setCreateModalOpen(false)}>
                Cancel
              </button>
              <button className="primary-action" disabled={onboardCustomer.isPending}>
                {onboardCustomer.isPending ? "Submitting" : "Create Customer"}
              </button>
            </div>
            {onboardCustomer.isError ? (
              <div role="alert">
                <EmptyState title="Customer was not created" message={(onboardCustomer.error as Error).message} />
              </div>
            ) : null}
            {Object.keys(formErrors).length > 0 ? <div role="alert" className="error-note">Correct the highlighted fields.</div> : null}
          </form>
        </Modal>
      ) : null}
    </MaintenancePage>
  );
}

function validateCustomerForm(form: CustomerForm): FormErrors {
  const errors: FormErrors = {};
  if (!form.displayName.trim()) {
    errors.displayName = "Display name is required.";
  }
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email.trim())) {
    errors.email = "Enter a valid email address.";
  }
  if (!form.line1.trim()) {
    errors.line1 = "Address line 1 is required.";
  }
  if (!form.city.trim()) {
    errors.city = "City is required.";
  }
  if (!form.postalCode.trim()) {
    errors.postalCode = "Postal code is required.";
  }
  if (!/^[A-Z]{2}$/.test(form.countryCode.trim().toUpperCase())) {
    errors.countryCode = "Use a two-letter country code.";
  }
  return errors;
}
