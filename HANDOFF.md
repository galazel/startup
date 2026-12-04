# Rebyu — Design Handoff

This browser prototype was exported from Claude Design. Each `*.dc.html` file provides a screen or a reusable component. `support.js` renders the templates, including `{{ … }}`, `<sc-for>`, and `<sc-if>`. Use the screens as a design and behavior reference for the Capstone frontend.

## Design tokens
| Token | Value |
|---|---|
| Primary (indigo) | `#3B3FD8` |
| Accent (sunflower) | `#FFC93C` |
| Ink | `#10162F` |
| Muted text | `#4A5270` |
| Background | `#F5F7FB` |
| Border | `#E3E7F0` |
| Soft indigo | `#ECEDFF` |
| Soft yellow | `#FFF4D1` |
| Instructor teal | `#0F6B5A` / soft `#DDF5EF` |
| Warning / weak topic | `#B4480C` / soft `#FFEDDF` |
| Headings font | Bricolage Grotesque 700–800 |
| Body font | Inter 400–700 |
| Radius | cards 20–28px, buttons 12–16px, pills 999px |

## Shared components
- `SiteHeader.dc.html` — Public navigation with the Who It’s For dropdown, Pricing, and Blog.
- `SiteFooter.dc.html` — public footer
- `Sidebar.dc.html` — Learner navigation (prop `active`). Includes Library, Upgrade, and Profile. The account card shows the AI credit balance.
- `PortalNav.dc.html` — educator / instructor sidebar (props `role`, `active`)

## Screens

### Website

