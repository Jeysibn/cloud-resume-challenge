import { linearLayouts } from "./geometry";
import type { TraceStep } from "./trace";

export const nocLayouts = linearLayouts([
  { id: "op", label: "Operator", sub: "Requests a report", kind: "user" },
  { id: "api", label: "FastAPI", sub: "Freezes the\nReportSnapshot" },
  { id: "job", label: "Job + Outbox", sub: "One transaction", kind: "store" },
  { id: "mq", label: "RabbitMQ", sub: "References only", kind: "edge" },
  { id: "bridge", label: "Claude Code Bridge", sub: "Resolves exact\nSkillSnapshot", kind: "ghost" },
  { id: "sandbox", label: "Docker sandbox", sub: "Skill + schema", kind: "ghost" },
  { id: "valid", label: "Validated result", sub: "Checked on accept", kind: "gate" },
  { id: "compose", label: "Report Composition", sub: "Evidence + order" },
  { id: "doc", label: "ReportDocument", sub: "Application-owned", kind: "store" },
  { id: "out", label: "Web + DOCX", sub: "Two renderers" },
], 5);

export const nocSteps: TraceStep[] = [
  { node: "op", title: "Request a report", text: "An operator asks for a report on a shift. Everything on this page is fictional sample data." },
  { edge: "op>api", node: "api", title: "Freeze the evidence", text: "The API freezes a ReportSnapshot. From here on, the evidence boundary does not move." },
  { edge: "api>job", node: "job", title: "Job and outbox together", text: "The Job and its OutboxEvent commit in one transaction, so nothing is dispatched without a durable record." },
  { edge: "job>mq", node: "mq", title: "Publish after commit", text: "The dispatcher publishes only once the transaction is durable. The message carries references, not evidence bytes." },
  { edge: "mq>bridge", node: "bridge", title: "Host-side bridge", text: "The Claude Code Bridge resolves the exact skill snapshot to run." },
  { edge: "bridge>sandbox", node: "sandbox", title: "Sandboxed run", text: "The skill runs in a constrained Docker sandbox, pinned by hash and bound to a schema. This page makes no AI call." },
  { edge: "sandbox>valid", node: "valid", title: "Validate", text: "The result is checked before it is accepted. An allow-list rejects evidence references the model was not given." },
  { edge: "valid>compose", node: "compose", title: "Compose", text: "The application decides coverage, mandatory evidence and ordering from the frozen snapshot. Only the narrative is the model's." },
  { edge: "compose>doc", node: "doc", title: "One document", text: "A deterministic, renderer-neutral ReportDocument. Presentation stays separate from report policy." },
  { edge: "doc>out", node: "out", title: "Two renderers", text: "The same document feeds the web preview and the DOCX export." },
];

