import { linearLayouts, type LayoutPair } from "./geometry";
import type { TraceStep } from "./trace";

/* Runtime topology. Two lanes that never share infrastructure: website delivery
   (CloudFront + private S3) and visitor registration (API Gateway, Lambda, DynamoDB). */
export const awsRuntime: LayoutPair = {
  wide: {
    viewBox: [1000, 560],
    groups: [
      { id: "delivery", label: "WEBSITE DELIVERY · HTTPS", x: 230, y: 20, w: 750, h: 190, tone: "dashed" },
      { id: "api", label: "VISITOR REGISTRATION · API", x: 230, y: 290, w: 750, h: 250, tone: "dashed" },
    ],
    nodes: [
      { id: "browser", label: "Visitor browser", sub: "React + TypeScript", x: 20, y: 215, w: 170, h: 90, kind: "user", detail: "Loads the React site, then registers the visit with a separate request. It generates a random browser ID; if the API is unavailable the page still works." },
      { id: "cloudfront", label: "Amazon CloudFront", sub: "CDN · custom domain", x: 270, y: 70, w: 200, h: 84, kind: "edge", detail: "Serves the site over HTTPS. It is the only way to reach the bucket." },
      { id: "s3", label: "Amazon S3", sub: "Private bucket · Vite build", x: 700, y: 70, w: 230, h: 84, kind: "store", detail: "Holds the static build. Not a public website bucket: access is limited to CloudFront through Origin Access Control." },
      { id: "apigw", label: "API Gateway", sub: "HTTP API · /visits", x: 270, y: 345, w: 200, h: 84, kind: "edge", detail: "GET /visits returns the aggregate count. POST /visits registers the browser ID." },
      { id: "lambda", label: "AWS Lambda", sub: "Python 3.14", x: 530, y: 345, w: 170, h: 84, kind: "compute", detail: "Stores an HMAC-SHA256 digest of the browser ID, never the ID itself. Its role can only reach one DynamoDB table." },
      { id: "dynamodb", label: "Amazon DynamoDB", sub: "Aggregate + browser history", x: 760, y: 345, w: 200, h: 84, kind: "store", detail: "An atomic transaction records browser history and the aggregate together. TTL cleanup is asynchronous, so expired history is also reset on the next registration." },
      { id: "cloudwatch", label: "CloudWatch", sub: "Lambda logs", x: 530, y: 462, w: 170, h: 56, kind: "compute", detail: "Receives Lambda logs." },
    ],
    edges: [
      { id: "b>cf", from: "browser", to: "cloudfront", fromSide: "t", toSide: "l" },
      { id: "cf>s3", from: "cloudfront", to: "s3", label: "Origin Access Control" },
      { id: "b>api", from: "browser", to: "apigw", fromSide: "b", toSide: "l" },
      { id: "api>fn", from: "apigw", to: "lambda", label: "invoke" },
      { id: "fn>db", from: "lambda", to: "dynamodb", label: "transaction" },
      { id: "fn>cw", from: "lambda", to: "cloudwatch", dashed: true },
    ],
  },
  narrow: {
    viewBox: [360, 640],
    groups: [
      { id: "delivery", label: "WEBSITE DELIVERY", x: 150, y: 10, w: 200, h: 250, tone: "dashed" },
      { id: "api", label: "VISITOR REGISTRATION", x: 150, y: 290, w: 200, h: 340, tone: "dashed" },
    ],
    nodes: [
      { id: "browser", label: "Browser", sub: "React + TS", x: 10, y: 255, w: 110, h: 70, kind: "user" },
      { id: "cloudfront", label: "CloudFront", sub: "CDN", x: 175, y: 45, w: 150, h: 64, kind: "edge" },
      { id: "s3", label: "S3 (private)", sub: "Vite build", x: 175, y: 175, w: 150, h: 64, kind: "store" },
      { id: "apigw", label: "API Gateway", sub: "HTTP API", x: 175, y: 325, w: 150, h: 64, kind: "edge" },
      { id: "lambda", label: "Lambda", sub: "Python", x: 175, y: 440, w: 150, h: 64, kind: "compute" },
      { id: "dynamodb", label: "DynamoDB", sub: "history + total", x: 175, y: 555, w: 150, h: 64, kind: "store" },
      { id: "cloudwatch", label: "CloudWatch", x: 20, y: 440, w: 100, h: 50, kind: "compute" },
    ],
    edges: [
      { id: "b>cf", from: "browser", to: "cloudfront", fromSide: "t", toSide: "l" },
      { id: "cf>s3", from: "cloudfront", to: "s3", fromSide: "b", toSide: "t" },
      { id: "b>api", from: "browser", to: "apigw", fromSide: "b", toSide: "l" },
      { id: "api>fn", from: "apigw", to: "lambda", fromSide: "b", toSide: "t" },
      { id: "fn>db", from: "lambda", to: "dynamodb", fromSide: "b", toSide: "t" },
      { id: "fn>cw", from: "lambda", to: "cloudwatch", fromSide: "l", toSide: "r", dashed: true },
    ],
  },
};