- `Main.dc.html` — Home with the original “Study Smarter. Dream Bigger.” hero, the study-plan preview, the Get Started Free action, and the scholars and passers section. Below the hero are the About preview, role-based onboarding steps, partner educators, benefits, audience cards, and FAQ. The homepage includes a [prep-pass perks section](Main.dc.html#prep-pass-perks) with a link to public pricing.
- `ForLearners.dc.html` — Learner landing page with a streamlined toolkit, four Featured Features demos, an illustrated study game deck, study routine, and FAQ. [Featured Features](ForLearners.dc.html#featured-features) includes College Prep, Review Centers, Rebyu Tutor, and AI Workspace. Select a feature on the left to switch videos on the right. The tutor recording shows the Capstone lesson outline, lesson area, and tutor chat with sample content. [Study games](ForLearners.dc.html#study-games) contains 11 stacked activity cards with labels, descriptions, and full-size links to screenshots of the Capstone widgets. Open game tools goes to `Workspace.dc.html?tool=game`.
- `ForEducators.dc.html` — Educator landing page with a plum program-management hero, an example Board Exam Review program, and previews for course authoring, student management, and the wallet. The setup steps cover verification, publishing, enrollment, and instructor invitations.
- `ForInstructors.dc.html` — Instructor landing page with a mint class-agenda hero, links to assigned courses and the teaching workspace, and examples for class games, follow-up practice, and live scheduling. Includes guidance on instructor invitations and center responsibilities.
- `About.dc.html` — Founder story, mission, vision, values, team profiles, and the [roadmap](About.dc.html#roadmap). The roadmap marks the prototype as in progress, with testing and launch listed as planned. Team profile fields include sample placeholders.
- `Pricing.dc.html` — Dedicated public pricing page. Learners can compare College Prep, Board Exam Prep, and AI credit packs. Review centers and creators can estimate their bill at ₱150 per student enrolled in a paid course and ₱150 per month for each co-admin or instructor seat. The super admin seat is included, and free courses have no enrollment fee. Each educator sets their own course prices, including board exam reviews.
- `Blog.dc.html` — Public Blog with a featured carousel, article grid, and single-article views. The local authoring view at `Blog.dc.html?preview=admin` lets an admin preview publish and unpublish announcements, articles, achievements, and other posts using browser storage. New posts can include a cover image. `PasserShowcaseAdmin.dc.html` redirects to that view for older links.
- `SiteHeader.dc.html` — Component · Site header
- `SiteFooter.dc.html` — Component · Site footer
- `SignIn.dc.html` — Sign in / create account
- `Onboarding.dc.html` — Learner onboarding
- `Contact.dc.html` — Contact

### Learner

- `Upgrade.dc.html` — Central simulated checkout for prep passes and standalone AI credits. Use `?product=access` for College Prep, `?product=board` for Board Exam Prep, and `?product=credits` for credit packs. A purchase applies credits and, for a pass, extends that track’s access in the browser. If Upgrade was opened from a shared resource, the checkout confirmation links to that resource after a pass purchase. The College Prep tab opens by default. Both pass tabs show the selected credit amount and the video and Community resources the pass unlocks. Unused credits never expire.
- `ResourceAccess.dc.html` — Compatibility route for shared-resource links. `shared-resources.js` maps the source cards in Videos and Community to the resource view and checks for an active prep pass. The first qualifying open of an eligible resource credits its creator ₱1 in the demo. Repeated opens by the same learner and opens of their own resources add no credit.
- `Dashboard.dc.html` — Dashboard (matches the capstone MVP bento: today's plan + this week, daily streak, exam readiness gauge, exam countdown, up next, study this first, study notes, score across retakes, mastery by topic, assessment history; exam selector with "+ Add an exam to monitor" (exam picker, target date, start with diagnostic), Customize layout, Export)
- `AIUsage.dc.html` — Compatibility redirect. The normal entry goes to `Profile.dc.html?tab=ai`; legacy purchase links go to Upgrade.
- `Rewards.dc.html` — Learner XP, levels, badges, leaderboard, and challenges. Open Rewards from Dashboard or Challenges.
- `Diagnostic.dc.html` — Diagnostic test (NEW: before/after views; not in the sidebar, linked from the plan builder and the dashboard)
- `CollegePrep.dc.html` — College Prep subject previews, practice sets, and mock exam setup. Unlock actions open the College Prep offer on Upgrade.
- `Challenges.dc.html` — Challenges (NEW, opened from the College Prep "Challenges" button): College Prep Cup, subject challenges, leaderboard
- `Subject.dc.html` — College Prep subject, like the capstone certification pages (NEW). Three states with a preview switcher: Not enrolled (learning process, course content, requirements, enroll card) → Enrolled (diagnostic gate, path locked) → Learning path (the capstone winding path: UNIT headers with lesson counts, topic book nodes zig-zagging along a dashed line, done tick / red review flag / progress bar / "start" bubble on the current topic, a locked unit-exam clipboard at the end of each unit, topic popover with its lessons, floating study-group, calendar and progress buttons). Opened from each College Prep card (`?s=<subject>`)
- `Lesson.dc.html` — Lesson page (NEW): course outline, lesson content with figure / worked example / quick check / key points, mark complete (+XP), and the AI Tutor panel with practice widgets saved to the Library Staff preview: ?preview=instructor (teal) or ?preview=educator (indigo) adds a Learner preview banner (nothing saved or counted), See it as New learner / Struggling / Mastered (changes the mastery label) and ← Back to course; the top back link goes to the course.
- `Workspace.dc.html` — Organize uploaded reviewers in workspaces and launch Flashcards, Quiz, Course, Mind map, Mock exam, Games, or Study Mode. The Games picker uses `study-activities.js`, shared with the Learners landing page. Its 11 formats cover Recall, Organize, Word games, and Decision & scenario. Pick a workspace and files, then choose 10, 15, or 20 items. Generating activities uses AI credits.
- `StudyMode.dc.html` — Study Mode
- `Flashcards.dc.html` — Flashcards
- `Quiz.dc.html` — Quiz
- `Game.dc.html` — Study game
- `MockSetup.dc.html` — Mock exams
- `MockExam.dc.html` — Mock exam in progress, as in the capstone attempt page: exit, section, attempt progress, time remaining with a 5-minute warning, integrity chip (copy/paste off, exits 0 of 3), question types (multiple choice, multiple answer, short answer, problem solving with an equation keypad), Flag for review, Skip, Item Navigation by section (answered / flagged / unanswered), XP on completion, submit confirm ("Unanswered items may receive no score" / Keep Taking Assessment), pause on leaving the tab (Resume assessment) and forfeit on the third exit. A Preview strip simulates leaving the tab and the time warning
- `MockResults.dc.html` — Mock exam results, as in the capstone result page: score ring, proficiency tiers, accuracy / time / speed / rank, grading-in-progress notice for written answers, by-section bars against the passing line, Answer review (Wrong / Correct / Grading / All) with Why the correct answer is right, Why your answer is wrong and feedback, next steps, rewards. Preview state switches to a forfeited attempt (score 0, every answer Invalid, no XP)
- `MistakeBank.dc.html` — Mistake bank, as in the capstone: stats (saved, to review, missed twice or more, learned), search / exam / To review·Marked learned·All / sort, questions grouped by lesson with your answer, the correct answer, the explanation and why your answer is wrong, Mark as learned / Put back to review, Lessons to focus on, Build a quiz from mistakes, and a Review mode (recall first, show answer, review again or mark learned, Review complete)
- `Calendar.dc.html` — Study calendar (as in the capstone: the study plan is created and updated here — "Update plan" opens the builder with Course and target, Schedule, Study technique, Priority topics, Anything else and a live Preview; tasks fill the month and are ticked Done; Clear plan asks first)
- `Educators.dc.html` — Educators
- `EducatorProfile.dc.html` — Educator profile with programs, reviews, and videos. **View details** opens a full course page at `?program=<id>` with the learning process, expandable syllabus, schedule, instructor, and price. **Enroll** opens simulated checkout, and learners already enrolled can open their learning path. The About tab includes `ShowcaseCarousel`.
- `Community.dc.html` — Community discussion and shared resources. Opening a shared study resource checks prep-pass access and routes to Upgrade when a pass is needed. Eligible posts offer **Gift** through the shared demo gift dialog.
- `Videos.dc.html` — Browse educator videos or manage your own video drafts and submissions. The upload form includes study files, assessments, chapter markers, key takeaways, and publication settings. `?tab=mine&upload=1` opens the upload modal. The **Saved** tab lists bookmarked videos and supports a direct link at `?tab=saved`.
- `VideoWatch.dc.html` — Video playback with Assessments and Up next. An active College Prep or Board Exam Prep pass unlocks shared study resources. The resource opens directly for an eligible learner. **Save** toggles the bookmark for the current video, and **Gift** opens the demo gift dialog.
- `Library.dc.html` — Personal Library for saved Rebyu Tutor outputs. Browse games, quizzes, flashcards, and mind maps with search and filters. Tutor samples and save/remove state are managed in `tutor-library.js`. Source uploads are managed in Workspace.
- `Profile.dc.html` — Learner profile, account settings, AI usage, and plan and purchases. [AI usage](Profile.dc.html?tab=ai) includes the credit balance, spending breakdown, calculator, usage history, and CSV export. [Upgrade](Upgrade.dc.html) handles purchases. [Earnings](Profile.dc.html?tab=gifts) shows received gifts and shared-resource earnings separately. Both contribute to the same cash-out balance. The prototype offers ₱25, ₱50, and ₱100 gifts, keeps demo transactions in the browser, and moves requested cash-outs from available to pending. The earnings preview can show creators whose shared resources were opened in the current browser. Live payment, recipient identity, and payout processing require backend support.
- `Sidebar.dc.html` — Component · Learner sidebar

- New workspace is two steps: 1 · Details (name, what it is for, exam date, colour), 2 · Files & topics (drop many files at once; each shows Uploading → Reading N of M pages → Finding topics → Ready; then Topics found, each with its file and pages, untick wrong ones; Create workspace · N files, N topics, or Skip, add files later). The workspace sub-page has a Topics table (topic, source file and pages, items tagged, mastery or Not studied yet) and an untagged-items review where the learner picks a topic. + Add files on the sub-page opens Add files to <workspace>: upload several, each shows Uploading → Reading → Matching to topics → Ready, then What Rebyu found (Matched to existing topics, or New topic), then Add N files; the files list, Topics table and a toast update. In every tool, Step 2 lists only the chosen workspace's files and Upload files saves into that workspace
- Workspaces (folders) in `Workspace.dc.html`: My workspaces cards (All, UPCAT Prep, Chemistry finals, Geometry; each shows files, items made, weakest topic), + New workspace (name, what it is for, optional exam date, colour). Each card opens its own sub-page, `WorkspaceFolder.dc.html?ws=Name`: breadcrumb (Workspace › My workspaces › Name), coloured header (type, files, items made, weakest topic, See weak spots, ⋯ Workspace menu: rename, colour, exam date, delete), Create in this workspace (each tool opens Workspace.dc.html?tool=…&ws=… with the workspace already picked), Made here with type tabs, Files (+ Add files) and the weakest topic. Creating a workspace opens its (empty) sub-page. Every tool's create window starts with STEP 1 · WORKSPACE (required; + New workspace from there too); files and settings appear only after a workspace is picked. `Dashboard.dc.html` lists workspaces under "My workspaces" in the exam selector (`?ws=Name` preselects one): a banner says what the analytics are built from, and the exam bento is replaced by a workspace analytics view: Weakest topics (under 70%, weakest first: mastery %, Weak / Needs practice band, weekly trend, missed X of Y and the activity where it is worst, source file and page, confidence, Practice this / Reread p.N), How we decide (under 50% weak, 50–69% needs practice, 70%+ strong; at least 5 answers; under 15 = low confidence), Topics by activity grid (flashcards, quiz, mock exam, games, overall), Most-missed questions (what you picked vs the right answer), Score across attempts, and File coverage (pages not studied yet)
- `MindMap.dc.html` — Mind map (from Workspace → Mind map, or Library → Mind maps): branch filter chips, a radial map (topic in the middle, coloured branches, idea nodes), zoom, collapse/expand all, Save to Library; clicking an idea shows its note and source page, with Make flashcards / Quiz me on this branch / Ask the AI Tutor. Workspace tools are now Flashcards, Quiz, Course, Mind map, Mock exam, Games, Study Mode; the Games picker no longer lists quiz or flashcard activities (they are their own tools)
- `MyPrograms.dc.html` — Active, Invitations, and Completed tabs. Program cards show a cover, lesson progress, and the next lesson. Details opens the diagnostic or visual learning path. Newly enrolled learners answer a sample diagnostic to unlock the path. The lesson has a searchable outline, reading progress, a worked example, a quick check, and sample Tutor guidance. Floating buttons open the class or schedule, announcements, and instructor cards. The browser stores simulated purchases and diagnostic scores for purchased programs.
- Shared learner components include `CourseHeader.dc.html`, `CoursePreview.dc.html`, and `CourseOutline.dc.html` for previews and outlines, plus `LessonToolbar.dc.html` and `LessonOutline.dc.html` for lesson navigation. `program-catalog.js` provides sample educator programs and browser-local enrollment state.

### Educator

- `EducatorPortal.dc.html` — Dashboard
- `Courses.dc.html` — Courses
- `CourseEditor.dc.html` — Create / edit course. A new program (`?new=1`, from + Create review program; or prop `start=choose`) opens on two cards: Create manually (opens the manual editor) or Generate with AI (opens `GenerateForm` in a drawer, then the editor with an "AI is building this course" banner). Editing an existing program goes straight to the manual editor. Program details; tabs Curriculum (capstone hierarchy Course → Major Category → Middle Category → Lesson: + Major category, + Add module, + Add lesson, upload video / PDF, delete at every level, lessons open `LessonEditor`), Question bank (summary, lessons without questions, links to `QuestionBank` and `QuestionImport`) and Assessments (REQUIRED for every curriculum node: a quiz per lesson, an exam per middle category, an exam per major category, plus the diagnostic and mock; Built / Missing with Build or Edit; counts feed the publish checklist). Status card: Ready to publish checklist and Publish course Right column: Thumbnail, then an optional Completion badge (upload, then preview with Replace / Remove), then Status.
- `LessonEditor.dc.html` — Lesson editor, as in the capstone: LESSON EDITOR top bar with version history and All changes saved (fully manual); left panel Elements (search, Adding to: section, Individual tools and Combined tools grids) / Outline (sections, + Add section); page canvas with editable section title, selectable and deletable blocks; status bar Section n of N · blocks and zoom
- `ShowcaseCarousel.dc.html` — Component · large showcase carousel: category filter, full-width slides with Ken Burns zoom, labels that rise in, slide transition, arrows, counter, autoplay every 4.5 s with a progress bar, pause on hover or with the button, thumbnail strip; respects reduced motion. Prop `size` (large|medium)
- `QuestionBank.dc.html` — Question bank, as in the capstone: QUESTION BANK header, Upload PDF and Save; tabs All Questions (stats, search, lesson / type / source filters, list) and Question Builder (New questions column with empty state; Add question panel with Multiple Choice, Multiple Answer, Short Answer, Fill in the Blanks, Descriptive, Problem Solving, Programming, Diagram; each card has its own lesson and difficulty, type-specific fields and explanations)
- `QuestionImport.dc.html` — Import questions, as in the capstone: Upload → Scan & tag → Review & save stepper, File requirements, dropzone for papers and answer keys, scan progress with Stop, review with per-question keep/delete, lesson and difficulty, then Save
- `GenerateForm.dc.html` — Component · AI generation form, the capstone Create Certification drawer: Details (name, exam tracks for educators, description), Badge image, Reference documents, Question formats (8 types), How big should it be? (lessons, question bank) with a cost/time/tokens estimate, not-enough-credit warning and breakdown, and How should this run? (Generate everything / Review each step). Props `role` (learner|educator) and `docs` (show|hide)
- `Students.dc.html` — Enrolled students
- `Wallet.dc.html` — Wallet & payouts
- `AICredits.dc.html` — AI Tools (educator nav, renamed from AI Credits): center balance + Buy credits; tool cards with what each does, its rate and an example, Open and Details & cost (a details window per tool: description, How it works steps, What you get, a note, Estimate the cost with Small/Medium/Large presets and inputs, cost/₱/time/left-after with the arithmetic shown, What this run costs in pesos at Starter ₱0.60, Pro ₱0.48 and Center Pack ₱0.40 per credit, Open the tool, Buy credits) — Import questions (3 credits/page), Generate a course (120/lesson + 4/question + 30), Add to a course (120/new lesson + 4/new item), Generate questions (4 each), Lesson from a file (120), Generate a mock exam (1 per bank item, 4 per new item); How big should it be? estimator (cost in credits and ₱ at the Pro rate, time, left after, not-enough-credits warning that the run pauses and resumes after a top-up); credit packs Starter 500 ₱299, Pro 2,500 ₱1,199, Center Pack 10,000 ₱3,999 with ₱ per credit, Deduct from wallet earnings or Pay via checkout; usage history by tool Layout: credits band on top (dark balance card with auto-reload, then Buy credits with the three packs as cards, Use wallet earnings and Pay via checkout), then all six tool cards full width, three per row (rate tag, description, example, Details & cost, Open →), then the usage history. Each tool's details window has the estimate and peso pricing.
- `PayoutKYC.dc.html` — Payout & KYC settings
- `CenterProfile.dc.html` — Center profile and Admins & access. The center has one Super admin (you, full access, the only one who can withdraw funds, change payout details and remove admins) and co-admins. Each co-admin card shows chips for the eight educator portal areas (Dashboard always on; Courses, Channel, Students, Wallet & Payouts, AI Tools, Payout & KYC, Profile & Team toggle on and off) with Remove. + Invite admin opens Invite a co-admin: first name, last name, email; What they can open with presets Content manager / Finance / Full co-admin / Custom; Extra rights (publish courses, buy AI credits, manage other co-admins; withdraw funds is super admin only). Instructors are not team members here: they are invited per course from the course page. Showcase photos below.
- `PortalNav.dc.html` — Component · Portal nav (educator / instructor) (the name card at the bottom opens an account menu: Help & support and Log out → SignIn)

- `CourseView.dc.html` — Educator course overview with curriculum, required assessments, results, and instructor invitations. Course cards open it with `?c=0..4`; the course editor adds `?saved=1` after saving a draft. Instructors publish assessments directly to their assigned sections.
- `EduVideos.dc.html` — Channel (educator portal nav, was Videos): channel header with Upload video, 28-day KPIs, Published / Drafts table (thumbnail, linked program, views, likes, comments, visibility, open and delete); Upload video modal (file, title, description, topic, thumbnail, optional program and lesson link, assessments REQUIRED to publish (pick types, choose each from the question bank or + Build new; drafts may skip them), visibility Public / Enrolled only / Unlisted, Save draft or Publish) UPDATE: the upload modal now matches the learner one: adds Level and Exam, Study files (＋ Add file / Remove), Chapters and Key takeaways; assessments stay required; rows show "N assessments · N files"; the modal scrolls.

### Instructor

- `InstDashboard.dc.html` — Instructor dashboard: next live class banner, KPI cards (students, class progress, assessments due, unanswered questions), course cards, students who need attention, topics to reteach, to-do checklist, this week, recent activity Update: KPI "Answers to grade" links to the grading inbox; At-risk learners card shows why, weakest topics and a Nudge button (✓ Nudged).
- `InstCourses.dc.html` — Assigned courses, curriculum preview, sections, and results. Instructors view the center’s lessons and create and publish assessments or games for assigned sections. The builder supports Question of the Day, Live Race, and Quiz Show, with automatic grading for games. Use `?course=0` to open a course or `?tab=asmt` or `?tab=results` to open the corresponding view.
- `InstSchedule.dc.html` — Live classes: week strip, upcoming sessions (linked lesson, RSVPs, missing-link warning, Add link / Start class), past sessions with attendance and replay upload, Schedule a class modal (course and section, linked lesson, date and time, platform, repeat, meeting link) Update: Assessment deadlines card in the side column; each past session expands to who came (minutes or Absent) and shows replay views.
- `InstStudents.dc.html` — Students & Q&A: Roster (status counts, search, section filter, table with progress, last mock, last active, weakest topic, status; learner panel with mastery by major category, recent attempts, integrity log, locked Message per permissions) and Q&A (Unanswered / Answered / All, thread view, answer, mark resolved, optional AI draft) Update: tabs Roster / To grade / Q&A / Announcements. To grade: waiting/graded list, question and answer, rubric checkboxes that sum the score, feedback, Return grade. Announcements: send to a section or all, title, message, email and pin options, posted list with seen counts.
- `InstProfile.dc.html` — My profile (instructor): photo, name, title, credentials, subjects chips, bio (280 max), years teaching, office hours, show on the public page; live preview card of how learners see them.

## Learner pricing and access

Prep passes are one-time purchases. Both tracks unlock shared study resources in Videos and Community while the pass is active. College Prep passes also unlock the full College Prep lesson track. Included AI credits stay in the learner’s balance after a pass expires. Educators set the enrollment price for their own courses, including board exam reviews, and show it on the program page.

| Prep pass | Duration | Price | Included AI credits |
| --- | ---: | ---: | ---: |
| College Prep weekly | 7 days | ₱100 | 50 |
| College Prep monthly | 30 days | ₱299 | 200 |
| Board Exam Prep monthly | 30 days | ₱299 | 200 |
| Board Exam Prep yearly | 365 days | ₱2,990 | 2,400 |

| AI credit pack | Credits | Price |
| --- | ---: | ---: |
| Try it | 100 | ₱49 |
| Study | 400 | ₱149 |
| Review | 1,200 | ₱349 |
| Exam season | 3,000 | ₱749 |

`learner-packages.js` is the source for learner tiers, wallet data, and pass expiry. The Pricing page and Upgrade checkout both read from it. AI credit packs are one-time top-ups and their credits never expire.

## Previewing locally

Run the preview from this folder.

```powershell
python -m http.server 4317 --bind 127.0.0.1
```

Open [Home](http://127.0.0.1:4317/Main.dc.html), [Dashboard](http://127.0.0.1:4317/Dashboard.dc.html), or the [local Blog admin preview](http://127.0.0.1:4317/Blog.dc.html?preview=admin). Use the same host and port for each screen to share browser state.

The prototype simulates sign-in, checkout, and content management. Purchases, Tutor Library items, and published Blog posts use browser storage. Production purchases and shared admin publishing require authenticated server APIs.

### Landing-page assets

- `learner-demos/` contains poster images and silent WebM demos for the four Featured Features. The Rebyu Tutor clip uses the Capstone lesson UI with sample conversation data.
- `study-game-previews/` contains the Capstone widget screenshots used by the illustrated activity deck. The public activity names follow the Workspace catalog in `study-activities.js`.
- `audience-landing.css` contains the educator and instructor landing styles.
- `blog-posts.js` contains starter articles and local publish/unpublish behavior. The sample cover image sits alongside it.

## Implementation context

The Capstone frontend uses React, Vite, and React Router. Use these prototype screens to review layout and flows alongside the existing Capstone components and API contracts. The Spring Boot and Python services provide the production backend.
