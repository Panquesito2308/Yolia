import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { GoogleOAuthProvider } from "@react-oauth/google";
import ScrollToTop from "./components/ScrollToTop";
import App from "./App";
import "./index.css";
import "./i18n";
import "./styles/yolia-theme.css";

const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

ReactDOM.createRoot(
  document.getElementById("root")!
).render(
  <GoogleOAuthProvider clientId={googleClientId}>
    <BrowserRouter>
      <ScrollToTop />

      <App />
    </BrowserRouter>
  </GoogleOAuthProvider>
);