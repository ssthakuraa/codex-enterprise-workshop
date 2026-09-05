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

The repository is private during course development, so GitHub may ask you to
authenticate during the clone. Do not place access tokens in commands or files.

Open the cloned `training/codex-enterprise-workshop` directory in Codex. Complete Setup and
then work through Labs 01-22 in this same workspace. Your code, documentation,
skills, and verification evidence should accumulate as the course progresses.

Setup supports two delivery modes. A development clone uses compatible Java,
Maven, and Node installations on the machine and may download dependencies on
the first run. An offline classroom bundle includes those runtimes and caches
under `tools/`. If preflight reports Java or Maven as `BLOCKED` in this source
clone, stop and install the documented prerequisites or switch to the verified
offline bundle before treating it as an application failure.

Open the application dashboard and select **Course Guide** to reach the student
instructions. The same guides are available under `course/student/` when the
application is not running.

Start with the same commands on Windows, macOS, and Linux:

```text
node scripts/workshop.mjs preflight
node scripts/workshop.mjs test-backend
node scripts/workshop.mjs test-frontend
```

The initializer records the absolute repository root in the ignored file
`.workshop/workspace.json`. Later commands recover the path from that file after
a terminal or Codex restart:

```text
node scripts/workshop.mjs workspace-path --relative docs/learner/setup/readiness.md
```

## When You Get Stuck

Do not replace an uncertain or partially completed workspace with solution files.
Keep your current folder for review, record why recovery is needed, and clone the
checkpoint immediately before the lab you want to continue.

For example, to begin Lab 08 from the verified end of Lab 07, use this command
on Windows PowerShell:

```powershell
git clone --branch checkpoint/lab-07 `
  https://github.com/ssthakuraa/codex-enterprise-workshop.git `
  codex-workshop-recovery-lab-08
```

On macOS or Linux:

```bash
git clone --branch checkpoint/lab-07 \
  https://github.com/ssthakuraa/codex-enterprise-workshop.git \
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
