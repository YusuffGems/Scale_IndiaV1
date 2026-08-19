"use client";

import { create } from "zustand";

type Theme = "light" | "dark";

interface UiState {
  theme: Theme;
  sidebarOpen: boolean;
  language: string;
  revision: number;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
  toggleSidebar: () => void;
  setLanguage: (language: string) => void;
  /** Bumped after every write so lists re-read the store. */
  refresh: () => void;
}

export const useUiStore = create<UiState>((set, get) => ({
  theme: "light",
  sidebarOpen: false,
  language: "English",
  revision: 0,
  setTheme: (theme) => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    window.localStorage.setItem("si.theme", theme);
    set({ theme });
  },
  toggleTheme: () => get().setTheme(get().theme === "light" ? "dark" : "light"),
  toggleSidebar: () => set({ sidebarOpen: !get().sidebarOpen }),
  setLanguage: (language) => set({ language }),
  refresh: () => set({ revision: get().revision + 1 }),
}));
