import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import { Toaster } from "react-hot-toast";
import "./index.css";
import App from "./App.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <App />
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: "#12192f",
            color: "#f1f5f9",
            border: "1px solid rgba(148, 163, 184, 0.2)",
            borderRadius: "12px",
          },
          success: {
            iconTheme: {
              primary: "#fbbf24",
              secondary: "#0b1020",
            },
          },
          error: {
            iconTheme: {
              primary: "#fb7185",
              secondary: "#0b1020",
            },
          },
        }}
      />
    </BrowserRouter>
  </StrictMode>
);
