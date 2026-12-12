import { linearLayouts, type LinearItem } from "./geometry";
import { nocLayouts, nocSteps } from "./noc.data";

export const workflows = [
  { id: "upload", label: "Log intake" },
  { id: "history", label: "Error history" },
  { id: "knowledge", label: "Knowledge & AI" },
  { id: "shift", label: "Shift report" },
  { id: "risk", label: "Daily risk" },
  { id: "period", label: "Period reports" },
  { id: "automation", label: "Automation" },
] as const;

export type Workflow = typeof workflows[number]["id"];
export type AnalysisMode = "local" | "knowledge" | "ai";
export const initialCase = {
  repeat: false, recurring: true, match: true, unavailable: false,
  finalized: true, gap: false, monthly: false, scheduled: false, retry: false,
  mode: "knowledge" as AnalysisMode,
};

type Stage = [label: string, sub: string, title: string, text: string, kind?: LinearItem["kind"]];

function flow(question: string, stages: Stage[]) {
  const nodes = stages.map(([label, sub, , , kind], i) => ({ id: String(i), label, sub, kind }));
  return {
    question,
    layouts: linearLayouts(nodes, nodes.length),
    steps: stages.map(([, , title, text], i) => ({
      node: String(i), edge: i ? (i - 1) + ">" + i : undefined, title, text,
    })),
  };
}

