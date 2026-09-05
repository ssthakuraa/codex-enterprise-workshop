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
    title: "Reliable Workspace and First Run",
    html: "/course/student/setup.html",
    checkpoint: "checkpoint/setup",
    principle: "Reproducible local execution",
    capability: "Repository bootstrap and verification",
    practice: "starter runtime",
    outcome: "Prove that the cloned workspace can run tests, start the app, and be discarded without depending on a developer's global machine setup."
  },
  {
    id: "01",
    group: "Foundation",
    title: "From AI Assistance to Controlled Delivery",
    html: "/course/student/lab-01-agentic-foundations.html",
    checkpoint: "checkpoint/lab-01",
    principle: "Scope, authority, and definition of done",
    capability: "Bounded Codex execution",
    practice: "effective pricing defect",
    outcome: "Deliver one small code correction with explicit scope, observed failure, focused verification, diff review, and a clear stop condition."
  },
  {
    id: "02",
    group: "Foundation",
    title: "Repository Onboarding Without Context Flooding",
    html: "/course/student/lab-02-repository-onboarding.html",
    checkpoint: "checkpoint/lab-02",
    principle: "Architecture discovery before implementation",
    capability: "Evidence-backed repository mapping",
    practice: "catalog, pricing, and UI routes",
    outcome: "Create a compact repository map that helps Codex find ownership boundaries without reading or pasting the whole codebase."
  },
  {
    id: "03",
    group: "Foundation",
    title: "AGENTS.md as Engineering Standards",
    html: "/course/student/lab-03-agents.html",
    checkpoint: "checkpoint/lab-03",
    principle: "Durable team instructions beat repeated prompt reminders",
    capability: "Project instruction design and testing",
    practice: "logging, naming, docs, and test expectations",
    outcome: "Compare Codex output before and after AGENTS.md standards so learners can see how repository instructions improve consistency and reviewability."
  },
  {
    id: "04",
    group: "Foundation",
    title: "Context Engineering for a Real Change",
    html: "/course/student/lab-04-context-engineering.html",
    checkpoint: "checkpoint/lab-04",
    principle: "Give enough context to decide, not enough noise to drift",
    capability: "Task-specific context pack creation",
    practice: "noisy versus bounded shipping-method context",
    outcome: "Compare noisy and bounded context for the same change, then create a task-specific context pack with business rules, ownership boundaries, verification commands, and non-goals."
  },
  {
    id: "05",
    group: "Foundation",
    title: "Guardrails for Safe Local Agent Work",
    html: "/course/student/lab-05-hooks-guardrails.html",
    checkpoint: "checkpoint/lab-05",
    principle: "Automation should prevent obvious mistakes while humans own judgment",
    capability: "Hooks, permissions, and recovery scripts",
    practice: "course solution protection and smoke checks",
    outcome: "Add lightweight guardrails that protect lab assets, preserve learner work, and make repeated verification safer."
  },
  {
    id: "06",
    group: "Reusable Skills",
    title: "Build the REST Service Builder Skill",
    html: "/course/student/lab-06-rest-service-builder-skill.html",
    checkpoint: "checkpoint/lab-06",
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
    checkpoint: "checkpoint/lab-07",
    principle: "Consistent UI comes from reusable patterns, not screenshots alone",
    capability: "Skill-guided frontend implementation",
    practice: "enterprise maintenance page template",
    outcome: "Create a UI Builder skill that uses the shared page, search, filters, table toolbar, modal, and browser-check pattern for future screens."
  },
  {
    id: "08",
    group: "Structured Execution",
    title: "Plan with a Lightweight ExecPlan",
    html: "/course/student/lab-08-lightweight-execplan.html",
    checkpoint: "checkpoint/lab-08",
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
    checkpoint: "checkpoint/lab-09",
    principle: "Recovery is an engineering control, not an apology",
    capability: "Pause, summarize, narrow, and resume",
    practice: "drifting customer change",
    outcome: "Detect a run that is expanding beyond the approved plan, preserve useful work, and resume from a smaller verified contract."
  },
  {
    id: "10",
    group: "Structured Execution",
    title: "Deliver a Full Customer Service Slice",
    html: "/course/student/lab-10-customer-service-slice.html",
    checkpoint: "checkpoint/lab-10",
    principle: "Use skills to enforce service consistency",
    capability: "REST Service Builder application",
    practice: "customer onboarding API",
    outcome: "Build a transactional customer onboarding service with validation, idempotency, useful errors, logging, and focused tests."
  },
  {
    id: "11",
    group: "Structured Execution",
    title: "Deliver a Full Customer UI Slice",
    html: "/course/student/lab-11-customer-ui-slice.html",
    checkpoint: "checkpoint/lab-11",
    principle: "User workflows need visible states and reviewable behavior",
    capability: "UI Builder application",
    practice: "customer maintenance page",
    outcome: "Build a customer maintenance page with search, filters, realistic table data, form validation, API states, and browser-visible proof."
  },
  {
    id: "12",
    group: "Tooling",
    title: "Design Least-Privilege Tool Contracts",
    html: "/course/student/lab-12-tool-contracts.html",
    checkpoint: "checkpoint/lab-12",
    principle: "Tools should expose narrow authority and useful evidence",
    capability: "MCP tool contract design",
    practice: "SQLite read-only inspector",
    outcome: "Build and test a repository-owned SQLite inspection tool that lets Codex verify data without giving it broad database power."
  },
  {
    id: "13",
    group: "Tooling",
    title: "Use Browser Verification as a Development Gate",
    html: "/course/student/lab-13-browser-verification-gate.html",
    checkpoint: "checkpoint/lab-13",
    principle: "Passing tests do not prove the user experience",
    capability: "Browser-driven manual QA",
    practice: "catalog and customer workflows",
    outcome: "Run visible browser checks that prove layout, search, filtering, modal behavior, and error states from a user's point of view."
  },
  {
    id: "14",
    group: "Tooling",
    title: "Analyze HAR Evidence",
    html: "/course/student/lab-14-har-analysis.html",
    checkpoint: "checkpoint/lab-14",
    principle: "Network proof catches issues tests often miss",
    capability: "HAR Analyzer",
    practice: "UI/API timing and payload review",
    outcome: "Capture and inspect HAR evidence for unnecessary requests, slow calls, failed responses, and payload mistakes before calling UI work done."
  },
  {
    id: "15",
    group: "Tooling",
    title: "Analyze JFR and Runtime Data",
    html: "/course/student/lab-15-jfr-runtime-analysis.html",
    checkpoint: "checkpoint/lab-15",
    principle: "Backend performance evidence belongs in normal delivery",
    capability: "JFR Analyzer and SQLite reconciliation",
    practice: "customer/order service runtime",
    outcome: "Connect API behavior, logs, database rows, and JFR findings so backend delivery includes performance and diagnostic evidence."
  },
  {
    id: "16",
    group: "Review",
    title: "Run Independent Code Review",
    html: "/course/student/lab-16-independent-review.html",
    checkpoint: "checkpoint/lab-16",
    principle: "Fresh review is different from self-confirmation",
    capability: "Code Reviewer skill",
    practice: "customer slice review",
    outcome: "Use a review-oriented pass to find behavioral risk, missing checks, weak logs, and maintainability issues before merge."
  },
  {
    id: "17",
    group: "Review",
    title: "Use Specialist Review Skills",
    html: "/course/student/lab-17-specialist-review-skills.html",
    checkpoint: "checkpoint/lab-17",
    principle: "Specialists improve coverage when integration remains owned",
    capability: "Unit Test Builder, Manual QA Tester, Done Checklist Auditor",
    practice: "reviewing a customer workflow",
    outcome: "Run focused specialist reviews and reconcile their findings into one developer-owned change plan."
  },
  {
    id: "18",
    group: "Review",
    title: "Parallelize Safely with Worktrees",
    html: "/course/student/lab-18-worktrees.html",
    checkpoint: "checkpoint/lab-18",
    principle: "Parallel work needs isolation and integration ownership",
    capability: "Worktree-based task isolation",
    practice: "customer UI polish plus backend validation",
    outcome: "Split independent work into isolated workspaces, compare outputs, and merge only the changes that satisfy the shared contract."
  },
  {
    id: "19",
    group: "Release Readiness",
    title: "Specify and Evaluate Order Entry",
    html: "/course/student/lab-19-order-entry-spec-evals.html",
    checkpoint: "checkpoint/lab-19",
    principle: "Risk must be made executable before release work starts",
    capability: "Executable specification, trust boundaries, and eval cases",
    practice: "order entry contract",
    outcome: "Turn order-entry risks into acceptance criteria, negative cases, evaluation fixtures, and implementation boundaries."
  },
  {
    id: "20",
    group: "Release Readiness",
    title: "Use Release ExecPlan",
    html: "/course/student/lab-20-release-execplan.html",
    checkpoint: "checkpoint/lab-20",
    principle: "Release work needs explicit gates across design, code, proof, and review",
    capability: "ExecPlan Builder in release mode",
    practice: "submit order feature plan",
    outcome: "Create a release-grade ExecPlan that includes design review, technical design, skills, coding, tests, HAR, JFR, review, done audit, and PR package."
  },
  {
    id: "21",
    group: "Release Readiness",
    title: "Package Skills into an Enterprise Plugin",
    html: "/course/student/lab-21-enterprise-plugin.html",
    checkpoint: "checkpoint/lab-21",
    principle: "Central teams should distribute proven workflows as governed assets",
    capability: "Plugin packaging, validation, and governed distribution",
    practice: "course delivery plugin",
    outcome: "Package the repository skills and tool contracts into a plugin-style asset with review checks, ownership notes, and rollout guidance."
  },
  {
    id: "22",
    group: "Capstone",
    title: "Deliver Submit Order as a Release Candidate",
    html: "/course/student/lab-22-submit-order-capstone.html",
    checkpoint: "checkpoint/lab-22",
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
        description="Use this page as the student navigation layer for lab instructions, checkpoints, and recovery points while the application pages stay focused on business workflows."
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
              <span>{groupLabs.length} labs</span>
            </div>
            <div className="course-table-wrap">
              <table className="data-table course-table">
                <thead>
                  <tr>
                    <th>Lab</th>
                    <th>Engineering Principle</th>
                    <th>Codex Capability</th>
                    <th>Engineering Practice</th>
                    <th>Outcome</th>
                    <th>Student Guide</th>
                    <th>Checkpoint</th>
                  </tr>
                </thead>
                <tbody>
                  {groupLabs.map((lab) => (
                    <tr key={lab.id}>
                      <td>
                        <strong>{lab.id === "setup" ? "Setup" : `Lab ${lab.id}`}</strong>
                        <span>{lab.title}</span>
                      </td>
                      <td>{lab.principle}</td>
                      <td>{lab.capability}</td>
                      <td>{lab.practice}</td>
                      <td>{lab.outcome}</td>
                      <td>
                        <a
                          aria-label={`Open ${lab.id === "setup" ? "setup" : `Lab ${lab.id}`} HTML`}
                          className="course-link"
                          href={lab.html}
                          target="_blank"
                          rel="noreferrer"
                        >
                          <ExternalLink aria-hidden="true" size={15} />
                          <span>Open HTML</span>
                        </a>
                      </td>
                      <td>
                        <span className="checkpoint-pill">
                          <FolderOpen aria-hidden="true" size={15} />
                          {lab.checkpoint}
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
