"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type Dispatch,
  type SetStateAction,
} from "react";

const STORAGE_KEY = "theme";
const THEMES = ["light", "dark"] as const;
type ResolvedTheme = "light" | "dark";
type ThemeSetting = ResolvedTheme | "system";

type ThemeContextValue = {
  themes: string[];
  theme?: string;
  setTheme: Dispatch<SetStateAction<string>>;
  resolvedTheme?: string;
  systemTheme?: ResolvedTheme;
};

const ThemeContext = createContext<ThemeContextValue>({
  themes: [...THEMES, "system"],
  setTheme: () => {},
});

function getSystemTheme(): ResolvedTheme {
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function resolveTheme(theme: ThemeSetting): ResolvedTheme {
  return theme === "system" ? getSystemTheme() : theme;
}

function applyTheme(resolved: ResolvedTheme, disableTransition = false) {
  const root = document.documentElement;
  let restoreTransitions: (() => void) | undefined;

  if (disableTransition) {
    const style = document.createElement("style");
    style.appendChild(
      document.createTextNode(
        "*,*::before,*::after{transition:none!important}",
      ),
    );
    document.head.appendChild(style);
    restoreTransitions = () => {
      window.getComputedStyle(document.body);
      setTimeout(() => {
        document.head.removeChild(style);
      }, 1);
    };
  }

  root.classList.remove("light", "dark");
  root.classList.add(resolved);
  root.style.colorScheme = resolved;

  restoreTransitions?.();
}

type ThemeProviderProps = {
  children: React.ReactNode;
  disableTransitionOnChange?: boolean;
};

export function ThemeProvider({
  children,
  disableTransitionOnChange = false,
}: ThemeProviderProps) {
  const [theme, setThemeState] = useState<ThemeSetting>("system");
  const [resolvedTheme, setResolvedTheme] = useState<ResolvedTheme>("light");
  const [systemTheme, setSystemTheme] = useState<ResolvedTheme>("light");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);

    try {
      const stored = localStorage.getItem(STORAGE_KEY) as ThemeSetting | null;
      if (stored === "light" || stored === "dark" || stored === "system") {
        setThemeState(stored);
      }
    } catch {
      // Ignore storage errors (private browsing, etc.)
    }
  }, []);

  useEffect(() => {
    if (!mounted) {
      return;
    }

    const resolved = resolveTheme(theme);
    setResolvedTheme(resolved);
    setSystemTheme(getSystemTheme());
    applyTheme(resolved, disableTransitionOnChange);
  }, [disableTransitionOnChange, mounted, theme]);

  useEffect(() => {
    if (!mounted) {
      return;
    }

    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const handleChange = () => {
      const nextSystemTheme = getSystemTheme();
      setSystemTheme(nextSystemTheme);

      if (theme === "system") {
        setResolvedTheme(nextSystemTheme);
        applyTheme(nextSystemTheme, disableTransitionOnChange);
      }
    };

    media.addEventListener("change", handleChange);
    return () => media.removeEventListener("change", handleChange);
  }, [disableTransitionOnChange, mounted, theme]);

  useEffect(() => {
    if (!mounted) {
      return;
    }

    const handleStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY) {
        return;
      }

      const nextTheme = (event.newValue ?? "system") as ThemeSetting;
      setThemeState(nextTheme);
    };

    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, [mounted]);

  const setTheme = useCallback<Dispatch<SetStateAction<string>>>(
    (value) => {
      setThemeState((current) => {
        const nextTheme =
          typeof value === "function" ? value(current) : value;

        if (
          nextTheme !== "light" &&
          nextTheme !== "dark" &&
          nextTheme !== "system"
        ) {
          return current;
        }

        try {
          localStorage.setItem(STORAGE_KEY, nextTheme);
        } catch {
          // Ignore storage errors
        }

        return nextTheme;
      });
    },
    [],
  );

  const value = useMemo(
    () => ({
      theme,
      setTheme,
      resolvedTheme,
      systemTheme,
      themes: [...THEMES, "system"],
    }),
    [resolvedTheme, setTheme, systemTheme, theme],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
