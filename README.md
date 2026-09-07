# Codex Enterprise Workshop

Hands-on training for using Codex in a disciplined enterprise software delivery
workflow. The sample order application is the learning vehicle; engineering
practice is the subject.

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

The first run may download JavaScript and Java dependencies. An instructor may
instead provide an offline bundle with pinned runtimes and caches under `tools/`.
The workshop requires Node.js 20 or newer, Java 17 or newer, and Maven 3.9 or newer.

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
