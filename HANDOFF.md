# Rebyu — Design Handoff

Clickable prototype exported from Claude Design. Each `*.dc.html` file is one screen.
Open them as a visual and behavioral reference — they are NOT production code
(they use a design-runtime format with `{{ holes }}`, `<sc-for>` and `<sc-if>`).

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
- `SiteHeader.dc.html` — public nav with "Who It's For" dropdown
- `SiteFooter.dc.html` — public footer
- `Sidebar.dc.html` — learner app sidebar (prop `active`) The name card at the bottom shows two quick balances: coins (620, links to the Store) and AI credits (146, links to AI usage); the name links to Profile.
- `PortalNav.dc.html` — educator / instructor sidebar (props `role`, `active`)

## Screens

### Website

- `Main.dc.html` — Home. Section order: hero, About (short preview: one paragraph, the three roles, Meet the Team; the full story, mission, vision and journey stay on About Us), How it works (three steps per role), Exams we cover, Why Rebyu, Who it is for, FAQ, final call to action
- `ForLearners.dc.html` — For Learners
- `ForEducators.dc.html` — For Educators
- `ForInstructors.dc.html` — For Instructors
- `About.dc.html` — About Us
- `SiteHeader.dc.html` — Component · Site header
- `SiteFooter.dc.html` — Component · Site footer
- `SignIn.dc.html` — Sign in / create account
- `Onboarding.dc.html` — Learner onboarding
- `Contact.dc.html` — Contact

### Learner

