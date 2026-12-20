# Codex Enterprise Workshop

**Free, self-paced training for software engineers · Setup + 22 hands-on labs**

**Preview before cloning** · [Watch Introduction (2:57)](https://ssthakuraa.github.io/codex-enterprise-workshop/student/watch.html#intro) · [Watch Setup (5:06)](https://ssthakuraa.github.io/codex-enterprise-workshop/student/watch.html#setup) · [Explore the course map](https://ssthakuraa.github.io/codex-enterprise-workshop/)

What happens if a customer submits an order, loses the response and tries again? By the end of this workshop, you’ll have used Codex to design that behavior, test it, check the database for duplicates and decide whether the change is ready for review.

You’ll work in one Spring Boot, SQLite and React application. Along the way you’ll build reusable Codex skills, review technical designs, investigate browser and JVM behavior, and practice deciding when an agent can move from discussion to implementation.

[Start here](#start-here) · [Course map](#course-map) · [Resume or recover](#resume-or-recover) · [Get help](#get-help)

## Start here

For a preview before cloning, read the [course introduction](INTRODUCTION.md). The course is free. Codex access, usage limits and organization policies depend on your account.

<!-- setup:start -->
Open the [workshop on GitHub](https://github.com/ssthakuraa/codex-enterprise-workshop) and keep the README open at **Start here**. Skim the course map, then return here. You’ll clone the workshop, open it in Codex and verify that the application runs. If you already have a clone, skip to step 2.

## Workshop videos

**Introduction and Setup come with your clone.** Open `course/student/index.html` and choose **Watch**. The written labs work on their own.

**Optional** — [Download lab videos](https://github.com/ssthakuraa/codex-enterprise-workshop/releases/download/workshop-videos/workshop-videos.zip) for 14 more walkthroughs with English captions. After cloning, extract `workshop-videos.zip` into the project folder containing `README.md`. Keep the existing files. Check that `course/videos/lab-01.mp4` sits beside `setup.mp4`, then choose **Watch** for Lab 01 on the course map.

Prefer help? Ask Codex in your workshop project, “Locate the downloaded workshop video ZIP, show me where its files would go and wait for approval before extracting. Keep existing files and verify Lab 01 afterward.”

## 1. Get the workshop files

Open PowerShell on Windows or Terminal on macOS or Linux. Run this check.

```sh
git --version
```

If you don’t see a version, [install Git for your system](https://git-scm.com/downloads), reopen the terminal and check again.

Create a training folder in your home directory and enter it. Choose **one** example. The commands use your account automatically.

**Windows PowerShell** — for example, `C:\Users\alex\training`

```powershell
New-Item -ItemType Directory -Force -Path "$HOME\training"
Set-Location "$HOME\training"
```

**macOS Terminal** — for example, `/Users/alex/training`

```sh
mkdir -p "$HOME/training"
cd "$HOME/training"
```

**Linux Terminal** — for example, `/home/alex/training`

```sh
mkdir -p "$HOME/training"
cd "$HOME/training"
```

Run these commands once from the training folder. A clone retains Git history for later exercises.

```sh
git clone https://github.com/ssthakuraa/codex-enterprise-workshop.git
cd codex-enterprise-workshop
git remote -v
```

Check that the origin matches the GitHub repository above. Preserve any existing work if you’re returning.

## 2. Create your local Codex project

**Desktop app.** [Download ChatGPT](https://chatgpt.com/download/), open it and sign in. Choose **Codex** in the product selector near the top of the sidebar. Click **+** beside **Projects**. Choose the cloned folder under **Source folders**, check the name and select **Create project**. Labels can vary. See the [OpenAI quickstart and interactive sidebar](https://developers.openai.com/codex/quickstart/) for help.

![Plus beside Projects](course/student/setup-images/projects-plus.png)

![Create project with the workshop as the source folder](course/student/setup-images/create-project.png)

**Prefer the terminal?** Follow the [Codex CLI instructions](https://developers.openai.com/codex/cli/). Start `codex` from the cloned folder and sign in. Linux users can choose either the app or CLI.

Select the folder marked below. Check the clone source, project instructions and configuration before granting trust.

```text
training/
  codex-enterprise-workshop/  ← Select this folder
    AGENTS.md
    README.md
    course/
    sample-app/
    scripts/
```

**Open your first project chat.** Hover over **codex-enterprise-workshop** in the sidebar. Click the pencil just to the right of the three dots on that row.

![New chat pencil on the workshop row](course/student/setup-images/project-hover.png)

Confirm **This computer** and the workshop name above the **Do anything** field. Keep this chat open.

![The workshop chat and its message field](course/student/setup-images/project-chat.png)

**Open the course map.** In Windows File Explorer, macOS Finder or Linux Files, open the cloned folder, then **course → student**. Double-click **index.html**. Bookmark the page and choose **Start with Setup**. You can open this local guide before either service is running. If you’re already reading it, stay here.

**Try the first prompt.** Click the Copy button at the bottom right of the block below. Return to Codex, paste into **Do anything** and send. In the CLI, paste into the active workshop session instead.

```text
Hello Codex. Show my project folder. Read the README and explain this workshop briefly. Do not change anything.
```

Check that the reported path ends in `codex-enterprise-workshop`. If it ends in `training` or `sample-app`, reopen the correct folder and try again.

![Example reply identifying the project folder and describing the course](course/student/setup-images/hello-reply.png)

## 3. Ask Codex to configure the workshop

Return to Setup in the browser. Copy the configuration prompt below and send it in the same project chat. Review the prerequisite receipt before approving any changes.

```text
Set up the Codex Enterprise Workshop in this existing clone. Do not clone again or change application code. Begin with read-only checks. Confirm the workspace, OS, Git, Node.js with npm, Java 17 and Maven 3.9. Use Node 22.22.2+ within 22.x, 24.15.0+ within 24.x, or 26+. Show a receipt with detected versions, missing tools, sources and proposed install locations. Stop for review.

Perform only the step I approve. After each step, report the result and ask permission for the next. Reuse compatible tools. Prefer local installs from official sources, verify published checksums or signed packages and ask separately before machine-wide changes. Use tools/jdk and tools/maven for missing Java and Maven. On Windows, if Node is missing or incompatible, install it in tools/node and use .\scripts\workshop.cmd for every workshop command, including in new terminals.

Read scripts/workshop.mjs before running repository code. Preserve any existing workshop database. Initialize and run preflight. Run backend tests, frontend tests and the production build. Repeat preflight. After approval start both services, leave them running and verify the API, dashboard and Catalog. Open course/student/index.html. Give me a receipt with changes, versions, test results, local URLs and any unverified checks.
```

**Returning on Windows?** Run `.\scripts\workshop.cmd preflight` from the project root. In later labs replace `node scripts/workshop.mjs` with `.\scripts\workshop.cmd` and keep the arguments. This selects the local Node version without changing your system.

**Keep your data.** First startup creates sample records. Repeating Setup, restarting or moving to another lab preserves existing records. Automated tests use an isolated database.

**Optional fresh start.** Only if you want the original sample records, ask Codex to show the database path and explain what will change. After you approve, stop the backend and all database clients. Move `sample-app/backend/workshop.db` to a new, private backup folder outside the clone before restarting. Stop if there are SQLite sidecar files, links, an existing backup at that path or any uncertainty about open connections. Keep the backup until you verify the new samples. To restore, stop the services again, preserve the newer database separately and return the original file to its previous location.

Review each proposal. For example, “Install only the two tools you listed, show me their versions and stop.” Never paste passwords into chat. If a tool is invisible after a PATH change, quit and reopen Codex and resume from the last receipt.
<!-- setup:end -->

Review the final receipt and open Setup from the local course map. Confirm the dashboard and Catalog before Lab 01.

## Course map

Follow the chapters in order. Each row is a good place to pause. Later labs use the work you completed earlier.

| Chapters | Focus | What you’ll have at the end |
| --- | --- | --- |
| Setup | Environment | A working application and repeatable test commands |
| 01–05 | Foundations | Repository instructions, a context pack and experience testing hook boundaries |
| 06–07 | Reusable skills | Your own REST service and UI delivery skills |
| 08–11 | Planning and delivery | A reviewed plan, Customer API and working Customer page |
| 12–15 | Tools and diagnostics | A restricted MCP data tool, browser checks, network (HAR) and Java Flight Recorder (JFR) evidence |
| 16–18 | Independent review | Reviewed changes integrated from separate Git worktrees |
| 19–21 | Release readiness | A specification, evaluation cases, release plan and reviewable plugin |
| 22 | Capstone | A Submit Order implementation and a release recommendation supported by evidence |

## Work with Codex

Try asking “What could go wrong?” before asking for code. Review the assumptions and proposed skill for each task. When you accept a result, say exactly which next task you authorize. Inspect the diff and test evidence before moving on.

Use synthetic customer data. Keep credentials, databases, raw logs and recordings private. Review commands and permissions before trusting a project, hook or tool.

## Resume or recover

- **Taking a break?** Record the last completed lab, evidence and next decision in your own notes. Save your work and reopen the same clone and course map when you return.
- **Coming back?** Start a fresh Codex task. Ask it to summarize the current state and outstanding decisions without changing files. Compare its answer with your notes.
- **Blocked?** Try the chapter’s troubleshooting steps first. The **If You Get Stuck** section explains recovery from `completed-work/`. Review the proposed replacements and save your own work before copying anything. A recovered plan still needs your approval.

## Get help

For setup problems, ask Codex for the first failed check. If Node and the clone are available, ask it to repeat `node scripts/workshop.mjs preflight` from the project root (Windows: `.\scripts\workshop.cmd preflight`). See the [command guide](scripts/README.md) for starting, testing and stopping the application.

Found an issue? [Check existing reports](https://github.com/ssthakuraa/codex-enterprise-workshop/issues) and include the lab, operating system, Codex client, command, expected behavior and sanitized error. Keep personal details and captures out of public reports.

This independent workshop welcomes feedback on unclear steps, broken commands and missing verification. Course changes are maintained separately and published here.
