import { linearLayouts, type LayoutPair } from "./geometry";
import type { TraceStep } from "./trace";

const n = (id: string, label: string, sub: string | undefined, x: number, y: number, w: number, h: number, kind: "user" | "edge" | "store" | "compute" = "compute", detail?: string) =>
  ({ id, label, sub, x, y, w, h, kind, detail });

export const homelabTopology: LayoutPair = {
  wide: {
    viewBox: [1000, 560],
    groups: [
      { id: "host", label: "Proxmox VE host", x: 130, y: 10, w: 860, h: 540, tone: "solid" },
      { id: "vm", label: "Ubuntu 22.04 VM · k3s-node-01 · 4 vCPU · 8 GB", x: 146, y: 40, w: 828, h: 490, tone: "dashed" },
      { id: "cluster", label: "Single-node k3s cluster · Calico CNI", x: 162, y: 70, w: 796, h: 440, tone: "dashed" },
      { id: "net", label: "NETWORK / ENTRY", x: 178, y: 100, w: 270, h: 395, tone: "plain" },
      { id: "work", label: "WORKLOADS / STORAGE", x: 462, y: 100, w: 200, h: 395, tone: "plain" },
      { id: "obs", label: "OBSERVABILITY", x: 676, y: 100, w: 268, h: 395, tone: "plain" },
    ],
    nodes: [
      n("client", "LAN operator", "*.homelab.local", 10, 240, 112, 80, "user", "A client on the trusted home network. Services are reached by name, on the LAN only."),
      n("pihole", "Pi-hole", "LAN DNS", 192, 130, 110, 64, "edge", "Answers LAN DNS queries for the lab's names."),
      n("unbound", "Unbound", "Recursive DNS", 322, 130, 110, 64, "edge", "Recursive resolver that Pi-hole forwards to."),
      n("metallb", "MetalLB", "Service IPs", 192, 280, 110, 64, "edge", "Gives Kubernetes Services addresses on the LAN."),
      n("traefik", "Traefik", "Ingress", 322, 280, 110, 64, "edge", "Routes HTTP and HTTPS traffic to workloads."),
      n("certmgr", "cert-manager", "Self-signed TLS", 322, 400, 110, 64, "compute", "Issues self-signed certificates for the ingress. No public certificate authority is involved."),
      n("monikey", "MoniKey", "web · API · PostgreSQL", 476, 280, 172, 64, "compute", "A three-tier finance tracker running on the cluster. See project 03."),
      n("longhorn", "Longhorn", "Persistent volumes", 476, 400, 172, 64, "store", "Persistent volumes for stateful apps."),
      n("prom", "Prometheus", "Metrics", 690, 135, 240, 56, "compute", "Metrics."),
      n("alloy", "Alloy", "Collects logs", 690, 212, 240, 56, "compute", "Collects logs."),
      n("loki", "Loki", "Logs", 690, 289, 240, 56, "store", "Stores logs."),
      n("grafana", "Grafana", "Dashboards", 690, 366, 240, 56, "compute", "Dashboards over metrics and logs."),
    ],
    edges: [
      { id: "c>p", from: "client", to: "pihole" },
      { id: "p>u", from: "pihole", to: "unbound" },
      { id: "c>m", from: "client", to: "metallb" },
      { id: "m>t", from: "metallb", to: "traefik" },
      { id: "cm>t", from: "certmgr", to: "traefik", dashed: true },
      { id: "t>mk", from: "traefik", to: "monikey" },
      { id: "mk>l", from: "monikey", to: "longhorn" },
      { id: "a>lk", from: "alloy", to: "loki", dashed: true },
      { id: "lk>g", from: "loki", to: "grafana", dashed: true },
    ],
  },
  narrow: {
    viewBox: [360, 680],
    groups: [
      { id: "host", label: "Proxmox VE host", x: 4, y: 84, w: 352, h: 588, tone: "solid" },
      { id: "vm", label: "Ubuntu VM · k3s-node-01", x: 14, y: 112, w: 332, h: 550, tone: "dashed" },
      { id: "cluster", label: "k3s · Calico", x: 24, y: 140, w: 312, h: 512, tone: "dashed" },
    ],
    nodes: [
      n("client", "LAN operator", undefined, 120, 10, 120, 50, "user"),
      n("pihole", "Pi-hole", "LAN DNS", 34, 175, 130, 56, "edge"),
      n("unbound", "Unbound", "Recursive", 196, 175, 130, 56, "edge"),
      n("metallb", "MetalLB", "Service IPs", 34, 255, 130, 56, "edge"),
      n("traefik", "Traefik", "Ingress", 196, 255, 130, 56, "edge"),
      n("monikey", "MoniKey", "web·API·DB", 34, 335, 130, 56),
      n("certmgr", "cert-manager", "TLS", 196, 335, 130, 56),
      n("longhorn", "Longhorn", "Volumes", 34, 415, 130, 56, "store"),
      n("prom", "Prometheus", undefined, 34, 495, 130, 46),
      n("alloy", "Alloy", undefined, 196, 495, 130, 46),
      n("grafana", "Grafana", undefined, 34, 575, 130, 46),
      n("loki", "Loki", undefined, 196, 575, 130, 46, "store"),
    ],
    edges: [
      { id: "c>p", from: "client", to: "pihole", fromSide: "b", toSide: "t" },
      { id: "p>u", from: "pihole", to: "unbound" },
      { id: "c>m", from: "client", to: "metallb", fromSide: "l", toSide: "t" },
      { id: "m>t", from: "metallb", to: "traefik" },
      { id: "cm>t", from: "certmgr", to: "traefik", dashed: true },
      { id: "t>mk", from: "traefik", to: "monikey", fromSide: "b", toSide: "r" },
      { id: "mk>l", from: "monikey", to: "longhorn" },
      { id: "a>lk", from: "alloy", to: "loki", dashed: true },
      { id: "lk>g", from: "loki", to: "grafana", dashed: true },
    ],
  },
};