- `Dashboard.dc.html` — Dashboard (matches the capstone MVP bento: today's plan + this week, daily streak, exam readiness gauge, exam countdown, up next, study this first, study notes, score across retakes, mastery by topic, assessment history; exam selector with "+ Add an exam to monitor" (exam picker, target date, start with diagnostic), Customize layout, Export)
- `AIUsage.dc.html` — Learner AI usage (NEW: credits left, use by feature, cost per action, usage history, Pro upsell) Upgrade opens Choose a plan: Weekly / Monthly / Yearly (2 months free) switch; Free ₱0 with no AI credits (AI Tutor and generators locked), Plus ₱59/week 200 credits · ₱199/month 800 · ₱1,990/year 9,600 (Popular, the demo learner's current plan), Pro ₱119/week 500 · ₱399/month 2,000 · ₱3,990/year 24,000. `?plans=1` opens the window. With `?credits=0`, Workspace tools and the Lesson AI Tutor show an AI features need credits lock with See plans; the Workspace hero shows the credit balance. How credits are counted: credits = ceil((input tokens × 1 + output tokens × 4) / 1000) with a worked example and a Try it calculator; the per-action cost tiles were removed.
- `Rewards.dc.html` — Rewards (not in the sidebar; reached from the dashboard level chip and Challenges. level & XP, coins → AI credits, badges, weekly leaderboard, weekly challenge)
- `Diagnostic.dc.html` — Diagnostic test (NEW: before/after views; not in the sidebar, linked from the plan builder and the dashboard)
- `CollegePrep.dc.html` — College Prep Unlock all lessons (also on each subject page) opens Unlock every lesson: Weekly access ₱100 (7 days) or Monthly access ₱299 (30 days, Better value), and what it includes: all 128 lessons, unlimited quiz/practice attempts, unlimited mock retakes, diagnostic retakes, full explanations, unit and major exams, mistake bank and weak-topic plan, certificate per subject.
- `Challenges.dc.html` — Challenges (NEW, opened from the College Prep "Challenges" button): College Prep Cup, subject challenges, leaderboard
- `Subject.dc.html` — College Prep subject, like the capstone certification pages (NEW). Three states with a preview switcher: Not enrolled (learning process, course content, requirements, enroll card) → Enrolled (diagnostic gate, path locked) → Learning path (the capstone winding path: UNIT headers with lesson counts, topic book nodes zig-zagging along a dashed line, done tick / red review flag / progress bar / "start" bubble on the current topic, a locked unit-exam clipboard at the end of each unit, topic popover with its lessons, floating study-group, calendar and progress buttons). Opened from each College Prep card (`?s=<subject>`)
- `Lesson.dc.html` — Lesson page (NEW): course outline, lesson content with figure / worked example / quick check / key points, mark complete (+XP), and the AI Tutor panel with practice widgets saved to the Library
- `Workspace.dc.html` — Workspace (Course tool uses `GenerateForm` with role learner; Games tool shows the capstone "Learning tools" picker — items per activity 10–20 and 14 activities in Recall, Organize, Word games, Decision & scenario and Timed recall groups, each with an info button)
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
- `EducatorProfile.dc.html` — Educator profile (same layout, extra fields: tagline and exam chips; review and recommend counters; Rate and Send a gift; Copy link / Share on Facebook / Save with count; tabs Programs, About with the Showcase carousel (`ShowcaseCarousel`), Reviews with rating breakdown, editor, helpful votes and EDUCATOR replies, Videos; More review centers; sidebar Details, Instructors, upcoming live class and Tags)
- `Community.dc.html` — Community
- `Videos.dc.html` — Videos
- `VideoWatch.dc.html` — Video watch page (side panel: Assessments and Up next; no AI Tutor)
- `Library.dc.html` — Library, as in the capstone: category tabs with counts (All, Games & activities, Quizzes, Flashcards, Mind maps, plus My uploads, Saved videos and Shared with me from the spec), search, exam filter, game type filter, sort (newest, oldest, title), items grouped by lesson or source with type, AI badge, date, last score, Play / Play again / Open, and Remove with a Keep it confirmation
- `Profile.dc.html` — Account settings, as in the capstone: avatar header (choose an avatar or upload, online dot, Learner badge, review rank and XP) and tabs Profile (details, review levels, achievements, exam badges, enrolled programs, gifts sent), Account (email, phone), AI & usage (daily and weekly limits, usage breakdown, included capabilities), Plan & billing (plan, access source, period, manage / see plans / cancel), Notifications (daily reminder with time, streak, achievements, community, sound) and Security (change password, sessions with sign out everywhere, delete-account request reviewed by an administrator) Header shows Coins available (sample 120, for gifts, never expire) with + Buy coins (packs → checkout). Plan & billing has a Rebyu coins section: balance, the four packs (50 ₱50, 120 ₱110, 300 ₱260, 700 ₱560) and coin activity.
- `Sidebar.dc.html` — Component · Learner sidebar

### Educator

- `EducatorPortal.dc.html` — Dashboard
- `Courses.dc.html` — Courses
- `CourseEditor.dc.html` — Create / edit course. A new program (`?new=1`, from + Create review program; or prop `start=choose`) opens on two cards: Create manually (opens the manual editor) or Generate with AI (opens `GenerateForm` in a drawer, then the editor with an "AI is building this course" banner). Editing an existing program goes straight to the manual editor. Program details; tabs Curriculum (capstone hierarchy Course → Major Category → Middle Category → Lesson: + Major category, + Add module, + Add lesson, upload video / PDF, delete at every level, lessons open `LessonEditor`), Question bank (summary, lessons without questions, links to `QuestionBank` and `QuestionImport`) and Assessments (REQUIRED for every curriculum node: a quiz per lesson, an exam per middle category, an exam per major category, plus the diagnostic and mock; Built / Missing with Build or Edit; counts feed the publish checklist). Status card: Ready to publish checklist and Publish course
- `LessonEditor.dc.html` — Lesson editor, as in the capstone: LESSON EDITOR top bar with version history and All changes saved (fully manual); left panel Elements (search, Adding to: section, Individual tools and Combined tools grids) / Outline (sections, + Add section); page canvas with editable section title, selectable and deletable blocks; status bar Section n of N · blocks and zoom
- `ShowcaseCarousel.dc.html` — Component · large showcase carousel: category filter, full-width slides with Ken Burns zoom, labels that rise in, slide transition, arrows, counter, autoplay every 4.5 s with a progress bar, pause on hover or with the button, thumbnail strip; respects reduced motion. Prop `size` (large|medium)
- `QuestionBank.dc.html` — Question bank, as in the capstone: QUESTION BANK header, Upload PDF and Save; tabs All Questions (stats, search, lesson / type / source filters, list) and Question Builder (New questions column with empty state; Add question panel with Multiple Choice, Multiple Answer, Short Answer, Fill in the Blanks, Descriptive, Problem Solving, Programming, Diagram; each card has its own lesson and difficulty, type-specific fields and explanations)
- `QuestionImport.dc.html` — Import questions, as in the capstone: Upload → Scan & tag → Review & save stepper, File requirements, dropzone for papers and answer keys, scan progress with Stop, review with per-question keep/delete, lesson and difficulty, then Save
- `GenerateForm.dc.html` — Component · AI generation form, the capstone Create Certification drawer: Details (name, exam tracks for educators, description), Badge image, Reference documents, Question formats (8 types), How big should it be? (lessons, question bank) with a cost/time/tokens estimate, not-enough-credit warning and breakdown, and How should this run? (Generate everything / Review each step). Props `role` (learner|educator) and `docs` (show|hide)
- `Students.dc.html` — Enrolled students
- `Wallet.dc.html` — Wallet & payouts
- `AICredits.dc.html` — AI Tools (educator nav, renamed from AI Credits): center balance + Buy credits; tool cards with what each does, its rate and an example, Open and Details & cost (a details window per tool: description, How it works steps, What you get, a note, Estimate the cost with Small/Medium/Large presets and inputs, cost/₱/time/left-after with the arithmetic shown, What this run costs in pesos at Starter ₱0.60, Pro ₱0.48 and Center Pack ₱0.40 per credit, Open the tool, Buy credits) — Import questions (3 credits/page), Generate a course (120/lesson + 4/question + 30), Add to a course (120/new lesson + 4/new item), Generate questions (4 each), Lesson from a file (120), Generate a mock exam (1 per bank item, 4 per new item), Summarize a reviewer (1 per 2 pages); How big should it be? estimator (cost in credits and ₱ at the Pro rate, time, left after, not-enough-credits warning that the run pauses and resumes after a top-up); credit packs Starter 500 ₱299, Pro 2,500 ₱1,199, Center Pack 10,000 ₱3,999 with ₱ per credit, Deduct from wallet earnings or Pay via checkout; usage history by tool
- `PayoutKYC.dc.html` — Payout & KYC settings
- `CenterProfile.dc.html` — Center profile & team (+ Invite instructor opens a modal: first and last name, email with validation, title; programs to teach, each with a section and curriculum access scope; permission presets Content instructor / Teaching assistant / Co-admin / Custom with grouped permissions for courses and programs, students, live classes, money and AI, an AI credit limit, and an optional message. Sending adds the instructor to the team as Invited · pending with Cancel invite) (adds a live Showcase carousel preview and Showcase uploads: photo, category, title, caption, learner consent for topnotchers, In review / Live status)
- `PortalNav.dc.html` — Component · Portal nav (educator / instructor) (the name card at the bottom opens an account menu: Help & support and Log out → SignIn)

### Instructor

- `InstDashboard.dc.html` — Instructor dashboard: next live class banner, KPI cards (students, class progress, assessments due, unanswered questions), course cards, students who need attention, topics to reteach, to-do checklist, this week, recent activity
- New workspace is two steps: 1 · Details (name, what it is for, exam date, colour), 2 · Files & topics (drop many files at once; each shows Uploading → Reading N of M pages → Finding topics → Ready; then Topics found, each with its file and pages, untick wrong ones; Create workspace · N files, N topics, or Skip, add files later). The workspace sub-page has a Topics table (topic, source file and pages, items tagged, mastery or Not studied yet) and an untagged-items review where the learner picks a topic. + Add files on the sub-page opens Add files to <workspace>: upload several, each shows Uploading → Reading → Matching to topics → Ready, then What Rebyu found (Matched to existing topics, or New topic), then Add N files; the files list, Topics table and a toast update. In every tool, Step 2 lists only the chosen workspace's files and Upload files saves into that workspace
- Workspaces (folders) in `Workspace.dc.html`: My workspaces cards (All, UPCAT Prep, Chemistry finals, Geometry; each shows files, items made, weakest topic), + New workspace (name, what it is for, optional exam date, colour). Each card opens its own sub-page, `WorkspaceFolder.dc.html?ws=Name`: breadcrumb (Workspace › My workspaces › Name), coloured header (type, files, items made, weakest topic, See weak spots, ⋯ Workspace menu: rename, colour, exam date, delete), Create in this workspace (each tool opens Workspace.dc.html?tool=…&ws=… with the workspace already picked), Made here with type tabs, Files (+ Add files) and the weakest topic. Creating a workspace opens its (empty) sub-page. Every tool's create window starts with STEP 1 · WORKSPACE (required; + New workspace from there too); files and settings appear only after a workspace is picked. `Dashboard.dc.html` lists workspaces under "My workspaces" in the exam selector (`?ws=Name` preselects one): a banner says what the analytics are built from, and the exam bento is replaced by a workspace analytics view: Weakest topics (under 70%, weakest first: mastery %, Weak / Needs practice band, weekly trend, missed X of Y and the activity where it is worst, source file and page, confidence, Practice this / Reread p.N), How we decide (under 50% weak, 50–69% needs practice, 70%+ strong; at least 5 answers; under 15 = low confidence), Topics by activity grid (flashcards, quiz, mock exam, games, overall), Most-missed questions (what you picked vs the right answer), Score across attempts, and File coverage (pages not studied yet)
- `Store.dc.html` — Store (learner sidebar, Explore): coin balance + Get coins (packs → checkout); featured Topnotcher Bundle; Shop / My collection; category chips (Themes, Profile frames, Banners, Name styles, Stickers, Focus sounds, Bundles); item cards with New / Limited / Save tags and Owned / In use; item preview shows it on your profile card (frame ring, banner, name style, stickers, sound); themes and the bundle instead preview a whole mini Rebyu screen (sidebar, header, cards, buttons, progress, chart) with What this theme changes — a theme is a full skin: page and sidebar colours, card style and corner shape, button shape, heading font, background pattern and chart colours (Midnight Review, Sunrise Study, Matcha Notes, Jeepney Pop); equipping a theme re-skins the Store page itself (sidebar component not yet); Buy for N coins (or need N more coins → Get coins), Equip / Use in Study Mode, In use. Cosmetic only. Coins now cover gifts and the Store
- Send a gift (EducatorProfile Send a gift, VideoWatch Send gift): coin balance (sample 120) + Get coins; 14 gifts — free Clap, Helpful, Salamat, Love this (3 free a day) and paid Pencil 10, Kape 15, Pandesal 15, Notebook 20, Merienda 25, Reviewer 30, Gold star 50, Topnotcher 100, Passer 150, Diamond 300 coins; educator keeps 70%; Give anonymously; message 0/100; Not enough coins prompt; sent confirmation. Get coins: 50 coins ₱50, 120 ₱110, 300 ₱260, 700 ₱560 → checkout. Coins are for gifts only and never expire
- Checkout (shared modal, same markup in EducatorProfile, AIUsage, CollegePrep, Subject): order summary (item, who, what you get, price, promo REBYU10 −10%, VAT 12% included, total, renewal line), Pay with GCash / Maya / Card (number, expiry, CVC, name) / QR Ph / Over the counter, receipt email, Renew automatically for plans and access (on by default for AI plans, off for College Prep), agree to Terms and Refund policy, Pay ₱X → Processing → Payment successful (reference, what unlocked, next-step button). Opened by Enroll on educator programs, Choose Plus/Pro in the plans window, and Continue in Unlock every lesson
- `MindMap.dc.html` — Mind map (from Workspace → Mind map, or Library → Mind maps): branch filter chips, a radial map (topic in the middle, coloured branches, idea nodes), zoom, collapse/expand all, Save to Library; clicking an idea shows its note and source page, with Make flashcards / Quiz me on this branch / Ask the AI Tutor. Workspace tools are now Flashcards, Quiz, Course, Mind map, Mock exam, Games, Study Mode; the Games picker no longer lists quiz or flashcard activities (they are their own tools)
- `MyPrograms.dc.html` — My programs (learner, in the sidebar under Dashboard): Active / Invitations / Completed tabs; program cards (educator, exam, section and instructor, lesson progress, next live class, assessments due, Details and Continue); invitations from review centers with Accept & join or Decline; Details shows the program hero, curriculum progress per major category, assessments due from the instructor, next live class, announcements, the instructor and Leave program (confirm)
- `CourseView.dc.html` — Educator course page, same layout as the instructor's course view (capstone admin certification page) in indigo: hero with status, category, counts, title, description, price · batch · enrolled; stacked icon buttons Edit course, Students, Question bank, Videos, Results; Assessments button with missing count. Body: Major → Middle → Lesson curriculum (quiz built or missing, Preview, Edit ↗), Required assessments list, Results. Course cards open it (`?c=0..4`); Save draft in the course editor lands here with a Draft saved banner (`?saved=1`)
- `EduVideos.dc.html` — Channel (educator portal nav, was Videos): channel header with Upload video, 28-day KPIs, Published / Drafts table (thumbnail, linked program, views, likes, comments, visibility, open and delete); Upload video modal (file, title, description, topic, thumbnail, optional program and lesson link, assessments REQUIRED to publish (pick types, choose each from the question bank or + Build new; drafts may skip them), visibility Public / Enrolled only / Unlisted, Save draft or Publish)
- `InstPermissions.dc.html` — My permissions (instructor): per assigned program the section, curriculum access and role preset; every permission from the invite grouped as Courses and programs, Students, Live classes, Money and AI, each allowed (✓) or locked (🔒); includes Manage sections and invite learners; access history; Request more access modal (pick locked permissions, give a reason)
- `InstCourses.dc.html` — Assigned courses. Opens on a clean grid of course cards (banner with exam and section, students and access, progress, lessons live / assessments due / open questions, next class, Open course →). Opening a card shows the course like the capstone admin certification page: green hero (section chip, categories · modules · lessons, title, description, access; stacked icon buttons for Sections & learners, Question bank, Curriculum and Results; Assessments button with due count), then Major Category sections with middle-category cards and numbered lessons (Published/Draft, quiz built or Build quiz, Edit ↗, + Add lesson, uploads; categories outside the instructor's scope are view only). Assessments shows the required quizzes and exams in scope, the assessment builder and the optional AI exam generator; Results shows KPIs, score distribution and most-missed questions. Sections & learners (like the capstone sections tab): section list (All / sections / Not in a section, rename, delete, + New section modal), learner table with Move to and Remove (asks why they left), Current / Former / Pending invitations tabs, and an Invite learners modal (type rows or upload a class list, pick a section; learners join this program). New section asks only a name and description, since it belongs to the open program. Props `view` (list|course) and `tab`; `?course=0|1` and `?tab=asmt|results` open straight into a course
- `InstSchedule.dc.html` — Live classes: week strip, upcoming sessions (linked lesson, RSVPs, missing-link warning, Add link / Start class), past sessions with attendance and replay upload, Schedule a class modal (course and section, linked lesson, date and time, platform, repeat, meeting link)
- `InstStudents.dc.html` — Students & Q&A: Roster (status counts, search, section filter, table with progress, last mock, last active, weakest topic, status; learner panel with mastery by major category, recent attempts, integrity log, locked Message per permissions) and Q&A (Unanswered / Answered / All, thread view, answer, mark resolved, optional AI draft)

## Previewing locally
The screens load `support.js`. Inside Claude Design the canvas provides it; this folder ships a
small local copy so the screens also open in a browser. Run `python -m http.server 4300` here and
open http://localhost:4300/Dashboard.dc.html (opening the file directly will not work).

## Suggested stack mapping
- Public site + apps: React (Vite) + React Router, one route per screen
- Backend: Spring Boot + JPA (existing Rebyu backend)
- Roles: LEARNER, EDUCATOR (review center / independent creator), INSTRUCTOR

## Prompt to paste into Claude Code
> Read HANDOFF.md and every `*.dc.html` file in this folder. They are design screens for my
> exam-prep platform Rebyu. Build them as a React + Vite app with React Router, one route per
> screen, using the design tokens in HANDOFF.md. Make shared components for SiteHeader,
> SiteFooter, the learner Sidebar and the PortalNav. Start with the Website pages and the
> learner Dashboard, then continue screen by screen. Keep placeholder text in [BRACKETS].
