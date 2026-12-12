import {
    createContext,
    useContext,
    useEffect,
    useState,
    type ReactNode,
  } from "react";
  import {
    getEvents,
    type ProductEvent,
  } from "../services/eventService";
  import { useProducts } from "./ProductContext";

  interface EventContextType {
    events: ProductEvent[];
    loading: boolean;
    refreshEvents: () => Promise<void>;
  }

  const EventContext = createContext<EventContextType | undefined>(undefined);

  export function EventProvider({ children }: { children: ReactNode }) {
    const { selectedProduct } = useProducts();
    const [events, setEvents] = useState<ProductEvent[]>([]);
    const [loading, setLoading] = useState(false);

    async function refreshEvents() {
      if (!selectedProduct) {
        setEvents([]);
        return;
      }

      setLoading(true);

      try {
        const data = await getEvents(selectedProduct.id);
        setEvents(data);
      } catch (error) {
        console.error("Ошибка загрузки событий:", error);
        setEvents([]);
      } finally {
        setLoading(false);
      }
    }

    useEffect(() => {
      refreshEvents();
    }, [selectedProduct?.id]);

    return (
      <EventContext.Provider value={{ events, loading, refreshEvents }}>
        {children}
      </EventContext.Provider>
    );
  }

  export function useEvents() {
    const context = useContext(EventContext);

    if (!context) {
      throw new Error("useEvents должен использоваться внутри EventProvider");
    }

    return context;
  }
