# Codex Enterprise Workshop

Hands-on training for using Codex in a disciplined enterprise software delivery
workflow. The sample order application is the learning vehicle; engineering
practice is the subject.

For a controlled pilot before broad release, use the
[human student dry-run checklist](docs/HUMAN_DRY_RUN.md) alongside the labs.
Automated checks do not replace native Codex integration checks or human approval.

## How To Use This Repository

Create a training directory under your home folder and clone the `main` branch
once. On Windows PowerShell:

```powershell
$TrainingRoot = Join-Path $HOME "training"
New-Item -ItemType Directory -Force -Path $TrainingRoot | Out-Null
Set-Location $TrainingRoot
git clone https://github.com/ssthakuraa/codex-enterprise-workshop.git
Set-Location .\codex-enterprise-workshop
node scripts/workshop.mjs initialize
```

On macOS or Linux:

```bash
mkdir -p "$HOME/training"
cd "$HOME/training"
git clone https://github.com/ssthakuraa/codex-enterprise-workshop.git
cd codex-enterprise-workshop
node scripts/workshop.mjs initialize
```

Open the cloned `training/codex-enterprise-workshop` directory in Codex. Complete
Setup, then work through Labs 01–22 in the same workspace. Your application,
project instructions, skills, and plans will develop progressively.

Before starting Setup, install Git, Codex, and a supported Node.js version:
22.22.2+ within 22.x, 24.15.0+ within 24.x, or 26+. Older Node versions and
Node 23/25 do not satisfy the locked frontend dependencies. Open the
[Setup guide](course/student/setup.html) directly; the application does not need
to be running. The guide asks Codex to check your tools and, if needed, install
Java 17 or newer and Maven 3.9 or newer locally under `tools/`. The preflight
command checks prerequisites; it does not download or install them.

The first run may download runtimes and JavaScript/Java dependencies, so network
access and download approval may be needed. An instructor may instead provide
an offline bundle with pinned runtimes and caches under `tools/`.

Open the application dashboard and select **Course Guide** to reach the student
instructions. The same guides are available under `course/student/` when the
application is not running.

Start with the same commands on Windows, macOS, and Linux:

```text
node scripts/workshop.mjs preflight
node scripts/workshop.mjs test-backend
node scripts/workshop.mjs test-frontend
```

## When You Get Stuck

Each lab has an **If You Get Stuck** section. Its Codex prompt restores the
appropriate source-only state from `completed-work/lab-XX` while preserving
learner notes and excluding generated files. Use recovery only after attempting
the exercise.

## Repository Shape

```text
sample-app/       Spring Boot, SQLite, React, and TypeScript application
course/           Student HTML guides
scripts/          Setup, test, run, fixture, and verification commands
.training/        Lab inputs and controlled experiments
.agents/skills/   Centrally supplied and learner-authored Codex skills
completed-work/   Source-only recovery folders for Setup and Labs 01-22
docs/learner/     Evidence and decisions you create during the course
```

The student repository is generated from a private maintainer repository. Report
course defects rather than editing publishing metadata.
