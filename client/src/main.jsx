import VisitTracker from "./components/VisitTracker.jsx";
import BreakZone from "./components/BreakZone.jsx";
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <AuthProvider>
      <App />
      <VisitTracker />
      <BreakZone />
    </AuthProvider>
  </React.StrictMode>
);
