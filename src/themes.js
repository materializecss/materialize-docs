import {
  applyTheme,
  argbFromHex,
  themeFromSourceColor,
} from "@material/material-color-utilities";
import { CssGenerator } from "./css-generator";

export class Themes {
  static themePrimaryColorStorageKey = "theme-primary-color";
  static themeModeStorageKey = "theme-mode";

  constructor(document) {}

  setThemePrimaryColor(value) {
    localStorage.setItem(Themes.themePrimaryColorStorageKey, value);
    this.applyThemeProperties(this.isDarkMode());
  }

  getThemePrimaryColor() {
    let themeColor = localStorage.getItem(Themes.themePrimaryColorStorageKey);
    if (!themeColor) themeColor = "#006495";
    return themeColor;
  }

  isDarkMode() {
    // Manually stored
    const stored = localStorage.getItem(Themes.themeModeStorageKey);
    if (stored === "dark") return true;
    if (stored === "light") return false;
    // Via CSS or System
    const isDarkModeByCss =
      window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: dark)").matches;
    return isDarkModeByCss;
  }

  setLightMode() {
    this.document.documentElement.setAttribute("theme", "light");
    localStorage.setItem(Themes.themeModeStorageKey, "light");
    this.applyThemeProperties(false);
  }

  setDarkMode() {
    this.document.documentElement.setAttribute("theme", "dark");
    localStorage.setItem(Themes.themeModeStorageKey, "dark");
    this.applyThemeProperties(true);
  }

  applyThemeProperties(isDark) {
    let themeColor = this.getThemePrimaryColor();
    const color = argbFromHex(themeColor);
    const atheme = themeFromSourceColor(color);
    const target = document.body;
    document.documentElement.style.colorScheme = isDark ? "dark" : "light";
    applyTheme(atheme, {
      target: target,
      dark: isDark,
      brightnessSuffix: true,
    });
  }

  downloadCss() {
    const color = argbFromHex(this.getThemePrimaryColor());
    const generator = new CssGenerator(themeFromSourceColor(color));
    const fileLines = generator.tokens();
    this.downloadFile("tokens.module.scss", fileLines.join("\n"));
  }

  downloadFile(filename, text) {
    const element = document.createElement("a");
    element.setAttribute(
      "href",
      "data:text/plain;charset=utf-8," + encodeURIComponent(text),
    );
    element.setAttribute("download", filename);
    element.style.display = "none";
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  }

  setThemeProperty(target, targetProp, sourceProp) {
    const color = target.style.getPropertyValue(sourceProp);
    target.style.setProperty(targetProp, color);
  }
}
