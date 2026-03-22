import { createRoot } from "react-dom/client";
import { RouterProvider, createBrowserRouter } from "react-router-dom";
import App from "./App.tsx";
import ErrorBoundary from "./components/ErrorBoundary.tsx";
import "./index.css";
import "./lib/i18n"; // Initialize i18next

// Lazy pages are handled inside App.tsx or here.
// To keep it clean and robust, we'll let App export the router.
import { router } from "./App.tsx";

createRoot(document.getElementById("root")!).render(
  <ErrorBoundary>
    <RouterProvider router={router} />
  </ErrorBoundary>
);
