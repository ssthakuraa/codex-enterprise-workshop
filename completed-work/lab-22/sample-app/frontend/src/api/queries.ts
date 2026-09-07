import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { catalogApi, customerApi, orderApi, type CustomerOnboardingRequest, type SubmitOrderRequest } from "./client";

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

export function useCustomerSearch(query: string, status: string, region: string) {
  return useQuery({
    queryKey: ["customers", "search", query, status, region],
    queryFn: () => customerApi.search(query, status, region)
  });
}

export function useCustomerDetails(customerId: number | null) {
  return useQuery({
    queryKey: ["customers", "detail", customerId],
    queryFn: () => customerApi.get(customerId as number),
    enabled: customerId !== null
  });
}

export function useOnboardCustomer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ request, idempotencyKey }: { request: CustomerOnboardingRequest; idempotencyKey: string }) =>
      customerApi.onboard(request, idempotencyKey),
    onSuccess: async (_customer, variables) => {
      await queryClient.invalidateQueries({ queryKey: ["customers", "search", variables.request.email] });
    }
  });
}

export function useOrders() {
  return useQuery({
    queryKey: ["orders"],
    queryFn: orderApi.listOrders
  });
}

export function useOrder(orderId: number | null) {
  return useQuery({
    queryKey: ["orders", orderId],
    queryFn: () => orderApi.getOrder(orderId!),
    enabled: orderId !== null
  });
}

export function useSubmitOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ request, idempotencyKey }: { request: SubmitOrderRequest; idempotencyKey: string }) =>
      orderApi.submit(request, idempotencyKey),
    onSuccess: async (order) => {
      await queryClient.invalidateQueries({ queryKey: ["orders"] });
      await queryClient.invalidateQueries({ queryKey: ["orders", order.orderId] });
    }
  });
}
