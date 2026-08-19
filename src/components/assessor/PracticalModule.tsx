"use client";

import { useState } from "react";
import { Camera, CheckCircle2, Circle, Video } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input, Textarea } from "@/components/ui/Field";
import { CameraCapture } from "./CameraCapture";
import { practicalProgress, taskState } from "@/lib/services/candidateAssessment.service";
import { cn } from "@/lib/utils/cn";
import type { Candidate, PracticalTaskState, Question } from "@/types";

interface Props {
  candidate: Candidate;
  tasks: Question[];
  onSaveTask: (taskId: string, patch: Partial<PracticalTaskState>) => void;
  onPhotoEvidence: (taskId: string, dataUrl: string, file: { name: string; type: string; size: number }) => void;
  onVideoEvidence: (taskId: string, file: File) => void;
  onComplete: () => void;
}

/** Practical is its own module: task list, marks, remarks and evidence. */
export function PracticalModule({ candidate, tasks, onSaveTask, onPhotoEvidence, onVideoEvidence, onComplete }: Props) {
  const [openId, setOpenId] = useState<string | null>(tasks[0]?.id ?? null);
  const [camera, setCamera] = useState(false);
  const progress = practicalProgress(candidate, tasks);

  if (tasks.length === 0) {
    return <p className="rounded-xl border border-line px-4 py-6 text-center text-sm text-ink-500 dark:border-ink-700">No practical tasks are configured for this pack.</p>;
  }

  const task = tasks.find((item) => item.id === openId) ?? tasks[0];
  const state = taskState(candidate, task.id);

  return (
    <div className="space-y-4">
      <p className="text-xs text-ink-500">Tasks completed {progress.done} / {progress.total}</p>

      <ul className="space-y-1.5">
        {tasks.map((item, index) => {
          const itemState = taskState(candidate, item.id);
          return (
            <li key={item.id}>
              <button
                onClick={() => { setOpenId(item.id); setCamera(false); }}
                className={cn(
                  "flex w-full items-center gap-2 rounded-xl border px-3 py-2.5 text-left text-sm",
                  item.id === task.id ? "border-brand-blue" : "border-line dark:border-ink-700",
                )}
              >
                {itemState.status === "Completed"
                  ? <CheckCircle2 size={15} className="text-[#4b7a1f]" />
                  : <Circle size={15} className="text-ink-300" />}
                <span className="min-w-0 flex-1 truncate">Task {index + 1} · {item.text}</span>
                <span className="text-[11px] text-ink-500">{itemState.status}</span>
              </button>
            </li>
          );
        })}
      </ul>

      <div className="rounded-2xl border border-line bg-surface p-4 dark:border-ink-700 dark:bg-ink-900/70">
        <p className="mb-1 font-mono text-[11px] text-ink-300">{task.code} · maximum {task.marks} marks</p>
        <p className="text-sm font-medium text-ink-900 dark:text-white">{task.text}</p>

        <Input
          className="mt-3" type="number" min={0} max={task.marks} label="Marks awarded"
          value={state.marks ?? ""}
          onChange={(e) => onSaveTask(task.id, { marks: Math.min(task.marks, Math.max(0, Number(e.target.value))) })}
        />
        <Textarea
          className="mt-3" label="Observation remarks"
          value={state.remarks ?? ""}
          onChange={(e) => onSaveTask(task.id, { remarks: e.target.value })}
        />

        <div className="mt-3 grid grid-cols-2 gap-2">
          <Button variant="outline" onClick={() => setCamera((v) => !v)}><Camera size={15} /> {camera ? "Close camera" : "Capture photo"}</Button>
          <label className="cursor-pointer">
            <span className="flex h-10 items-center justify-center gap-2 rounded-lg border border-line text-sm text-ink-700 dark:text-ink-100">
              <Video size={15} /> Capture video
            </span>
            <input type="file" accept="video/*" capture="environment" className="hidden"
              onChange={(e) => { const file = e.target.files?.[0]; if (file) onVideoEvidence(task.id, file); }} />
          </label>
        </div>

        {camera ? (
          <div className="mt-3">
            <CameraCapture
              facing="environment"
              captureLabel="Capture evidence"
              saveLabel="Save evidence"
              onCaptured={(dataUrl, file) => { onPhotoEvidence(task.id, dataUrl, file); setCamera(false); }}
            />
          </div>
        ) : null}

        {state.evidence.length ? (
          <p className="mt-3 rounded-lg bg-brand-green/15 px-3 py-2 text-xs font-semibold text-[#4b7a1f]">
            ✓ Practical evidence uploaded ({state.evidence.length})
          </p>
        ) : null}

        <Button
          className="mt-3 w-full" size="lg"
          onClick={() => onSaveTask(task.id, { status: "Completed" })}
          disabled={state.status === "Completed" || state.evidence.length === 0 || state.marks == null}
        >
          {state.status === "Completed" ? "Task completed ✓" : "Complete task"}
        </Button>
        {state.evidence.length === 0 || state.marks == null ? (
          <p className="mt-2 text-xs text-ink-500">Enter marks and capture at least one photo or video before completing this task.</p>
        ) : null}
      </div>

      <Button className="w-full" size="lg" onClick={onComplete} disabled={progress.remaining > 0 || candidate.practicalStatus === "Completed"}>
        {candidate.practicalStatus === "Completed" ? "Practical completed ✓" : "Complete practical"}
      </Button>
    </div>
  );
}
