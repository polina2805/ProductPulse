
import { apiRequest } from "./api";

export interface ProductEvent {
  id: number;
  product_id: number;
  event_name: string;
  user_identifier: string | null;
  created_at: string;
}

export async function getEvents(productId: number): Promise<ProductEvent[]> {
  return apiRequest<ProductEvent[]>(`/events?productId=${productId}`);
}

export async function createEvent(
  productId: number,
  eventName: string,
  userIdentifier: string
): Promise<{ message: string; event: ProductEvent }> {
  return apiRequest("/events", {
    method: "POST",
    body: JSON.stringify({
      productId,
      eventName,
      userIdentifier,
    }),
  });
}
