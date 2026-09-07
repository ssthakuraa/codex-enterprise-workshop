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