export const awsPageSteps: TraceStep[] = [
  { edge: "b>cf", node: "cloudfront", title: "Request the site", text: "The browser requests the site over HTTPS. CloudFront answers from cache or goes to its origin." },
  { edge: "cf>s3", node: "s3", title: "Reach the private origin", text: "CloudFront reads the build from S3 through Origin Access Control. The bucket is private; there is no public website endpoint." },
  { node: "browser", title: "Page is running", text: "The React app is loaded. The API lane stays dark: registering a visit is a second, separate request." },
];

export const awsVisitSteps: TraceStep[] = [
  { edge: "b>api", node: "apigw", title: "Register the visit", text: "After load, the app sends its random browser ID to POST /visits. The count shown on the page comes from GET /visits, so a failed registration still shows the count." },
  { edge: "api>fn", node: "lambda", title: "Invoke Lambda", text: "The HTTP API invokes the Python function." },
  { edge: "fn>db", node: "dynamodb", title: "Atomic update", text: "Lambda keeps only an HMAC-SHA256 digest of the ID and updates browser history and the aggregate in one DynamoDB transaction." },
  { edge: "fn>cw", node: "cloudwatch", title: "Log", text: "Lambda logs go to CloudWatch." },
];

export const awsFrontend = linearLayouts([
  { id: "pr", label: "Pull request", sub: "Code review" },
  { id: "ci", label: "GitHub Actions", sub: "Typecheck · lint\ntests · build" },
  { id: "dispatch", label: "Manual dispatch", sub: "From merged main", kind: "gate" },
  { id: "role", label: "IAM role", sub: "OIDC · short-lived\ncredentials" },
  { id: "s3", label: "S3", sub: "Upload build", kind: "store" },
  { id: "cf", label: "CloudFront", sub: "Invalidate cache", kind: "edge" },
], 6);
export const awsFrontendSteps: TraceStep[] = [
  { node: "pr", title: "Open a pull request", text: "Changes are reviewed first. Pull requests never deploy; they only run checks." },
  { edge: "pr>ci", node: "ci", title: "CI checks", text: "Typecheck, lint, unit tests and the production build run on every pull request." },
  { edge: "ci>dispatch", node: "dispatch", title: "Merge, then dispatch", text: "Releases are started by hand from merged main. Nothing deploys automatically." },
  { edge: "dispatch>role", node: "role", title: "Assume a role with OIDC", text: "GitHub assumes an IAM role through OIDC. No long-lived AWS keys are stored in GitHub; the role trusts only this repository's main branch." },
  { edge: "role>s3", node: "s3", title: "Upload the build", text: "The role may list and put objects in the site bucket only." },
  { edge: "s3>cf", node: "cf", title: "Invalidate", text: "The role may create invalidations on one distribution." },
];
export const awsInfra = linearLayouts([
  { id: "tf", label: "Terraform config", sub: "Remote state in a\nseparate S3 backend" },
  { id: "plan", label: "terraform plan", sub: "Review the changes" },
  { id: "apply", label: "Manual apply", sub: "Only after review", kind: "gate" },
  { id: "res", label: "AWS resources", sub: "+ Lambda package", kind: "store" },
  { id: "smoke", label: "API smoke test", sub: "Read-only check" },
], 5);
export const awsInfraSteps: TraceStep[] = [
  { node: "tf", title: "Describe it in code", text: "Every V2 resource is defined in Terraform, with state in a separate S3 backend." },
  { edge: "tf>plan", node: "plan", title: "Plan", text: "terraform plan shows the proposed changes before anything is touched." },
  { edge: "plan>apply", node: "apply", title: "Reviewed apply", text: "Apply is manual and only follows review. This page's simulation never runs Terraform." },
  { edge: "apply>res", node: "res", title: "Resources and Lambda", text: "Backend changes ship the same way: Lambda changes go out through a reviewed Terraform apply." },
  { edge: "res>smoke", node: "smoke", title: "Smoke test", text: "A read-only check confirms the API responds." },
];

export const nodeDetails = Object.fromEntries(awsRuntime.wide.nodes.map((n) => [n.id, n.detail ?? ""]));


export const awsAllSteps: TraceStep[] = [...awsPageSteps, ...awsVisitSteps];
