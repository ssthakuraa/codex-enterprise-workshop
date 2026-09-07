import { useQuery } from "@tanstack/react-query";
import { catalogApi } from "./client";

export function useItems() {
  return useQuery({
    queryKey: ["catalog", "items"],
    queryFn: catalogApi.listItems
  });
}

export function usePriceLists() {
  return useQuery({
    queryKey: ["catalog", "price-lists"],
    queryFn: catalogApi.listPriceLists
  });
}

export function usePriceListLines(priceListId: number | null) {
  return useQuery({
    queryKey: ["catalog", "price-lists", priceListId, "lines"],
    queryFn: () => catalogApi.listPriceListLines(priceListId!),
    enabled: priceListId !== null
  });
}

export function useEffectivePrice(priceListId: number | null, itemId: number | null, asOfDate: string) {
  return useQuery({
    queryKey: ["catalog", "effective-price", priceListId, itemId, asOfDate],
    queryFn: () => catalogApi.getEffectivePrice(priceListId!, itemId!, asOfDate),
    enabled: priceListId !== null && itemId !== null && asOfDate.length > 0
  });
}
