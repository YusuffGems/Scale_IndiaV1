import type { ReactNode } from "react";
import { AssessorGuard } from "@/components/assessor/AssessorGuard";

export default function AssessorLayout({ children }: { children: ReactNode }) {
  return <AssessorGuard>{children}</AssessorGuard>;
}
