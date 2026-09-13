import { BookOpen, CheckCircle2, Code2, ExternalLink, FolderOpen, ShieldCheck } from "lucide-react";
import { PageHeader } from "../components/ui/PageHeader";

type LabEntry = {
  id: string;
  group: string;
  title: string;
  html: string;
  checkpoint: string;
  principle: string;
  capability: string;
  practice: string;
  outcome: string;
};

const labs: LabEntry[] = [
  {
    id: "setup",
    group: "Prepare",
    title: "Prepare and Run the Workshop",
    html: "/course/student/setup.html",
    checkpoint: "completed-work/setup",
    principle: "Reproducible local execution",
    capability: "Codex-assisted environment setup",
    practice: "Build, start, and smoke-test the starter app",
    outcome: "Use Codex to prepare missing tools, build the application, start both services, and verify the starter dashboard."
  },
  {
    id: "01",
    group: "Foundation",
    title: "AGENTS.md, Your Project Constitution",
    html: "/course/student/lab-01-agentic-foundations.html",
    checkpoint: "completed-work/lab-01",
    principle: "Durable project instructions improve every task",
    capability: "AGENTS.md design and validation",
    practice: "Repeat a pricing fix before and after guidance",
    outcome: "Observe Codex with weak guidance, strengthen AGENTS.md with repository standards, and repeat the same task to compare observed behavior."
  },
  {
    id: "02",
    group: "Foundation",
    title: "Plan Before You Build",
    html: "/course/student/lab-02-repository-onboarding.html",
    checkpoint: "completed-work/lab-02",
    principle: "Review the approach before authorizing edits",
    capability: "Repository-grounded implementation planning",
    practice: "Create Catalog Item API",
    outcome: "Compare immediate coding with a repository-grounded plan, correct the plan, and implement only the approved work."
  },
  {
    id: "03",
    group: "Foundation",
    title: "Onboard Codex to an Unfamiliar Repository",
    html: "/course/student/lab-03-agents.html",
    checkpoint: "completed-work/lab-03",
    principle: "Bounded discovery beats repository-wide context",
    capability: "Evidence-backed repository mapping",
    practice: "Map ownership and test it on Customer search",
    outcome: "Create a compact repository map that lets Codex locate architecture, ownership, and verification paths without repeatedly scanning the entire codebase."
  },
  {
    id: "04",
    group: "Foundation",
    title: "Give Codex the Right Context",
    html: "/course/student/lab-04-context-engineering.html",
    checkpoint: "completed-work/lab-04",
    principle: "Give enough context to decide, not enough noise to drift",
    capability: "Task-specific context pack creation",
    practice: "Noisy versus bounded Customer context",
    outcome: "Separate facts, decisions, inferences, and noise, then build a focused context pack that improves the Customer search plan."
  },
  {
    id: "05",
    group: "Foundation",
    title: "Add Deterministic Guardrails with Hooks",
    html: "/course/student/lab-05-hooks-guardrails.html",
    checkpoint: "completed-work/lab-05",
    principle: "Automation should prevent obvious mistakes while humans own judgment",
    capability: "Hook configuration and trust review",
    practice: "Compare noisy and focused hook profiles",
    outcome: "Experience noisy automation, replace it with focused hooks, and decide which rules belong in deterministic checks."
  },
  {
    id: "06",
    group: "Reusable Skills",
    title: "Build the REST Service Builder Skill",
    html: "/course/student/lab-06-rest-service-builder-skill.html",
    checkpoint: "completed-work/lab-06",
    principle: "Reusable delivery patterns belong near the repository",
    capability: "Codex skill authoring",
    practice: "Spring Boot resource pattern",
    outcome: "Extract the service, repository, validation, logging, and focused-test pattern into a REST Service Builder skill that Codex can reuse."
  },
  {
    id: "07",
    group: "Reusable Skills",
    title: "Build the UI Builder Skill",
    html: "/course/student/lab-07-ui-builder-skill.html",
    checkpoint: "completed-work/lab-07",
    principle: "Consistent UI comes from reusable patterns, not screenshots alone",
    capability: "Skill-guided frontend implementation",
    practice: "enterprise maintenance page template",
    outcome: "Create a UI Builder skill that uses the shared page, search, filters, table toolbar, modal, and browser-check pattern for future screens."
  },
  {
    id: "08",
    group: "Structured Execution",
    title: "Plan Cross-Layer Work with an ExecPlan",
    html: "/course/student/lab-08-lightweight-execplan.html",
    checkpoint: "completed-work/lab-08",
    principle: "Reviewed task breakdown prevents drift",
    capability: "ExecPlan Builder in lightweight mode",
    practice: "customer search/read slice",
    outcome: "Use an ExecPlan to list work items, selected skills, affected files, checks, and human approval points before Codex edits code."
  },
  {
    id: "09",
    group: "Structured Execution",
    title: "Recover and Replan When Work Drifts",
    html: "/course/student/lab-09-agent-recovery.html",
    checkpoint: "completed-work/lab-09",
    principle: "Recovery is an engineering control, not an apology",
    capability: "Pause, summarize, narrow, and resume",
    practice: "drifting customer change",
    outcome: "Detect a run that is expanding beyond the approved plan, preserve useful work, and resume from a smaller verified contract."
  },
  {
    id: "10",
    group: "Structured Execution",
    title: "Build the Customer Service",
    html: "/course/student/lab-10-customer-service-slice.html",
    checkpoint: "completed-work/lab-10",
    principle: "Use skills to enforce service consistency",
    capability: "REST Service Builder application",
    practice: "customer onboarding API",
    outcome: "Build Customer search and read APIs plus transactional onboarding with validation, idempotency, useful errors, logging, and focused tests."
  },
  {
    id: "11",
    group: "Structured Execution",
    title: "Build the Customer Workspace",
    html: "/course/student/lab-11-customer-ui-slice.html",
    checkpoint: "completed-work/lab-11",
    principle: "User workflows need visible states and reviewable behavior",
    capability: "UI Builder application",
    practice: "customer maintenance page",
    outcome: "Build a customer maintenance page with search, filters, realistic table data, form validation, API states, and browser-visible proof."
  },
  {
    id: "12",
    group: "Tooling",
    title: "Give Codex a Least-Privilege Data Tool",
    html: "/course/student/lab-12-tool-contracts.html",
    checkpoint: "completed-work/lab-12",
    principle: "Tools should expose narrow authority and useful evidence",
    capability: "MCP tool contract design",
    practice: "SQLite read-only inspector",
    outcome: "Build and test a repository-owned SQLite inspection tool that lets Codex verify data without giving it broad database power."
  },
  {
    id: "13",
    group: "Tooling",
    title: "Verify the Application in a Browser",
    html: "/course/student/lab-13-browser-verification-gate.html",
    checkpoint: "completed-work/lab-13",
    principle: "Passing tests do not prove the user experience",
    capability: "Browser-driven manual QA",
    practice: "catalog and customer workflows",
    outcome: "Run visible browser checks that prove layout, search, filtering, modal behavior, and error states from a user's point of view."
  },
  {
    id: "14",
    group: "Tooling",
    title: "Analyze the Browser Network with HAR",
    html: "/course/student/lab-14-har-analysis.html",
    checkpoint: "completed-work/lab-14",
    principle: "Network proof catches issues tests often miss",
    capability: "HAR Analyzer",
    practice: "UI/API timing and payload review",
    outcome: "Capture and inspect HAR evidence for unnecessary requests, slow calls, failed responses, and payload mistakes before calling UI work done."
  },
  {
    id: "15",
    group: "Tooling",
    title: "Analyze Backend Runtime Behavior with JFR",
    html: "/course/student/lab-15-jfr-runtime-analysis.html",
    checkpoint: "completed-work/lab-15",
    principle: "Backend performance evidence belongs in normal delivery",
    capability: "JFR Analyzer and SQLite reconciliation",
    practice: "Customer service runtime",
    outcome: "Connect API behavior, logs, database rows, and JFR findings so backend delivery includes performance and diagnostic evidence."
  },
  {
    id: "16",
    group: "Review",
    title: "Run Independent Code Review",
    html: "/course/student/lab-16-independent-review.html",
    checkpoint: "completed-work/lab-16",
    principle: "Fresh review is different from self-confirmation",
    capability: "Code Reviewer skill",
    practice: "customer slice review",
    outcome: "Use a review-oriented pass to find behavioral risk, missing checks, weak logs, and maintainability issues before merge."
  },
  {
    id: "17",
    group: "Review",
    title: "Use Specialist Skills as a Review Team",
    html: "/course/student/lab-17-specialist-review-skills.html",
    checkpoint: "completed-work/lab-17",
    principle: "Specialists improve coverage when integration remains owned",
    capability: "Unit Test Builder, Manual QA Tester, Done Checklist Auditor",
    practice: "reviewing a customer workflow",
    outcome: "Run focused specialist reviews and reconcile their findings into one developer-owned change plan."
  },
  {
    id: "18",
    group: "Review",
    title: "Isolate Parallel Work with Git Worktrees",
    html: "/course/student/lab-18-worktrees.html",
    checkpoint: "completed-work/lab-18",
    principle: "Parallel work needs isolation and integration ownership",
    capability: "Worktree-based task isolation",
    practice: "customer UI polish plus backend validation",
    outcome: "Split independent work into isolated workspaces, compare outputs, and merge only the changes that satisfy the shared contract."
  },
  {
    id: "19",
    group: "Release Readiness",
    title: "Specify Submit Order and Its Evals",
    html: "/course/student/lab-19-order-entry-spec-evals.html",
    checkpoint: "completed-work/lab-19",
    principle: "Risk must be made executable before release work starts",
    capability: "Executable specification, trust boundaries, and eval cases",
    practice: "order entry contract",
    outcome: "Turn order-entry risks into acceptance criteria, negative cases, evaluation fixtures, and implementation boundaries."
  },
  {
    id: "20",
    group: "Release Readiness",
    title: "Build and Approve a Release ExecPlan",
    html: "/course/student/lab-20-release-execplan.html",
    checkpoint: "completed-work/lab-20",
    principle: "Release work needs explicit gates across design, code, proof, and review",
    capability: "ExecPlan Builder in release mode",
    practice: "submit order feature plan",
    outcome: "Create a release-grade ExecPlan that includes design review, technical design, skills, coding, tests, HAR, JFR, review, done audit, and PR package."
  },
  {
    id: "21",
    group: "Release Readiness",
    title: "Package the Enterprise Delivery Plugin",
    html: "/course/student/lab-21-enterprise-plugin.html",
    checkpoint: "completed-work/lab-21",
    principle: "Central teams should distribute proven workflows as governed assets",
    capability: "Plugin packaging, validation, and governed distribution",
    practice: "course delivery plugin",
    outcome: "Package the repository skills and tool contracts into a plugin-style asset with review checks, ownership notes, and rollout guidance."
  },
  {
    id: "22",
    group: "Capstone",
    title: "Deliver Submit Order",
    html: "/course/student/lab-22-submit-order-capstone.html",
    checkpoint: "completed-work/lab-22",
    principle: "The developer owns the release decision",
    capability: "End-to-end Codex delivery workflow",
    practice: "order header, lines, pricing, UI, and release package",
    outcome: "Deliver submit order through the full workflow: plan, design, implementation, tests, browser proof, HAR/JFR, data reconciliation, review, done audit, and PR-ready summary."
  }
];

