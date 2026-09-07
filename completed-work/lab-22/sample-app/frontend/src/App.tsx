import { useState } from "react";
import { AppLayout } from "./components/app/AppLayout";
import { CatalogPage } from "./pages/CatalogPage";
import { CourseGuidePage } from "./pages/CourseGuidePage";
import { CustomersPage } from "./pages/CustomersPage";
import { DashboardPage } from "./pages/DashboardPage";
import { OrdersPage } from "./pages/OrdersPage";
import type { Page } from "./navigation";

const pages: Page[] = ["dashboard", "course", "catalog", "customers", "orders"];

function readInitialPage(): Page {
  const hashPage = window.location.hash.replace("#", "");
  return pages.includes(hashPage as Page) ? (hashPage as Page) : "dashboard";
}

export function App() {
  const [page, setPage] = useState<Page>(() => readInitialPage());

  function navigate(pageToOpen: Page) {
    window.location.hash = pageToOpen;
    setPage(pageToOpen);
  }

  return (
    <AppLayout activePage={page} onNavigate={navigate}>
      {page === "dashboard" ? <DashboardPage onNavigate={navigate} /> : null}
      {page === "course" ? <CourseGuidePage /> : null}
      {page === "catalog" ? <CatalogPage /> : null}
      {page === "customers" ? <CustomersPage /> : null}
      {page === "orders" ? <OrdersPage /> : null}
    </AppLayout>
  );
}
