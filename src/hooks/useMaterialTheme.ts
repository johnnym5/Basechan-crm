import { useEffect, useState } from "react";
import { argbFromHex, themeFromSourceColor, hexFromArgb } from "@material/material-color-utilities";

// Utility to convert hex to RGB components for Tailwind variables
function hexToRgbValues(hex: string) {
  // Remove hash if present
  hex = hex.replace(/^#/, '');
  
  if (hex.length === 3) {
    hex = hex.split('').map(char => char + char).join('');
  }
  
  const r = parseInt(hex.substring(0, 2), 16);
  const g = parseInt(hex.substring(2, 4), 16);
  const b = parseInt(hex.substring(4, 6), 16);
  
  // Return HSL string format standard in Shadcn (e.g., "210 40% 98%" or "260 80% 60%")
  // But wait, tailwind rgb format like "r g b" works if we map the variables correctly.
  // Actually, standard Shadcn uses HSL by default. However, we can use RGB if we update globals.css to expect RGB or raw HSL.
  // To keep it simple and accurate, we will output standard CSS variables containing HSL values.
  
  // HSL conversion
  let r_norm = r / 255;
  let g_norm = g / 255;
  let b_norm = b / 255;
  
  let max = Math.max(r_norm, g_norm, b_norm);
  let min = Math.min(r_norm, g_norm, b_norm);
  
  let h = 0;
  let s = 0;
  let l = (max + min) / 2;
  
  if (max !== min) {
    let d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    
    switch (max) {
      case r_norm: h = (g_norm - b_norm) / d + (g_norm < b_norm ? 6 : 0); break;
      case g_norm: h = (b_norm - r_norm) / d + 2; break;
      case b_norm: h = (r_norm - g_norm) / d + 4; break;
    }
    
    h /= 6;
  }
  
  return `${Math.round(h * 360)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%`;
}

export function useMaterialTheme(seedHex: string = "#6750A4") {
  const [theme, setTheme] = useState(seedHex);
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    // Check if system is dark or class is present
    const checkDark = () => {
      const matchMedia = window.matchMedia("(prefers-color-scheme: dark)");
      setIsDark(root.classList.contains("dark") || matchMedia.matches);
    };

    checkDark();

    const listener = (e: MediaQueryListEvent) => {
      if (!root.classList.contains("dark") && !root.classList.contains("light")) {
         setIsDark(e.matches);
      }
    };
    
    const observer = new MutationObserver(() => {
      checkDark();
    });
    
    observer.observe(root, { attributes: true, attributeFilter: ["class"] });
    window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", listener);
    
    return () => {
      observer.disconnect();
      window.matchMedia("(prefers-color-scheme: dark)").removeEventListener("change", listener);
    };
  }, []);

  useEffect(() => {
    // Generate the MD3 palette
    const sourceArgb = argbFromHex(theme);
    const mdTheme = themeFromSourceColor(sourceArgb);
    
    const scheme = isDark ? mdTheme.schemes.dark : mdTheme.schemes.light;
    const root = document.documentElement;

    // Helper to map color
    const setProp = (name: string, argb: number) => {
      const hex = hexFromArgb(argb);
      const hsl = hexToRgbValues(hex);
      root.style.setProperty(`--md-sys-color-${name}`, hsl);
    };

    // Core Colors
    setProp("primary", scheme.primary);
    setProp("on-primary", scheme.onPrimary);
    setProp("primary-container", scheme.primaryContainer);
    setProp("on-primary-container", scheme.onPrimaryContainer);
    
    setProp("secondary", scheme.secondary);
    setProp("on-secondary", scheme.onSecondary);
    setProp("secondary-container", scheme.secondaryContainer);
    setProp("on-secondary-container", scheme.onSecondaryContainer);

    setProp("tertiary", scheme.tertiary);
    setProp("on-tertiary", scheme.onTertiary);
    setProp("tertiary-container", scheme.tertiaryContainer);
    setProp("on-tertiary-container", scheme.onTertiaryContainer);

    setProp("error", scheme.error);
    setProp("on-error", scheme.onError);
    setProp("error-container", scheme.errorContainer);
    setProp("on-error-container", scheme.onErrorContainer);

    // Surfaces
    setProp("background", scheme.background);
    setProp("on-background", scheme.onBackground);
    setProp("surface", scheme.surface);
    setProp("on-surface", scheme.onSurface);
    setProp("surface-variant", scheme.surfaceVariant);
    setProp("on-surface-variant", scheme.onSurfaceVariant);
    
    // In MD3 utilities, surfaceContainer values are accessed slightly differently based on version, 
    // but typically we can fall back to standard surface values if containers aren't exposed directly, 
    // or we can calculate them. For stability, we'll map surface properties directly.
    root.style.setProperty("--md-sys-color-surface-container", hexToRgbValues(hexFromArgb(scheme.surfaceVariant)));
    root.style.setProperty("--md-sys-color-surface-container-low", hexToRgbValues(hexFromArgb(scheme.surface)));
    
    setProp("outline", scheme.outline);
    setProp("outline-variant", scheme.outlineVariant);

  }, [theme, isDark]);

  return { setTheme, currentTheme: theme };
}