export function scenario(view: Workflow, c: typeof initialCase) {
  const shifts = c.finalized ? "3 of 3 final" : "2 of 3 final";
  const coverage = !c.finalized ? "Evening pending" : c.gap ? "Morning gap" : "Full sample day";
  const period = c.monthly ? "Monthly" : "Weekly";
  const comparable = c.finalized && !c.gap;
  const frequency = c.recurring ? "Recurring" : "Newly observed";
  const reuse = c.mode === "knowledge" && c.match;
  const request = c.mode !== "local" && !reuse;
  const explanation = reuse ? "Reused entry" : request && !c.unavailable ? "Validated AI note" : "Local findings";
  const uploads = c.repeat ? "2 uploads" : "1 upload";
  switch (view) {
    case "upload":
      return { question: "Does uploading the same log twice change the error count?", layouts: nocLayouts, steps: nocSteps };
    case "history":
      return flow("Did the timeout happen again, or did someone upload another copy?", [
        ["Source log", uploads, "Read the source", uploads + " of shift.json contribute three records. Only the first record describes a timeout.", "store"],
        ["Pattern", "Connection timeout", "Group related errors", "The parser groups messages by service and error pattern. A retry and a recovery are separate events."],
        ["Error history", c.recurring ? "Prior match" : "No prior match", "Look for earlier events", c.recurring ? "Yesterday’s log has a separate timeout for the same service." : "The retained history contains no earlier match for this service.", "store"],
        ["Finding", frequency, "Classify the timeout", c.recurring ? "Two distinct timeouts across two days establish recurrence. Uploading the same file twice cannot do that." : "One timeout is newly observed within the available history. Older events may be outside retention."],
      ]);
    case "knowledge":
      return flow("When can the Hub explain a timeout without a new model request?", [
        ["Log analysis", frequency, "Keep the measured facts", "The parser finds one timeout in this shift. Changing analysis mode leaves that count intact."],
        ["Analysis mode", c.mode === "local" ? "Local only" : c.mode === "ai" ? "AI-assisted" : "Knowledge first", "Choose an explanation", c.mode === "knowledge" ? "Look for an applicable validated entry for this pattern and source." : c.mode === "ai" ? "Request a fresh interpretation for this eligible finding." : "Use the parsed findings without requesting or saving an AI explanation.", "gate"],
        [request ? "AI model" : reuse ? "Knowledge base" : "Parser", request ? (c.unavailable ? "Unavailable" : "Response checked") : "No model call", "Resolve the finding", reuse ? "An existing explanation matches. Reuse it without creating a duplicate revision." : !request ? "Local analysis needs no model." : c.unavailable ? "The simulated model request fails. The original counts and source references remain available." : "Check the proposed explanation against its source references before saving eligible knowledge."],
        ["Shift context", explanation, "Carry the result forward", "The shift receives the result (" + explanation.toLowerCase() + ") alongside the timeout evidence. The explanation cannot change the observation count."],
      ]);
    case "shift":
      return flow("What does the next shift inherit from this investigation?", [
        ["Alert", "08:02 timeout", "Start the handover", "The engineer records the timeout, retry and recovery in the morning shift."],
        ["Evidence", frequency, "Attach the analysis", "The report includes the analysis result (" + explanation.toLowerCase() + "). The alert links to the original log and the exact analysis run."],
        ["Shift revisions", shifts, "Check the three shifts", "Night and morning are final. " + (c.finalized ? "The evening engineer finalizes the last report." : "The evening report is still editable."), "store"],
        ["Daily review", c.finalized ? "Eligible" : "Waiting", "Check readiness", c.finalized ? "All three reports are final. The daily review still needs to check evidence coverage." : "Automatic daily review waits. An engineer can explicitly request a provisional assessment.", "gate"],
      ]);
    case "risk":
      return flow("Do the submitted reports cover the whole day?", [
        ["Shift reports", shifts, "Select the revisions", c.finalized ? "Use the finalized night, morning and evening reports." : "For this example the engineer explicitly requests a provisional review with the evening report missing.", "store"],
        ["Source check", "One timeout", "Verify the claim", "The log confirms the 08:02 timeout and 08:04 recovery. Recovery of one connection does not prove that the issue is resolved."],
        ["Coverage", c.gap ? "Missing interval" : "Windows checked", "Inspect observation windows", c.gap ? "Morning monitoring stops at 09:00 in this example. Silence after that point cannot establish normal service." : "Evidence covers the observation windows for all submitted shifts.", "gate"],
        ["Assessment", c.finalized ? (c.gap ? "Coverage warning" : "Complete") : "Provisional", "Record the assessment", frequency + " timeout. " + (comparable ? "This day can contribute to a like-for-like comparison." : "Keep the finding and disclose missing coverage in later reports.")],
      ]);
    case "period":
      return flow("Do fewer recorded timeouts show an improvement?", [
        [period + " report", c.monthly ? "Calendar month" : "Monday to Sunday", "Select comparable dates", "The example uses two equal-length periods in Manila time. All days except the sample day have complete evidence."],
        ["Daily inputs", coverage, "Select assessments", "Use the latest eligible daily revisions and error history. Carry missing shifts and observation gaps into the report.", "store"],
        ["Comparison", comparable ? "25% fewer" : "Inconclusive", "Compare timeout counts", comparable ? "The count fell from 12 to 9 over comparable observation windows, a 25% decrease." : "The count fell from 12 to 9, but missing evidence could explain the difference. The trend stays inconclusive.", "gate"],
        ["Report snapshot", "App + HTML", "Publish both views", "The app and bilingual offline HTML share the same " + period.toLowerCase() + " snapshot. " + (comparable ? "Both show the decrease." : "Both show the coverage warning.")],
      ]);
    case "automation": {
      const ready = c.scheduled || c.finalized;
      return flow("Can the same trigger queue the same work twice?", [
        ["Trigger", c.scheduled ? period + " schedule" : shifts, "Evaluate the trigger", c.scheduled ? "An enabled schedule reaches its next run in Manila time." : "The daily rule checks whether all three shift reports are final."],
        ["Eligibility", ready ? "Ready" : "Waiting", "Check the rule", ready ? "The rule is enabled and its conditions are met." : "The evening report is still a draft. The rule waits for finalization.", "gate"],
        ["PostgreSQL", !ready ? "No job" : c.retry ? "Duplicate ignored" : "Job recorded", "Check trigger identity", !ready ? "No eligible trigger means no job or outbox event." : c.retry ? "The same trigger key arrives twice. The second attempt finds the existing job." : "Record one job and its outbox event in a transaction.", "store"],
        ["Worker", ready ? "1 job" : "0 jobs", "Check the queue", ready ? "RabbitMQ wakes a worker after commit. The worker records the outcome. This simulation sends no external notification." : "No notification reaches the worker. Finalize the evening shift to make the daily rule eligible."],
      ]);
    }
  }
}
