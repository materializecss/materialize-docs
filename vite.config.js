import { globSync } from "glob";
import path, { resolve } from "path";
import handlebars from "vite-plugin-handlebars";
import { fileURLToPath } from "node:url";
import { config } from "./config.materialize.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

let currentRoute = "";

function getMenuItem(item) {
  if (item.items) {
    const kidsIds = item.items.map((el) => el.id);
    const kidsPages = config.pages.filter((page) => kidsIds.includes(page.id));
    const hasActiveKid = kidsPages.some(
      (kid) => currentRoute === "/" + kid.url,
    );

    const activeClass = hasActiveKid ? "active" : "";
    return `<li>
      <ul class="collapsible collapsible-accordion">
        <li class="${activeClass}">
          <a class="collapsible-header waves-effect">
          ${item.icon ? `<span class="material-icons">${item.icon}</span>` : ""}
          ${item.name || ""}
          </a>
          <div class="collapsible-body">
            <ul>
              ${item.items.map((itm) => getMenuItem(itm)).join("")}
            </ul>
          </div>
        </li>
      </ul>
    </li>`;
  }

  let page = {};
  if (item.id) {
    page = config.pages.find((p) => p.id === item.id) || {};
  }
  const merged = { ...page, ...item };

  const isActive = currentRoute === "/" + merged.url;
  const activeClass = isActive ? "active" : "";
  return `<li class="${activeClass}">
    <a href="${merged.url || "#"}">
    ${merged.icon ? `<span class="material-icons">${merged.icon}</span>` : ""}
    ${merged.name || "?"}</a>
  </li>`;
}

export default {
  root: "./src",
  // css: {
  //   preprocessorOptions: {
  //     scss: {
  //       api: "modern-compiler",
  //       silenceDeprecations: ["import"],
  //       loadPaths: [resolve(__dirname, "node_modules")],
  //       importers: [
  //         {
  //           findFileUrl(url) {
  //             if (url.includes("normalize.css")) {
  //               return new URL(
  //                 `file://${resolve(__dirname, "node_modules/normalize.css/normalize.css")}`,
  //               );
  //             }
  //             if (url.includes("appbar.css")) {
  //               return new URL(
  //                 `file://${resolve(__dirname, "src/appbar/appbar.css")}`,
  //               );
  //             }
  //             return null;
  //           },
  //         },
  //       ],
  //     },
  //   },
  // },
  plugins: [
    handlebars({
      context(pagePath) {
        currentRoute = pagePath;
        const searchUrl = pagePath.substring(1);
        const index = config.pages.find((page) => page.id === "index");
        const page = config.pages.find((page) => page.url === searchUrl);

        if (page && !page.description && index) {
          page.description = index.description;
        }
        return { page, config };
      },
      helpers: {
        getmenu: (item) => getMenuItem(item),
      },
      partialDirectory: resolve(__dirname, "partials"),
    }),
  ],
  build: {
    outDir: "./../build",
    rollupOptions: {
      input: Object.fromEntries(
        globSync("src/*.html").map((file) => [
          file.slice(4, file.length - path.extname(file).length),
          resolve(__dirname, file),
        ]),
      ),
    },
  },
};
