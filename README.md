# Rebyu prototype

Rebyu is a clickable exam-prep prototype for learners, review centers, and instructors. The screens in this folder are the design reference for the Capstone frontend.

## Run the preview

From this folder, start a local HTTP server.

```powershell
python -m http.server 4317 --bind 127.0.0.1
```

Open [Rebyu Home](http://127.0.0.1:4317/Main.dc.html). The screens load their templates and assets over HTTP.

## Explore the prototype

| Area | Preview |
| --- | --- |
| Public website | [Home](http://127.0.0.1:4317/Main.dc.html), [About and roadmap](http://127.0.0.1:4317/About.dc.html#roadmap), [Blog](http://127.0.0.1:4317/Blog.dc.html) |
| Learner landing page | [For Learners](http://127.0.0.1:4317/ForLearners.dc.html), [Featured Features](http://127.0.0.1:4317/ForLearners.dc.html#featured-features), [Study games](http://127.0.0.1:4317/ForLearners.dc.html#study-games) |
| Educator and instructor pages | [For Educators](http://127.0.0.1:4317/ForEducators.dc.html), [For Instructors](http://127.0.0.1:4317/ForInstructors.dc.html) |
| Learner app | [Dashboard](http://127.0.0.1:4317/Dashboard.dc.html), [Workspace](http://127.0.0.1:4317/Workspace.dc.html), [Tutor Library](http://127.0.0.1:4317/Library.dc.html) |
| Review program flow | [Educator programs](http://127.0.0.1:4317/EducatorProfile.dc.html), [Program details](http://127.0.0.1:4317/EducatorProfile.dc.html?program=acet-math), [My Programs](http://127.0.0.1:4317/MyPrograms.dc.html) |
| Video bookmarks and creator earnings | [Videos → Saved](http://127.0.0.1:4317/Videos.dc.html?tab=saved), [Gift a video creator](http://127.0.0.1:4317/VideoWatch.dc.html), [Profile → Earnings](http://127.0.0.1:4317/Profile.dc.html?tab=gifts) |
| Pricing and purchases | [Pricing](http://127.0.0.1:4317/Pricing.dc.html), [Upgrade](http://127.0.0.1:4317/Upgrade.dc.html), [Home → Prep-pass perks](http://127.0.0.1:4317/Main.dc.html#prep-pass-perks), [Profile → AI usage](http://127.0.0.1:4317/Profile.dc.html?tab=ai) |
| Local Blog authoring | [Blog admin preview](http://127.0.0.1:4317/Blog.dc.html?preview=admin) |

Purchases, cash-value gifts, shared-resource earnings, and cash-outs are simulated. Program enrollments and diagnostic scores, learner balances, creator earnings history, video bookmarks, saved Tutor items, and Blog posts from the admin preview are stored in the current browser. Use a fresh browser profile to try the starting state.

See [HANDOFF.md](HANDOFF.md) for screen behavior, pricing details, and implementation notes.
