import {
  LayoutDashboard, Layers, ListTree, FileText, Library, Grid2x2Check, UserCog, Users, Upload,
  CalendarClock, CalendarDays, CalendarCheck, CalendarX, ClipboardList, ShieldCheck, Award,
  BarChart3, Settings, ScrollText, Camera, Images,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  module: string;
  section: string;
}

export const NAVIGATION: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard, module: "dashboard", section: "Overview" },

  { label: "Qualification Packs", href: "/qualification-packs", icon: Layers, module: "qp", section: "Catalogue" },
  { label: "NOS", href: "/nos", icon: ListTree, module: "nos", section: "Catalogue" },
  { label: "Question Papers", href: "/question-papers", icon: FileText, module: "question-paper", section: "Catalogue" },
  { label: "QP Question Banks", href: "/question-banks", icon: Library, module: "question-bank", section: "Catalogue" },
  { label: "Assessment Blueprints", href: "/blueprints", icon: Grid2x2Check, module: "blueprint", section: "Catalogue" },

  { label: "Assessors", href: "/assessors", icon: UserCog, module: "assessor", section: "People" },
  { label: "Users & Access", href: "/users", icon: Users, module: "user", section: "People" },

  { label: "Bulk Candidate Upload", href: "/candidates/bulk-upload", icon: Upload, module: "candidate", section: "Operations" },
  { label: "Assessment Scheduling", href: "/batches", icon: CalendarClock, module: "batch", section: "Operations" },
  { label: "Today's Assessments", href: "/assessments/today", icon: CalendarDays, module: "batch", section: "Operations" },
  { label: "Upcoming Assessments", href: "/assessments/upcoming", icon: CalendarClock, module: "batch", section: "Operations" },
  { label: "Completed Assessments", href: "/assessments/completed", icon: CalendarCheck, module: "batch", section: "Operations" },
  { label: "Postponed Assessments", href: "/assessments/postponed", icon: CalendarX, module: "batch", section: "Operations" },
  { label: "Attendance", href: "/attendance", icon: ClipboardList, module: "attendance", section: "Operations" },
  { label: "Batch Photographs", href: "/batch-photos", icon: Camera, module: "document", section: "Operations" },
  { label: "Document Verification", href: "/document-verification", icon: ShieldCheck, module: "document", section: "Operations" },
  { label: "Assessor Evidence", href: "/evidence", icon: Images, module: "document", section: "Operations" },
  { label: "Results", href: "/results", icon: Award, module: "result", section: "Operations" },

  { label: "Reports", href: "/reports", icon: BarChart3, module: "report", section: "Insights" },
  { label: "Audit Logs", href: "/audit-logs", icon: ScrollText, module: "audit", section: "Insights" },
  { label: "Settings", href: "/settings", icon: Settings, module: "settings", section: "System" },
];

export const SECTION_ORDER = ["Overview", "Catalogue", "People", "Operations", "Insights", "System", "Assessor"];
