# Codex Enterprise Workshop

**Enterprise agentic development for software engineers · 22 self-paced labs**

A customer submits an order. The connection drops before the confirmation arrives. They try again. **What evidence would convince you that the system created exactly one order?**

In this workshop, you’ll supervise Codex through decisions like this one. You define the contract, challenge the design and approve small changes. Codex helps implement and test them. You review the diff, inspect browser and runtime evidence, and decide whether the change meets your team’s quality standards.

You’ll turn that engineering discipline into reusable project instructions, hooks, skills and release plans.

## Start here

[Watch Introduction (2:57)](https://ssthakuraa.github.io/codex-enterprise-workshop/student/watch.html#intro) · [Watch Setup (5:06)](https://ssthakuraa.github.io/codex-enterprise-workshop/student/watch.html#setup) · [Read the introduction](INTRODUCTION.md)

[Visit the Disciplined Agentic Coding YouTube channel](https://www.youtube.com/@DisciplinedAgenticCodingWithAI) for the video sequence and playlist.

You’ll need access to Codex. If you’ve already cloned the workshop, [open the course](#2-open-the-course).

### 1. Check Git and clone

Open **PowerShell on Windows** or **Terminal on macOS or Linux** in the folder where you want to keep the workshop.

```sh
git --version
```

If you don’t see a version, [install Git](https://git-scm.com/downloads) and reopen your terminal. Then run these commands once on any platform.

```sh
git clone https://github.com/ssthakuraa/codex-enterprise-workshop.git
cd codex-enterprise-workshop
git remote -v
```

### 2. Open the course

Open `course/student/index.html` in your browser from the cloned repository. Select **Start with Setup** and continue at **Step 2**.

**Videos are optional.** Introduction and Setup come with the clone. For [14 more captioned walkthroughs](https://github.com/ssthakuraa/codex-enterprise-workshop/releases/download/workshop-videos/workshop-videos.zip), extract the ZIP into the folder containing `README.md`, keep existing files and select **Watch** on the local course map.

## Course map

Work through the labs in order. [Preview the course map online](https://ssthakuraa.github.io/codex-enterprise-workshop/) or choose a chapter below.

| Stage | Chapters |
| --- | --- |
| Prepare | [Setup · Your first Codex project](https://ssthakuraa.github.io/codex-enterprise-workshop/student/setup.html) |
| Foundation | [01 · AGENTS.md](https://ssthakuraa.github.io/codex-enterprise-workshop/student/lab-01-agentic-foundations.html) • [02 · Plan before coding](https://ssthakuraa.github.io/codex-enterprise-workshop/student/lab-02-repository-onboarding.html) • [03 · Repository map](https://ssthakuraa.github.io/codex-enterprise-workshop/student/lab-03-agents.html) • [04 · Context engineering](https://ssthakuraa.github.io/codex-enterprise-workshop/student/lab-04-context-engineering.html) • [05 · Hooks](https://ssthakuraa.github.io/codex-enterprise-workshop/student/lab-05-hooks-guardrails.html) |
| Reusable Skills | [06 · REST service skill](https://ssthakuraa.github.io/codex-enterprise-workshop/student/lab-06-rest-service-builder-skill.html) • [07 · UI skill](https://ssthakuraa.github.io/codex-enterprise-workshop/student/lab-07-ui-builder-skill.html) |
| Structured Execution | [08 · ExecPlan](https://ssthakuraa.github.io/codex-enterprise-workshop/student/lab-08-lightweight-execplan.html) • [09 · Recover from drift](https://ssthakuraa.github.io/codex-enterprise-workshop/student/lab-09-agent-recovery.html) • [10 · Customer API](https://ssthakuraa.github.io/codex-enterprise-workshop/student/lab-10-customer-service-slice.html) • [11 · Customer workspace](https://ssthakuraa.github.io/codex-enterprise-workshop/student/lab-11-customer-ui-slice.html) |
| Tooling | [12 · Read-only MCP server](https://ssthakuraa.github.io/codex-enterprise-workshop/student/lab-12-tool-contracts.html) • [13 · Browser verification](https://ssthakuraa.github.io/codex-enterprise-workshop/student/lab-13-browser-verification-gate.html) • [14 · HAR analysis](https://ssthakuraa.github.io/codex-enterprise-workshop/student/lab-14-har-analysis.html) • [15 · JFR analysis](https://ssthakuraa.github.io/codex-enterprise-workshop/student/lab-15-jfr-runtime-analysis.html) |
| Review | [16 · Code review](https://ssthakuraa.github.io/codex-enterprise-workshop/student/lab-16-independent-review.html) • [17 · Specialist reviewers](https://ssthakuraa.github.io/codex-enterprise-workshop/student/lab-17-specialist-review-skills.html) • [18 · Git worktrees](https://ssthakuraa.github.io/codex-enterprise-workshop/student/lab-18-worktrees.html) |
| Release Readiness | [19 · Specification and evals](https://ssthakuraa.github.io/codex-enterprise-workshop/student/lab-19-order-entry-spec-evals.html) • [20 · Release plan](https://ssthakuraa.github.io/codex-enterprise-workshop/student/lab-20-release-execplan.html) • [21 · Delivery plugin](https://ssthakuraa.github.io/codex-enterprise-workshop/student/lab-21-enterprise-plugin.html) |
| Capstone | [22 · Submit Order](https://ssthakuraa.github.io/codex-enterprise-workshop/student/lab-22-submit-order-capstone.html) |

## The finished Order Management application

You’ll extend a working catalog with customer and order workflows. In the capstone, you’ll verify the server-calculated total and check that retrying a submission returns the same order number.

![The completed Orders page shows order ORD-00006 with two line items, a submitted status and a server-calculated total of USD 28.98.](images/order-result.png)
