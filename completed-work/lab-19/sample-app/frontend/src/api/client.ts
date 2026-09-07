export type ApiResponse<T> = {
  success: boolean;
  data: T;
  message: string | null;
  timestamp: string;
};

export type Item = {
  itemId: number;
  sku: string;
  itemName: string;
  active: boolean;
};

export type PriceList = {
  priceListId: number;
  name: string;
  currency: string;
};

export type PriceListLine = {
  priceListLineId: number;
  priceListId: number;
  itemId: number;
  sku: string;
  itemName: string;
  unitPrice: number;
  effectiveStartDate: string;
  effectiveEndDate: string | null;
};

export type EffectivePrice = {
  priceListId: number;
  priceListName: string;
  currency: string;
  itemId: number;
  sku: string;
  itemName: string;
  unitPrice: number;
  asOfDate: string;
  effectiveStartDate: string;
  effectiveEndDate: string | null;
};

export type AddressRequest = {
  line1: string;
  city: string;
  region: string;
  postalCode: string;
  countryCode: string;
};

export type CustomerOnboardingRequest = {
  displayName: string;
  email: string;
  billingAddress: AddressRequest;
};

export type CustomerResponse = {
  customerId: number;
  customerNumber: string;
  displayName: string;
  email: string;
  status: string;
  billingAddress: AddressRequest;
};

export type CustomerSummary = {
  customerId: number;
  customerNumber: string;
  displayName: string;
  email: string;
  status: string;
  region: string;
};

async function getJson<T>(path: string): Promise<T> {
  const response = await fetch(path);

  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }

  const body = (await response.json()) as ApiResponse<T>;

  if (!body.success) {
    throw new Error(body.message ?? "Request failed");
  }

  return body.data;
}

async function postJson<T>(path: string, body: unknown, headers: Record<string, string> = {}): Promise<T> {
  const response = await fetch(path, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...headers
    },
    body: JSON.stringify(body)
  });

  const responseBody = (await response.json()) as ApiResponse<T>;

  if (!response.ok || !responseBody.success) {
    throw new Error(responseBody.message ?? `Request failed with status ${response.status}`);
  }

  return responseBody.data;
}

export const catalogApi = {
  listItems: () => getJson<Item[]>("/api/catalog/items"),
  listPriceLists: () => getJson<PriceList[]>("/api/catalog/price-lists"),
  listPriceListLines: (priceListId: number) =>
    getJson<PriceListLine[]>(`/api/catalog/price-lists/${priceListId}/lines`),
  getEffectivePrice: (priceListId: number, itemId: number, asOfDate: string) =>
    getJson<EffectivePrice>(
      `/api/catalog/price-lists/${priceListId}/items/${itemId}/effective-price?asOfDate=${encodeURIComponent(asOfDate)}`
    )
};

export const customerApi = {
  search: (query: string, status: string, region: string) =>
    getJson<CustomerSummary[]>(`/api/customers?q=${encodeURIComponent(query)}&status=${encodeURIComponent(status)}&region=${encodeURIComponent(region)}`),
  get: (customerId: number) => getJson<CustomerResponse>(`/api/customers/${customerId}`),
  onboard: (request: CustomerOnboardingRequest, idempotencyKey: string) =>
    postJson<CustomerResponse>("/api/customers", request, { "Idempotency-Key": idempotencyKey })
};
