"use client";

import { Globe } from "lucide-react";
import { useUiStore } from "@/store/uiStore";

export const LANGUAGES = ["English", "தமிழ்", "हिन्दी", "తెలుగు", "ಕನ್ನಡ", "বাংলা"];

export function LanguageSwitch() {
  const { language, setLanguage } = useUiStore();
  return (
    <label className="hidden items-center gap-1.5 rounded-lg border border-line px-2 py-1.5 text-xs sm:flex dark:border-ink-700">
      <Globe size={14} className="text-ink-500" />
      <span className="sr-only">Portal language</span>
      <select
        value={language}
        onChange={(e) => setLanguage(e.target.value)}
        className="bg-transparent text-ink-700 focus:outline-none dark:text-ink-100"
      >
        {LANGUAGES.map((lang) => (
          <option key={lang} value={lang}>{lang}</option>
        ))}
      </select>
    </label>
  );
}
