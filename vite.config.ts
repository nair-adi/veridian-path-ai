import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";

// Production pages may only run this app's own scripts and talk to Supabase.
// Build only: the dev server needs inline scripts for hot reload.
// style-src allows inline styles because the UI and chart libraries set them.
const contentSecurityPolicy = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self' https://*.supabase.co wss://*.supabase.co",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");

const securityHeaders = (): Plugin => ({
  name: "veridian-security-headers",
  apply: "build",
  transformIndexHtml: () => [
    {
      tag: "meta",
      attrs: { "http-equiv": "Content-Security-Policy", content: contentSecurityPolicy },
      injectTo: "head-prepend",
    },
    {
      tag: "meta",
      attrs: { name: "referrer", content: "strict-origin-when-cross-origin" },
      injectTo: "head-prepend",
    },
  ],
});

// https://vite.dev/config/
export default defineConfig(() => ({
  server: {
    // This computer only. Use "npm run dev -- --host" to open it to your network.
    host: "localhost",
    port: 8080,
  },
  plugins: [react(), securityHeaders()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