const groups = [
  "Prepare",
  "Foundation",
  "Reusable Skills",
  "Structured Execution",
  "Tooling",
  "Review",
  "Release Readiness",
  "Capstone"
];

export function CourseGuidePage() {
  return (
    <section className="course-page">
      <PageHeader
        eyebrow="Learning path"
        title="Course Guide"
        description="Open each lab from this guide. If you get stuck, use its recovery folder to restore the completed source and continue."
      />

      <div className="course-summary-grid" aria-label="Course structure">
        <section className="course-summary-panel">
          <BookOpen aria-hidden="true" size={20} />
          <div>
            <span>22 labs plus setup</span>
            <strong>Student guides, a continuous workspace, and verified recovery checkpoints.</strong>
          </div>
        </section>
        <section className="course-summary-panel">
          <Code2 aria-hidden="true" size={20} />
          <div>
            <span>Progressive build</span>
            <strong>Each checkpoint becomes the recovery point for the next lab.</strong>
          </div>
        </section>
        <section className="course-summary-panel">
          <ShieldCheck aria-hidden="true" size={20} />
          <div>
            <span>Enterprise delivery</span>
            <strong>AGENTS.md, skills, ExecPlan, tests, browser checks, HAR, JFR, review, and PR packaging.</strong>
          </div>
        </section>
      </div>

      {groups.map((group) => {
        const groupLabs = labs.filter((lab) => lab.group === group);

        return (
          <section className="panel course-group" key={group}>
            <div className="panel-heading">
              <h2>{group}</h2>
              <span>{groupLabs.length} {groupLabs.length === 1 ? "lab" : "labs"}</span>
            </div>
            <div className="course-table-wrap">
              <table className="data-table course-table">
                <colgroup>
                  <col className="course-column-lab" />
                  <col className="course-column-topics" />
                  <col className="course-column-outcome" />
                  <col className="course-column-guide" />
                  <col className="course-column-recovery" />
                </colgroup>
                <thead>
                  <tr>
                    <th>Lab</th>
                    <th>Topics Covered</th>
                    <th>Outcome</th>
                    <th>Guide</th>
                    <th>Recovery</th>
                  </tr>
                </thead>
                <tbody>
                  {groupLabs.map((lab) => (
                    <tr key={lab.id}>
                      <td>
                        <strong>{lab.id === "setup" ? "Setup" : `Lab ${lab.id}`}</strong>
                        <span>{lab.title}</span>
                      </td>
                      <td className="course-topics">
                        <strong>{lab.capability}</strong>
                        <span>{lab.principle}</span>
                        <span>{lab.practice}</span>
                      </td>
                      <td>{lab.outcome}</td>
                      <td>
                        <a
                          aria-label={`Open ${lab.id === "setup" ? "setup" : `Lab ${lab.id}`} HTML`}
                          className="course-link"
                          href={lab.html}
                          target="_blank"
                          rel="noreferrer"
                          title={`Open ${lab.id === "setup" ? "Setup" : `Lab ${lab.id}`} guide`}
                        >
                          <ExternalLink aria-hidden="true" size={15} />
                        </a>
                      </td>
                      <td>
                        <span
                          aria-label={`Recovery folder ${lab.checkpoint}`}
                          className="checkpoint-pill"
                          role="img"
                          title={lab.checkpoint}
                        >
                          <FolderOpen aria-hidden="true" size={15} />
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        );
      })}

      <section className="course-note">
        <CheckCircle2 aria-hidden="true" size={18} />
        <span>Business modules stay clean. Course recovery, review, and lab navigation live here.</span>
      </section>
    </section>
  );
}
