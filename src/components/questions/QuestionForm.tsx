"use client";

import { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Input, Label, Select } from "@/components/ui/Field";
import { RichTextEditor } from "./RichTextEditor";
import { FileDrop } from "@/components/ui/FileDrop";
import { QUESTION_TYPES } from "@/lib/validation/question.validator";
import type { Question, QuestionType } from "@/types";

type Draft = Omit<Question, "id" | "createdAt" | "updatedAt">;

const OPTION_KEYS = ["A", "B", "C", "D"];
const TYPES_WITH_OPTIONS: QuestionType[] = ["MCQ", "MultiSelect", "TrueFalse", "Match", "Sequence"];

export function QuestionForm({ open, bankId, initial, nextCode, onClose, onSave }: {
  open: boolean;
  bankId: string;
  initial?: Question | null;
  nextCode: string;
  onClose: () => void;
  onSave: (value: Draft) => void;
}) {
  const [form, setForm] = useState<Draft>({
    bankId, code: nextCode, type: "MCQ", section: "Theory", text: "",
    options: OPTION_KEYS.map((key) => ({ key, text: "" })), correctAnswer: [], explanation: "",
    difficulty: "Medium", marks: 2, negativeMarks: 0, language: "English", attachments: [],
    ...(initial ?? {}),
  });

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => setForm((prev) => ({ ...prev, [key]: value }));
  const showOptions = TYPES_WITH_OPTIONS.includes(form.type);

  const toggleCorrect = (key: string) => {
    if (form.type === "MultiSelect") {
      set("correctAnswer", form.correctAnswer.includes(key) ? form.correctAnswer.filter((k) => k !== key) : [...form.correctAnswer, key]);
    } else {
      set("correctAnswer", [key]);
    }
  };

  return (
    <Modal
      open={open}
      title={initial ? "Edit question" : "Add question"}
      subtitle="Attachments, marks and the correct answer are all stored with the question."
      onClose={onClose}
      width="lg"
      footer={<><Button variant="outline" onClick={onClose}>Cancel</Button><Button onClick={() => onSave(form)}>Save question</Button></>}
    >
      <div className="grid gap-4 sm:grid-cols-3">
        <Input label="Question code" value={form.code} onChange={(e) => set("code", e.target.value)} />
        <Select label="Question type" value={form.type} onChange={(e) => set("type", e.target.value as QuestionType)}
          options={QUESTION_TYPES.map((t) => ({ value: t, label: t }))} />
        <Select label="Section" value={form.section} onChange={(e) => set("section", e.target.value as Draft["section"])}
          options={[{ value: "Theory", label: "Theory" }, { value: "Practical", label: "Practical" }]} />
      </div>

      <div className="mt-4">
        <Label required>Question text</Label>
        <RichTextEditor value={form.text} onChange={(html) => set("text", html)} placeholder="Type the question here" />
      </div>

      {showOptions ? (
        <div className="mt-4">
          <Label>Options and correct answer</Label>
          <div className="space-y-2">
            {form.options.map((option, index) => (
              <div key={option.key} className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleCorrect(option.key)}
                  className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg border text-xs font-bold ${
                    form.correctAnswer.includes(option.key)
                      ? "border-brand-green bg-brand-green/15 text-[#4b7a1f]"
                      : "border-line text-ink-500"
                  }`}
                  aria-label={`Mark option ${option.key} correct`}
                >
                  {option.key}
                </button>
                <input
                  value={option.text}
                  placeholder={`Option ${option.key}`}
                  onChange={(e) => {
                    const options = [...form.options];
                    options[index] = { ...option, text: e.target.value };
                    set("options", options);
                  }}
                  className="h-9 w-full rounded-lg border border-line px-3 text-sm dark:border-ink-700 dark:bg-ink-900"
                />
              </div>
            ))}
          </div>
          <p className="mt-1.5 text-[11px] text-ink-300">Select the letter to mark it correct. Multiple select allows more than one.</p>
        </div>
      ) : null}

      <div className="mt-4 grid gap-4 sm:grid-cols-4">
        <Select label="Difficulty" value={form.difficulty} onChange={(e) => set("difficulty", e.target.value as Draft["difficulty"])}
          options={["Easy", "Medium", "Hard"].map((d) => ({ value: d, label: d }))} />
        <Input label="Marks" type="number" value={form.marks} onChange={(e) => set("marks", Number(e.target.value))} />
        <Input label="Negative marks" type="number" value={form.negativeMarks} onChange={(e) => set("negativeMarks", Number(e.target.value))} />
        <Select label="Language" value={form.language} onChange={(e) => set("language", e.target.value)}
          options={["English", "Tamil", "Hindi"].map((l) => ({ value: l, label: l }))} />
      </div>

      <div className="mt-4">
        <Label>Explanation</Label>
        <RichTextEditor value={form.explanation ?? ""} onChange={(html) => set("explanation", html)} placeholder="Shown to reviewers, not to candidates" />
      </div>

      <div className="mt-4">
        <Label>Attachments</Label>
        <FileDrop
          multiple
          accept="image/*,audio/*,video/*,.pdf"
          hint="Images, audio, video or documents"
          onFiles={(files) =>
            set("attachments", [
              ...form.attachments,
              ...files.map((file) => ({
                kind: (file.type.split("/")[0] === "image" ? "image" : file.type.split("/")[0] === "audio" ? "audio" : file.type.split("/")[0] === "video" ? "video" : "file") as "image" | "audio" | "video" | "file",
                name: file.name,
                url: URL.createObjectURL(file),
              })),
            ])
          }
        />
        {form.attachments.length ? (
          <ul className="mt-2 flex flex-wrap gap-2">
            {form.attachments.map((attachment) => (
              <li key={attachment.name} className="rounded-lg bg-canvas px-2.5 py-1 text-xs text-ink-700 dark:bg-ink-700/50 dark:text-ink-100">
                {attachment.kind} · {attachment.name}
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </Modal>
  );
}
