import { defineConfig } from "vite";

export default defineConfig({
  // Relative asset paths so dist/ works from any folder, not only the domain root.
  base: "./",
  plugins: [
    {
      // Vite adds `crossorigin` to built tags; under file:// that makes the
      // browser block the stylesheet. Same-origin hosting doesn't need it.
      name: "strip-crossorigin",
      enforce: "post",
      transformIndexHtml(html) {
        // Only touch our own bundled files; Google Fonts' preconnect needs it.
        return html.replace(/<(?:link|script)\b[^>]*\bassets\/[^>]*>/g, (tag) =>
          tag.replace(/\s+crossorigin(?:="[^"]*")?/, "")
        );
      },
    },
  ],
});
