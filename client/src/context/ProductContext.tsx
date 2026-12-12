
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import {
  getProducts,
  createProduct,
  deleteProduct,
  type Product,
  type CreateProductData,
} from "../services/productService";

interface ProductContextType {
  products: Product[];
  selectedProduct: Product | null;
  setSelectedProduct: (product: Product | null) => void;
  loading: boolean;
  addProduct: (data: CreateProductData) => Promise<Product>;
  removeProduct: (productId: number) => Promise<void>;
}

const ProductContext = createContext<ProductContextType | undefined>(
  undefined
);

export function ProductProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);

  async function loadProducts(): Promise<Product[]> {
    const data = await getProducts(1);

    setProducts(data);

    setSelectedProduct((current) => {
      if (current) {
        const updated = data.find((product) => product.id === current.id);
        if (updated) return updated;
      }

      return data[0] ?? null;
    });

    return data;
  }

  useEffect(() => {
    loadProducts()
      .catch((error) => {
        console.error("Ошибка загрузки продуктов:", error);
      })
      .finally(() => setLoading(false));
  }, []);

  async function addProduct(data: CreateProductData): Promise<Product> {
    const response = await createProduct(data);
    const updatedProducts = await loadProducts();

    const newProduct = updatedProducts.find(
      (product) => product.id === Number(response.product.id)
    );

    if (!newProduct) {
      throw new Error("Продукт создан, но не найден в списке");
    }

    setSelectedProduct(newProduct);

    return newProduct;
  }

  async function removeProduct(productId: number): Promise<void> {
    await deleteProduct(productId, 1);

    const updatedProducts = await getProducts(1);
    setProducts(updatedProducts);

    setSelectedProduct((current) => {
      if (current?.id === productId) {
        return updatedProducts[0] ?? null;
      }

      return current
        ? updatedProducts.find((product) => product.id === current.id) ?? null
        : updatedProducts[0] ?? null;
    });
  }

  return (
    <ProductContext.Provider
      value={{
        products,
        selectedProduct,
        setSelectedProduct,
        loading,
        addProduct,
        removeProduct,
      }}
    >
      {children}
    </ProductContext.Provider>
  );
}

export function useProducts() {
  const context = useContext(ProductContext);

  if (!context) {
    throw new Error("useProducts должен использоваться внутри ProductProvider");
  }

  return context;
}
