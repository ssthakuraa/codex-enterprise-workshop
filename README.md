# Codex Enterprise Workshop

Hands-on training for using Codex in a disciplined enterprise software delivery
workflow. The sample order application is the learning vehicle; engineering
practice is the subject.

## How To Use This Repository

Clone the `main` branch once. Complete Setup and then work through Labs 01-22 in
the same workspace. Your code, documentation, skills, and verification evidence
should accumulate as the course progresses.

Open the application dashboard and select **Course Guide** to reach the student
instructions. The same guides are available under `course/` when the application
is not running.

Start with:

```powershell
.\scripts\preflight.ps1
.\scripts\test-backend.ps1
.\scripts\test-frontend.ps1
```

## When You Get Stuck

Do not replace an uncertain or partially completed workspace with solution files.
Keep your current folder for review, record why recovery is needed, and clone the
checkpoint immediately before the lab you want to continue.

For example, to begin Lab 08 from the verified end of Lab 07:

```powershell
git clone --branch checkpoint/lab-07 `
  https://github.com/ssthakuraa/codex-enterprise-workshop.git `
  codex-workshop-recovery-lab-08
```

Checkpoint branches are escape hatches, not the normal learning path.

## Repository Shape

```text
sample-app/       Spring Boot, SQLite, React, and TypeScript application
course/           Student HTML guides
scripts/          Setup, test, run, fixture, and verification commands
.training/        Lab inputs and controlled experiments
.agents/skills/   Centrally supplied and learner-authored Codex skills
docs/learner/     Evidence and decisions you create during the course
```

The student repository is generated from a private maintainer repository. Report
course defects rather than editing publishing metadata or recovery branches.
