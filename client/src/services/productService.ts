
import { apiRequest } from "./api";

export interface Product {
  id: number;
  user_id: number;
  name: string;
  description: string | null;
  category: string | null;
  created_at: string;
}

export interface CreateProductData {
  userId: number;
  name: string;
  description?: string;
  category?: string;
}

// Получение продуктов
export async function getProducts(userId: number): Promise<Product[]> {
  return apiRequest<Product[]>(`/products?userId=${userId}`);
}

// Создание продукта
export async function createProduct(
  product: CreateProductData
): Promise<{ message: string; product: Product }> {
  return apiRequest<{ message: string; product: Product }>("/products", {
    method: "POST",
    body: JSON.stringify(product),
  });
}

// Удаление продукта
export async function deleteProduct(
  productId: number,
  userId: number
): Promise<{ message: string }> {
  return apiRequest<{ message: string }>(
    `/products/${productId}?userId=${userId}`,
    {
      method: "DELETE",
    }
  );
}
