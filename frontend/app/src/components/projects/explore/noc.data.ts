import { linearLayouts } from "./geometry";
import type { TraceStep } from "./trace";

export const nocLayouts = linearLayouts([
  { id: "op", label: "Operator", sub: "Upload JSON logs", kind: "user" },
  { id: "api", label: "Go API", sub: "Check source scope" },
  { id: "hash", label: "SHA-256", sub: "Match file bytes", kind: "gate" },
  { id: "db", label: "PostgreSQL", sub: "Record upload", kind: "store" },
], 4);

export const nocSteps: TraceStep[] = [
  { node: "op", title: "Upload a sample file", text: "An operator submits a JSON file with three log entries." },
  { edge: "op>api", node: "api", title: "Check access", text: "The server uses the operator’s session to determine which source they can access." },
  { edge: "api>hash", node: "hash", title: "Check for an exact match", text: "The API computes a SHA-256 hash of the file and checks for a match within that source scope." },
  { edge: "hash>db", node: "db", title: "Preserve the upload history", text: "The first upload adds three observations. Uploading the identical file again links a second upload to the original evidence. The count stays at three." },
];

// The guided tour follows a recurring error. Free explore lets visitors change the evidence and shift status.
export const hubLayouts = linearLayouts([
  { id: "logs", label: "Log analysis", sub: "Group timeouts" },
  { id: "history", label: "Error history", sub: "Check recurrence", kind: "store" },
  { id: "kb", label: "Knowledge base", sub: "Reuse an explanation", kind: "store" },
  { id: "shift", label: "Shift report", sub: "Attach evidence" },
  { id: "trigger", label: "Automation", sub: "Three shifts ready" },
  { id: "risk", label: "Daily risk", sub: "Verify coverage", kind: "gate" },
  { id: "period", label: "Period report", sub: "Compare trends" },
  { id: "export", label: "Report access", sub: "App or offline HTML" },
], 4);

export const hubSteps: TraceStep[] = [
  { node: "logs", title: "Investigate a timeout", text: "An engineer uploads a log. The parser groups repeated connection timeouts and keeps a reference to each source record." },
  { edge: "logs>history", node: "history", title: "Check earlier shifts", text: "The engineer finds the same pattern in yesterday’s logs. Error history keeps each occurrence separate from the pattern they share." },
  { edge: "history>kb", node: "kb", title: "Reuse a validated explanation", text: "In knowledge-assisted mode, a matching explanation saves a model call. AI can help with an unresolved pattern. The parser still owns the count." },
  { edge: "kb>shift", node: "shift", title: "Hand off the alert", text: "The engineer attaches the log and analysis to the alert. Finalizing the shift preserves the exact sources for the next reviewer." },
  { edge: "shift>trigger", node: "trigger", title: "Start the daily review", text: "With the automatic trigger enabled, the last of the night, morning and evening reports makes the day eligible for review." },
  { edge: "trigger>risk", node: "risk", title: "Check what the logs cover", text: "The daily assessment checks the shift claims against the source records. In this example, the morning log covers only part of the shift." },
  { edge: "risk>period", node: "period", title: "Compare like periods", text: "Weekly and monthly reports combine daily assessments with error history. A gap in the morning log can make a drop in timeouts inconclusive." },
  { edge: "period>export", node: "export", title: "Review the same findings offline", text: "The app and bilingual HTML export use the same report snapshot, including the warning about missing coverage." },
];