export const requestSteps: TraceStep[] = [
  { edge: "c>p", node: "pihole", title: "Resolve the name", text: "A client on the LAN asks Pi-hole for the service name." },
  { edge: "p>u", node: "unbound", title: "Recursive lookup", text: "Pi-hole forwards recursive lookups to Unbound." },
  { edge: "c>m", node: "metallb", title: "HTTPS to the service address", text: "The client connects to the Service IP that MetalLB provides." },
  { edge: "m>t", node: "traefik", title: "Ingress", text: "Traffic reaches Traefik, the ingress controller, which terminates HTTPS. cert-manager supplies the self-signed certificates." },
  { edge: "t>mk", node: "monikey", title: "Route to the workload", text: "Traefik routes the request to the MoniKey workload." },
  { edge: "mk>l", node: "longhorn", title: "State on a volume", text: "Stateful data lives on Longhorn persistent volumes." },
];
export const topoDetails = Object.fromEntries(homelabTopology.wide.nodes.map((x) => [x.id, x.detail ?? ""]));

/* GitOps: author → validate → provision → bootstrap (gated) → reconcile. */
export const gitopsLayouts = linearLayouts([
  { id: "commit", label: "Commit", sub: "homelab-gitops repo" },
  { id: "ci", label: "GitHub Actions", sub: "Shell · YAML · Helm\nkubeconform · Terraform" },
  { id: "tf", label: "Terraform", sub: "bpg/proxmox via\nTailscale · HCP state" },
  { id: "vm", label: "Proxmox VM", sub: "Ubuntu + cloud-init", kind: "store" },
  { id: "boot", label: "bootstrap.sh", sub: "k3s + Calico" },
  { id: "gate", label: "Network test", sub: "Pod · Service · DNS", kind: "gate" },
  { id: "argo", label: "Argo CD", sub: "Root application" },
  { id: "waves", label: "Sync waves", sub: "Platform → workloads" },
  { id: "sync", label: "In sync", sub: "Prune + self-heal", kind: "store" },
], 5);
export const gitopsSteps: TraceStep[] = [
  { node: "commit", title: "Commit to the repo", text: "Terraform, bootstrap scripts and Kubernetes manifests all live in one repository." },
  { edge: "commit>ci", node: "ci", title: "Validate", text: "CI checks shell, YAML, rendered Helm applications, Kubernetes schemas and Terraform before a change can merge." },
  { edge: "ci>tf", node: "tf", title: "Terraform", text: "Terraform reaches Proxmox over Tailscale with the bpg/proxmox provider. State is in HCP Terraform." },
  { edge: "tf>vm", node: "vm", title: "A VM appears", text: "Proxmox creates the Ubuntu VM with cloud-init." },
  { edge: "vm>boot", node: "boot", title: "Bootstrap", text: "The bootstrap script installs k3s and Calico on the node." },
  { edge: "boot>gate", node: "gate", title: "Network acceptance test", text: "A throwaway pod and Service test networking and DNS before anything else runs. If this fails, bootstrap stops before Argo CD is installed." },
  { edge: "gate>argo", node: "argo", title: "Install Argo CD", text: "Only now is Argo CD installed with its root application." },
  { edge: "argo>waves", node: "waves", title: "Reconcile in order", text: "The app-of-apps watches main and syncs in ordered waves, platform first, then workloads." },
  { edge: "waves>sync", node: "sync", title: "Desired state holds", text: "Argo CD prunes and self-heals: the cluster is kept matched to main." },
];

export const GROUPS: Array<{ id: string; label: string; apps: string[] }> = [
  { id: "storage", label: "Storage", apps: ["Longhorn"] },
  { id: "ingress", label: "DNS & ingress", apps: ["Pi-hole", "Unbound", "MetalLB", "Traefik", "cert-manager"] },
  { id: "obs", label: "Monitoring", apps: ["Prometheus", "Alloy", "Loki", "Grafana"] },
  { id: "apps", label: "Apps", apps: ["MoniKey"] },
];


export const PLATES = [
  { id: "host", t: "Proxmox VE host", d: "The hypervisor. The whole cluster runs on a single Proxmox VM." },
  { id: "vm", t: "Ubuntu 22.04 VM", d: "k3s-node-01, 4 vCPU and 8 GB. Provisioned by Terraform with cloud-init." },
  { id: "k3s", t: "k3s + Calico", d: "A single k3s server node. Calico provides pod networking. There is no second node, so no high availability." },
  { id: "platform", t: "Platform services", d: "Pi-hole, Unbound, MetalLB, Traefik, cert-manager, Longhorn, Prometheus, Alloy, Loki and Grafana." },
  { id: "work", t: "Workloads", d: "MoniKey: a frontend, an API and PostgreSQL." },
];

