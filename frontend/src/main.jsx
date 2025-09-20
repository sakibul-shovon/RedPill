import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { ThemeProvider } from "./context/ThemeContext";
import { UserProvider } from "./context/UserContext";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ThemeProvider>
      <UserProvider>
        <div className="bg-white dark:bg-[#181A20] min-h-screen flex flex-col">
          <App />
        </div>
      </UserProvider>
    </ThemeProvider>
  </React.StrictMode>
);
