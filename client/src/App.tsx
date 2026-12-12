
import { BrowserRouter, Routes, Route } from "react-router-dom";
import MainLayout from "./layouts/MainLayout";
import Dashboard from "./pages/Dashboard";
import Analytics from "./pages/Analytics";
import UsersPage from "./pages/Users";
import FunnelPage from "./pages/Funnel";
import RetentionPage from "./pages/Retention";
import { ProductProvider } from "./context/ProductContext";
import { EventProvider } from "./context/EventContext";

import "./App.css";

function App() {
  return (
    <ProductProvider>
      <EventProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<MainLayout />}>
              <Route path="/" element={<Dashboard />} />
              <Route path="/analytics" element={<Analytics />} />
              <Route path="/users" element={<UsersPage />} />
              <Route path="/funnel" element={<FunnelPage />} />
              <Route path="/retention" element={<RetentionPage />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </EventProvider>
    </ProductProvider>
  );
}

export default App;
