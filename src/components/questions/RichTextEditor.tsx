"use client";

import { useEffect, useRef } from "react";
import {
  Bold, Italic, Underline, List, ListOrdered, Table, Image as ImageIcon, Link2, Sigma,
} from "lucide-react";

const SYMBOLS = ["±", "×", "÷", "≤", "≥", "≠", "√", "π", "°", "µ", "Σ", "∆"];

interface Props {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
}

/** Question editor with the formatting the assessment team actually uses. */
export function RichTextEditor({ value, onChange, placeholder }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (ref.current && ref.current.innerHTML !== value) ref.current.innerHTML = value;
  }, [value]);

  const run = (command: string, argument?: string) => {
    ref.current?.focus();
    document.execCommand(command, false, argument);
    onChange(ref.current?.innerHTML ?? "");
  };

  const insert = (html: string) => {
    ref.current?.focus();
    document.execCommand("insertHTML", false, html);
    onChange(ref.current?.innerHTML ?? "");
  };

  const tools = [
    { icon: Bold, label: "Bold", run: () => run("bold") },
    { icon: Italic, label: "Italic", run: () => run("italic") },
    { icon: Underline, label: "Underline", run: () => run("underline") },
    { icon: List, label: "Bullet list", run: () => run("insertUnorderedList") },
    { icon: ListOrdered, label: "Numbered list", run: () => run("insertOrderedList") },
    { icon: Table, label: "Insert table", run: () => insert('<table border="1" style="border-collapse:collapse"><tr><td>&nbsp;</td><td>&nbsp;</td></tr><tr><td>&nbsp;</td><td>&nbsp;</td></tr></table>') },
    { icon: ImageIcon, label: "Insert image", run: () => { const url = prompt("Image URL"); if (url) insert(`<img src="${url}" alt="" style="max-width:100%" />`); } },
    { icon: Link2, label: "Insert link", run: () => { const url = prompt("Link URL"); if (url) run("createLink", url); } },
  ];

  return (
    <div className="rounded-xl border border-line dark:border-ink-700">
      <div className="flex flex-wrap items-center gap-0.5 border-b border-line px-2 py-1.5 dark:border-ink-700">
        {tools.map((tool) => (
          <button key={tool.label} type="button" title={tool.label} aria-label={tool.label} onClick={tool.run}
            className="rounded p-1.5 text-ink-500 hover:bg-canvas hover:text-brand-blue dark:hover:bg-ink-700">
            <tool.icon size={15} />
          </button>
        ))}
        <span className="mx-1 h-4 w-px bg-line" />
        <Sigma size={14} className="text-ink-300" />
        {SYMBOLS.map((symbol) => (
          <button key={symbol} type="button" onClick={() => insert(symbol)}
            className="rounded px-1.5 py-1 text-sm text-ink-500 hover:bg-canvas hover:text-brand-blue dark:hover:bg-ink-700">
            {symbol}
          </button>
        ))}
      </div>
      <div
        ref={ref}
        contentEditable
        suppressContentEditableWarning
        role="textbox"
        aria-multiline="true"
        data-placeholder={placeholder}
        onInput={(e) => onChange((e.target as HTMLDivElement).innerHTML)}
        className="min-h-[120px] px-3 py-2 text-sm text-ink-900 focus:outline-none empty:before:text-ink-300 empty:before:content-[attr(data-placeholder)] dark:text-ink-100"
      />
    </div>
  );
}
