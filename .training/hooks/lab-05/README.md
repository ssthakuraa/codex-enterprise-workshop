# Lab 05 · Protect supplied files

Review hooks.json and scripts/hooks/protect-course-guides.mjs before enabling.
From the workshop root, run these commands at the corresponding chapter steps.

    node scripts/workshop.mjs test-hooks
    node scripts/workshop.mjs set-hooks --enable
    node scripts/workshop.mjs set-hooks --disable

The script checks patch paths only. It writes no log. Fixture tests run even
when the hook is disabled. Check native activity separately in a fresh session.
