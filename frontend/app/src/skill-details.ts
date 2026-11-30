export type SkillDetail = {
  summary: string;
  practice: string;
  itemDescriptions: Record<string, string>;
};

export const skillDetails: Record<string, SkillDetail> = {
  "Cloud & virtualization": {
    summary: "Cloud platforms and virtualization are where I practice provisioning, networking, identity, cost-aware architecture, and reproducible environments.",
    practice: "This group covers the live AWS Cloud Resume Challenge, AWS troubleshooting environments at TrendAI, OCI foundations, and the Proxmox host under the homelab.",
    itemDescriptions: {
      AWS: "S3, CloudFront, API Gateway, Lambda and DynamoDB in the Cloud Resume Challenge, plus EC2, VPC, routing and security groups in troubleshooting environments.",
      "Oracle Cloud Infrastructure": "Cloud foundations covering core OCI services, architecture, security, pricing, and operational concepts.",
      Proxmox: "Homelab virtualization platform used as the infrastructure layer for automated Kubernetes node provisioning.",
    },
  },
  "Containers & orchestration": {
    summary: "I use containers to make workloads portable and orchestration to turn deployment, scheduling, and recovery into repeatable platform behavior.",
    practice: "My main hands-on environment is a k3s homelab where application state, Helm configuration, and cluster operations are managed declaratively.",
    itemDescriptions: {
      "Kubernetes (k3s)": "Lightweight Kubernetes used for a single-node homelab environment, declarative deployment, service operation, and GitOps practice.",
      Docker: "Container packaging and local runtime workflows for keeping application dependencies consistent across environments.",
      Helm: "Templating and release configuration for Kubernetes workloads, including CI rendering and validation before deployment.",
    },
  },
  "Infrastructure & delivery": {
    summary: "This is the automation layer: infrastructure as code, version-controlled delivery, GitOps reconciliation, and repeatable configuration.",
    practice: "Terraform and GitHub Actions deploy this portfolio, Argo CD and Helm drive the homelab, and at work I run existing Jenkins pipelines for releases.",
    itemDescriptions: {
      Terraform: "Infrastructure as code for provisioning and reviewing cloud and homelab resources through version-controlled changes.",
      "GitHub Actions": "CI/CD workflows for typechecking, testing, Terraform validation, deployment, OIDC authentication, and smoke verification.",
      Jenkins: "Running existing Jenkins pipelines for developer-led releases across QA, UAT, and production in my NOC role. I run them; I did not design them.",
      "Argo CD": "GitOps reconciliation for keeping Kubernetes application state aligned with the desired configuration stored in Git.",
      Git: "Source control foundation for code review, branching, infrastructure changes, and deployment history.",
    },
  },
  Observability: {
    summary: "Observability gives me evidence before assumptions: health signals, logs, metrics, dashboards, and operational context for troubleshooting.",
    practice: "Grafana and Loki are daily NOC tools for me. The homelab runs Prometheus, Loki, and Grafana, and the AWS portfolio logs to CloudWatch.",
    itemDescriptions: {
      Grafana: "Daily NOC dashboards across two live sites, including tuning alert thresholds with developers, plus the homelab's own dashboards.",
      Loki: "Searching logs during NOC triage to find what changed before escalating, and collecting homelab logs through Alloy.",
      Prometheus: "Metrics collection for Kubernetes and workload monitoring in the homelab environment.",
      CloudWatch: "Lambda and API Gateway logs for the AWS visitor counter, used to verify requests and troubleshoot errors.",
    },
  },
  "Backend & data": {
    summary: "The application side of my projects: APIs, relational and key-value data, and background job queues.",
    practice: "MoniKey and the NOC Report Builder use FastAPI and PostgreSQL, the report builder adds RabbitMQ jobs, and the AWS visitor counter stores its data in DynamoDB.",
    itemDescriptions: {
      FastAPI: "Python APIs for MoniKey and the NOC Report Builder, with Pydantic validation and health endpoints for Kubernetes probes.",
      PostgreSQL: "Schemas, constraints, and exact-decimal money calculations in SQL for MoniKey, plus domain and provenance storage in the NOC Report Builder.",
      DynamoDB: "Conditional writes and transactions that keep the AWS visitor count correct under concurrent requests.",
      RabbitMQ: "Durable job dispatch in the NOC Report Builder, fed by a transactional outbox so no job is sent without a record.",
    },
  },
  "Systems & networking": {
    summary: "Reliable cloud work still depends on strong systems and networking fundamentals: operating systems, identity, name resolution, connectivity, and remote administration.",
    practice: "These skills come from enterprise support, helpdesk work, cloud scenario reproduction, and hands-on lab administration across Windows and Linux environments.",
    itemDescriptions: {
      Linux: "Command-line administration, service troubleshooting, scripting, networking, and server operations across cloud and lab environments.",
      "Windows Server": "Server administration fundamentals used in enterprise training and support-oriented infrastructure work.",
      "Active Directory": "Account, access, and identity administration experience from enterprise helpdesk operations.",
      "TCP/IP": "Core networking model used when diagnosing connectivity, routing, addressing, and application communication issues.",
      DNS: "Name-resolution troubleshooting and configuration across cloud, enterprise, and homelab environments.",
      VPN: "Remote connectivity troubleshooting with attention to routing, access, and endpoint configuration.",
      SSH: "Secure remote administration for Linux hosts, cloud instances, and homelab systems.",
      RDP: "Remote Windows administration and troubleshooting for endpoint and server environments.",
    },
  },
  "Scripting, security & tools": {
    summary: "These tools support the operational work around the platform: automation, troubleshooting, security operations, case management, and repeatable support workflows.",
    practice: "Python and shell scripting support automation, while Trend Vision One, Jira, and ITIL practices connect the technical work to structured enterprise operations.",
    itemDescriptions: {
      Python: "Backend language for the AWS Lambda visitor counter and the FastAPI services, plus automation scripts.",
      Bash: "Linux shell automation for repeatable administration, validation, and developer workflows.",
      PowerShell: "Windows-focused scripting and administration for systems and support workflows.",
      "Trend Vision One": "Enterprise security platform experience from endpoint-security SaaS technical support and workload-protection training.",
      Jira: "Issue and case workflow tracking used to organize technical investigation and communication.",
      ITIL: "Service-management concepts that support structured incident handling, documentation, and operational ownership.",
    },
  },
};
