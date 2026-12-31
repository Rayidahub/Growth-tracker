// lib/roadmap/data.ts
// Complete 2-year (96-week) roadmap with daily tasks per phase.
// Tasks rotate through the week to build habit variety.
// Weeks are relative to the user's profile start_date.

export type TaskCategory =
  | 'engineering'
  | 'design'
  | 'frontend'
  | 'ai'
  | 'documentation'
  | 'portfolio'
  | 'branding'
  | 'health'
  | 'learning'

export interface DailyTask {
  id: string
  category: TaskCategory
  task: string
  estimated_minutes: number
  points: number          // contributes to which score pillar
  pillar: 'coding' | 'product' | 'docs' | 'brand' | 'portfolio' | 'discipline' | 'health'
}

export interface DayTasks {
  monday: DailyTask[]
  tuesday: DailyTask[]
  wednesday: DailyTask[]
  thursday: DailyTask[]
  friday: DailyTask[]
  saturday: DailyTask[]
  sunday: DailyTask[]
}

export interface WeeklyFocus {
  weekNumber: number
  phase: string
  phaseWeek: number       // week number within the current phase
  focusAreas: string[]
  theme: string           // one-line description of the week's goal
  dailyTasks: DayTasks
}

// ─────────────────────────────────────────────────────────────
// PHASE DEFINITIONS
// ─────────────────────────────────────────────────────────────

export const PHASES = {
  'Phase 1': { weeks: [1, 24],  label: 'Foundation',  description: 'Build consistent habits, ship daily, master fundamentals' },
  'Phase 2': { weeks: [25, 52], label: 'Momentum',    description: 'Raise quality and depth, grow portfolio, build in public' },
  'Phase 3': { weeks: [53, 76], label: 'Mastery',     description: 'Sustained high performance, OSS contributions, thought leadership' },
  'Phase 4': { weeks: [77, 96], label: 'Leadership',  description: 'Mentor others, lead projects, establish authority' },
}

// ─────────────────────────────────────────────────────────────
// TASK LIBRARY — reusable building blocks
// ─────────────────────────────────────────────────────────────

// Phase 1 task pools
const P1_ENG: DailyTask[] = [
  { id: 'p1-eng-01', category: 'engineering', task: 'Complete one LeetCode easy/medium problem', estimated_minutes: 30, points: 3, pillar: 'coding' },
  { id: 'p1-eng-02', category: 'engineering', task: 'Read 20 pages of a technical book or MDN article', estimated_minutes: 25, points: 2, pillar: 'coding' },
  { id: 'p1-eng-03', category: 'engineering', task: 'Push at least 1 commit to a personal project', estimated_minutes: 45, points: 4, pillar: 'coding' },
  { id: 'p1-eng-04', category: 'engineering', task: 'Watch a coding tutorial and build the example', estimated_minutes: 40, points: 3, pillar: 'coding' },
  { id: 'p1-eng-05', category: 'engineering', task: 'Refactor a function you wrote this week', estimated_minutes: 20, points: 2, pillar: 'coding' },
  { id: 'p1-eng-06', category: 'engineering', task: 'Set up or improve your local dev environment', estimated_minutes: 30, points: 2, pillar: 'coding' },
]
const P1_FE: DailyTask[] = [
  { id: 'p1-fe-01', category: 'frontend', task: 'Build a UI component from scratch (button, card, modal)', estimated_minutes: 45, points: 3, pillar: 'coding' },
  { id: 'p1-fe-02', category: 'frontend', task: 'Study and replicate a Tailwind layout from a reference site', estimated_minutes: 40, points: 3, pillar: 'coding' },
  { id: 'p1-fe-03', category: 'frontend', task: 'Practice CSS Grid or Flexbox with a real layout challenge', estimated_minutes: 30, points: 2, pillar: 'coding' },
  { id: 'p1-fe-04', category: 'frontend', task: 'Implement a responsive breakpoint on a current project', estimated_minutes: 35, points: 2, pillar: 'coding' },
]
const P1_AI: DailyTask[] = [
  { id: 'p1-ai-01', category: 'ai', task: 'Use Claude or ChatGPT to debug a real problem you hit today', estimated_minutes: 15, points: 2, pillar: 'coding' },
  { id: 'p1-ai-02', category: 'ai', task: 'Write one prompt and iterate it 3 times to improve the output', estimated_minutes: 20, points: 2, pillar: 'coding' },
  { id: 'p1-ai-03', category: 'ai', task: 'Use Cursor to generate a function and review/edit the output', estimated_minutes: 25, points: 2, pillar: 'coding' },
]
const P1_DOCS: DailyTask[] = [
  { id: 'p1-doc-01', category: 'documentation', task: 'Post a Twitter/X thread about something you built or learned', estimated_minutes: 20, points: 3, pillar: 'docs' },
  { id: 'p1-doc-02', category: 'documentation', task: 'Write a short blog post (300-500 words) on a concept you learned', estimated_minutes: 35, points: 4, pillar: 'docs' },
  { id: 'p1-doc-03', category: 'documentation', task: 'Add a README to one of your GitHub repos', estimated_minutes: 25, points: 3, pillar: 'docs' },
  { id: 'p1-doc-04', category: 'documentation', task: 'Update your LinkedIn with a recent project or learning', estimated_minutes: 15, points: 2, pillar: 'brand' },
]
const P1_DESIGN: DailyTask[] = [
  { id: 'p1-des-01', category: 'design', task: 'Study and screenshot 3 UI designs you admire — note what works', estimated_minutes: 20, points: 2, pillar: 'product' },
  { id: 'p1-des-02', category: 'design', task: 'Recreate a simple screen in Figma from a reference', estimated_minutes: 45, points: 3, pillar: 'product' },
  { id: 'p1-des-03', category: 'design', task: 'Write a UX critique of an app you use daily (100-200 words)', estimated_minutes: 20, points: 2, pillar: 'product' },
]
const P1_PORT: DailyTask[] = [
  { id: 'p1-port-01', category: 'portfolio', task: 'Spend 45 min adding a feature to your portfolio project', estimated_minutes: 45, points: 4, pillar: 'portfolio' },
  { id: 'p1-port-02', category: 'portfolio', task: 'Deploy the latest version of your portfolio project', estimated_minutes: 20, points: 3, pillar: 'portfolio' },
  { id: 'p1-port-03', category: 'portfolio', task: 'Write a case study paragraph for a project you completed', estimated_minutes: 30, points: 3, pillar: 'portfolio' },
]
const P1_HEALTH: DailyTask[] = [
  { id: 'p1-health-01', category: 'health', task: '30-minute walk or workout', estimated_minutes: 30, points: 3, pillar: 'health' },
  { id: 'p1-health-02', category: 'health', task: '8 glasses of water — track it', estimated_minutes: 2, points: 1, pillar: 'health' },
  { id: 'p1-health-03', category: 'health', task: '7+ hours of sleep tonight — set your alarm now', estimated_minutes: 2, points: 2, pillar: 'health' },
  { id: 'p1-health-04', category: 'health', task: '10-minute morning stretch or meditation', estimated_minutes: 10, points: 2, pillar: 'health' },
]

// Phase 2 task pools (harder, more output-focused)
const P2_ENG: DailyTask[] = [
  { id: 'p2-eng-01', category: 'engineering', task: 'Complete one LeetCode medium problem — write explanation in comments', estimated_minutes: 45, points: 4, pillar: 'coding' },
  { id: 'p2-eng-02', category: 'engineering', task: 'Implement a full feature (not just a component) end-to-end', estimated_minutes: 90, points: 8, pillar: 'coding' },
  { id: 'p2-eng-03', category: 'engineering', task: 'Write unit tests for a module you built this week', estimated_minutes: 40, points: 4, pillar: 'coding' },
  { id: 'p2-eng-04', category: 'engineering', task: 'Review and merge a PR (or self-review your own PR thoroughly)', estimated_minutes: 30, points: 3, pillar: 'coding' },
  { id: 'p2-eng-05', category: 'engineering', task: 'Deep-dive one TypeScript advanced concept and apply it', estimated_minutes: 50, points: 4, pillar: 'coding' },
  { id: 'p2-eng-06', category: 'engineering', task: 'Audit your project for performance or accessibility issues', estimated_minutes: 40, points: 3, pillar: 'coding' },
]
const P2_FE: DailyTask[] = [
  { id: 'p2-fe-01', category: 'frontend', task: 'Build a complex interactive component (data table, calendar, drag-drop)', estimated_minutes: 90, points: 6, pillar: 'coding' },
  { id: 'p2-fe-02', category: 'frontend', task: 'Implement animations or micro-interactions on a current project', estimated_minutes: 50, points: 4, pillar: 'coding' },
  { id: 'p2-fe-03', category: 'frontend', task: 'Optimise a page for Core Web Vitals (LCP, CLS, FID)', estimated_minutes: 60, points: 5, pillar: 'coding' },
]
const P2_DOCS: DailyTask[] = [
  { id: 'p2-doc-01', category: 'documentation', task: 'Write a long-form blog post (700-1000 words) with code examples', estimated_minutes: 60, points: 6, pillar: 'docs' },
  { id: 'p2-doc-02', category: 'documentation', task: 'Record a 2-3 minute Loom/screen share explaining something you built', estimated_minutes: 30, points: 5, pillar: 'docs' },
  { id: 'p2-doc-03', category: 'documentation', task: 'Post a LinkedIn article about a technical challenge you solved', estimated_minutes: 40, points: 5, pillar: 'brand' },
  { id: 'p2-doc-04', category: 'documentation', task: 'Contribute to open source docs — fix a typo or improve an example', estimated_minutes: 30, points: 4, pillar: 'docs' },
]
const P2_PORT: DailyTask[] = [
  { id: 'p2-port-01', category: 'portfolio', task: 'Ship a new feature to your main portfolio project and tweet about it', estimated_minutes: 90, points: 8, pillar: 'portfolio' },
  { id: 'p2-port-02', category: 'portfolio', task: 'Write a full case study (problem, process, solution) for a project', estimated_minutes: 60, points: 6, pillar: 'portfolio' },
  { id: 'p2-port-03', category: 'portfolio', task: 'Record a 5-minute walkthrough demo of a project and post it', estimated_minutes: 40, points: 5, pillar: 'portfolio' },
]

// Phase 3 task pools (mastery-level — OSS, teaching, deep technical)
const P3_ENG: DailyTask[] = [
  { id: 'p3-eng-01', category: 'engineering', task: 'Contribute a real bug fix or feature to an open source project', estimated_minutes: 120, points: 10, pillar: 'coding' },
  { id: 'p3-eng-02', category: 'engineering', task: 'Architect and document a new system design for a project', estimated_minutes: 90, points: 8, pillar: 'coding' },
  { id: 'p3-eng-03', category: 'engineering', task: 'Complete a hard LeetCode problem with optimal time/space complexity', estimated_minutes: 60, points: 6, pillar: 'coding' },
  { id: 'p3-eng-04', category: 'engineering', task: 'Deep-dive a codebase you admire — write notes on their patterns', estimated_minutes: 75, points: 5, pillar: 'coding' },
]
const P3_DOCS: DailyTask[] = [
  { id: 'p3-doc-01', category: 'documentation', task: 'Publish a technical tutorial that others can follow step-by-step', estimated_minutes: 90, points: 8, pillar: 'docs' },
  { id: 'p3-doc-02', category: 'documentation', task: 'Answer 3 StackOverflow or GitHub Discussions questions in your domain', estimated_minutes: 45, points: 5, pillar: 'docs' },
  { id: 'p3-doc-03', category: 'documentation', task: 'Write a Twitter/X thread with 10+ tips from your experience', estimated_minutes: 40, points: 5, pillar: 'brand' },
]
const P3_PORT: DailyTask[] = [
  { id: 'p3-port-01', category: 'portfolio', task: 'Launch a side project or feature with a Product Hunt / Hacker News post', estimated_minutes: 120, points: 12, pillar: 'portfolio' },
  { id: 'p3-port-02', category: 'portfolio', task: 'Record a 10-minute deep technical walkthrough of a project', estimated_minutes: 60, points: 7, pillar: 'portfolio' },
]

// Phase 4 task pools (leadership, mentoring, authority)
const P4_ENG: DailyTask[] = [
  { id: 'p4-eng-01', category: 'engineering', task: 'Lead a code review session — give specific, constructive feedback', estimated_minutes: 60, points: 8, pillar: 'coding' },
  { id: 'p4-eng-02', category: 'engineering', task: 'Write an RFC (Request for Comments) for a technical decision', estimated_minutes: 90, points: 9, pillar: 'coding' },
  { id: 'p4-eng-03', category: 'engineering', task: 'Pair program with a junior and document what you taught them', estimated_minutes: 90, points: 8, pillar: 'coding' },
]
const P4_DOCS: DailyTask[] = [
  { id: 'p4-doc-01', category: 'documentation', task: 'Publish a technical article or newsletter edition (1000+ words)', estimated_minutes: 90, points: 10, pillar: 'docs' },
  { id: 'p4-doc-02', category: 'documentation', task: 'Speak or present at a meetup, conference, or Twitter Space', estimated_minutes: 120, points: 12, pillar: 'brand' },
  { id: 'p4-doc-03', category: 'documentation', task: 'Create a free resource (template, tool, guide) and share it publicly', estimated_minutes: 90, points: 10, pillar: 'docs' },
]

// ─────────────────────────────────────────────────────────────
// WEEK GENERATOR
// Builds a WeeklyFocus from a pool config
// ─────────────────────────────────────────────────────────────

function makeWeek(
  weekNumber: number,
  phase: string,
  phaseWeek: number,
  theme: string,
  focusAreas: string[],
  pools: { mon: DailyTask[]; tue: DailyTask[]; wed: DailyTask[]; thu: DailyTask[]; fri: DailyTask[]; sat: DailyTask[]; sun: DailyTask[] }
): WeeklyFocus {
  return {
    weekNumber,
    phase,
    phaseWeek,
    theme,
    focusAreas,
    dailyTasks: {
      monday:    pools.mon,
      tuesday:   pools.tue,
      wednesday: pools.wed,
      thursday:  pools.thu,
      friday:    pools.fri,
      saturday:  pools.sat,
      sunday:    pools.sun,
    },
  }
}

// ─────────────────────────────────────────────────────────────
// COMMON DAILY STRUCTURE HELPERS
// ─────────────────────────────────────────────────────────────

function p1Day(eng: DailyTask, fe: DailyTask, ai: DailyTask, docs: DailyTask, health: DailyTask): DailyTask[] {
  return [eng, fe, ai, docs, health]
}
function p1Weekend(port: DailyTask, design: DailyTask, health: DailyTask): DailyTask[] {
  return [port, design, health]
}
function p2Day(eng: DailyTask, fe: DailyTask, docs: DailyTask, health: DailyTask): DailyTask[] {
  return [eng, fe, docs, health]
}
function p2Weekend(port: DailyTask, docs: DailyTask, health: DailyTask): DailyTask[] {
  return [port, docs, health]
}

// ─────────────────────────────────────────────────────────────
// PHASE 1 WEEKS (1–24) — Foundation
// ─────────────────────────────────────────────────────────────

const phase1Weeks: WeeklyFocus[] = []

// Weeks 1-6: Pure fundamentals — HTML/CSS/JS/TypeScript basics
for (let w = 1; w <= 6; w++) {
  const themes = [
    'Set up your environment and build your first component',
    'Master CSS layouts — Grid and Flexbox deep dive',
    'TypeScript fundamentals — types, interfaces, generics',
    'React core — components, state, props, hooks',
    'Next.js routing, data fetching, and SSR basics',
    'Tailwind CSS and building a complete UI from scratch',
  ]
  phase1Weeks.push(makeWeek(w, 'Phase 1', w, themes[w - 1],
    ['Frontend Fundamentals', 'Daily Coding', 'Documentation'],
    {
      mon: p1Day(P1_ENG[0], P1_FE[0], P1_AI[0], P1_DOCS[0], P1_HEALTH[0]),
      tue: p1Day(P1_ENG[1], P1_FE[1], P1_AI[1], P1_DOCS[2], P1_HEALTH[1]),
      wed: p1Day(P1_ENG[2], P1_FE[2], P1_AI[2], P1_DOCS[1], P1_HEALTH[2]),
      thu: p1Day(P1_ENG[3], P1_FE[3], P1_AI[0], P1_DOCS[3], P1_HEALTH[3]),
      fri: p1Day(P1_ENG[4], P1_FE[0], P1_AI[1], P1_DOCS[0], P1_HEALTH[0]),
      sat: p1Weekend(P1_PORT[0], P1_DESIGN[0], P1_HEALTH[1]),
      sun: p1Weekend(P1_PORT[1], P1_DESIGN[1], P1_HEALTH[2]),
    }
  ))
}

// Weeks 7-12: JavaScript deep dive + first portfolio project
for (let w = 7; w <= 12; w++) {
  const pw = w - 6
  const themes = [
    'Async JavaScript — Promises, async/await, error handling',
    'APIs and data fetching — REST, fetch, Axios, SWR',
    'State management — Context, Zustand, React Query',
    'Build and deploy your first full-stack mini-app',
    'Testing fundamentals — Jest, React Testing Library',
    'Git workflows — branching, PRs, code review',
  ]
  phase1Weeks.push(makeWeek(w, 'Phase 1', pw, themes[pw - 1],
    ['JavaScript Mastery', 'Portfolio Building', 'Public Documentation'],
    {
      mon: p1Day(P1_ENG[2], P1_FE[1], P1_AI[1], P1_DOCS[1], P1_HEALTH[0]),
      tue: p1Day(P1_ENG[0], P1_FE[2], P1_AI[2], P1_DOCS[0], P1_HEALTH[3]),
      wed: p1Day(P1_ENG[3], P1_FE[3], P1_AI[0], P1_DOCS[2], P1_HEALTH[1]),
      thu: p1Day(P1_ENG[1], P1_FE[0], P1_AI[1], P1_DOCS[3], P1_HEALTH[2]),
      fri: p1Day(P1_ENG[5], P1_FE[1], P1_AI[2], P1_DOCS[1], P1_HEALTH[0]),
      sat: p1Weekend(P1_PORT[1], P1_DESIGN[2], P1_HEALTH[1]),
      sun: p1Weekend(P1_PORT[2], P1_DESIGN[0], P1_HEALTH[3]),
    }
  ))
}

// Weeks 13-18: Design skills + product thinking
for (let w = 13; w <= 18; w++) {
  const pw = w - 12
  const themes = [
    'Figma fundamentals — auto layout, components, variants',
    'UX principles — user flows, wireframing, information architecture',
    'Design systems — build your own component library',
    'Product thinking — how to identify and frame problems',
    'Case study writing — document your design process',
    'Accessibility — WCAG, semantic HTML, ARIA',
  ]
  phase1Weeks.push(makeWeek(w, 'Phase 1', pw, themes[pw - 1],
    ['Design Practice', 'Product Thinking', 'Portfolio'],
    {
      mon: p1Day(P1_ENG[0], P1_FE[0], P1_AI[0], P1_DOCS[0], P1_HEALTH[0]),
      tue: [P1_DESIGN[1], P1_FE[2], P1_AI[1], P1_DOCS[2], P1_HEALTH[1]],
      wed: p1Day(P1_ENG[2], P1_FE[3], P1_AI[2], P1_DOCS[1], P1_HEALTH[2]),
      thu: [P1_DESIGN[0], P1_FE[1], P1_AI[0], P1_DOCS[3], P1_HEALTH[3]],
      fri: [P1_DESIGN[2], P1_FE[0], P1_AI[1], P1_DOCS[0], P1_HEALTH[0]],
      sat: p1Weekend(P1_PORT[0], P1_DESIGN[2], P1_HEALTH[1]),
      sun: p1Weekend(P1_PORT[2], P1_DESIGN[1], P1_HEALTH[2]),
    }
  ))
}

// Weeks 19-24: AI-native workflow + Phase 1 portfolio polish
for (let w = 19; w <= 24; w++) {
  const pw = w - 18
  const themes = [
    'AI-assisted development — Cursor, Copilot, Claude workflows',
    'Build an AI-powered feature into a project',
    'Prompt engineering for developers',
    'Portfolio project sprint — ship something complete',
    'Portfolio website polish and deploy',
    'Phase 1 review — document everything you built',
  ]
  phase1Weeks.push(makeWeek(w, 'Phase 1', pw, themes[pw - 1],
    ['AI-Native Workflow', 'Portfolio Polish', 'Phase Review'],
    {
      mon: p1Day(P1_ENG[2], P1_FE[0], P1_AI[2], P1_DOCS[1], P1_HEALTH[0]),
      tue: p1Day(P1_ENG[3], P1_FE[1], P1_AI[0], P1_DOCS[0], P1_HEALTH[3]),
      wed: [P1_ENG[0], P1_FE[2], P1_AI[1], P1_DOCS[2], P1_HEALTH[1]],
      thu: [P1_ENG[4], P1_FE[3], P1_AI[2], P1_DOCS[3], P1_HEALTH[2]],
      fri: [P1_ENG[1], P1_FE[0], P1_AI[0], P1_DOCS[1], P1_HEALTH[0]],
      sat: p1Weekend(P1_PORT[1], P1_DESIGN[0], P1_HEALTH[1]),
      sun: [P1_PORT[2], ...p1Weekend(P1_PORT[0], P1_DESIGN[2], P1_HEALTH[2]).slice(1)],
    }
  ))
}

// ─────────────────────────────────────────────────────────────
// PHASE 2 WEEKS (25–52) — Momentum
// ─────────────────────────────────────────────────────────────

const phase2Weeks: WeeklyFocus[] = []

// Weeks 25-36: Advanced engineering + second portfolio project
for (let w = 25; w <= 36; w++) {
  const pw = w - 24
  const p2Themes = [
    'Advanced React patterns — compound components, render props',
    'Node.js and backend fundamentals — Express, REST APIs',
    'Databases — PostgreSQL, Supabase, data modeling',
    'Authentication and security best practices',
    'Full-stack project: design → build → deploy',
    'Performance optimisation — caching, lazy loading, CDN',
    'Advanced TypeScript — conditional types, mapped types',
    'Monorepos and advanced tooling — Turbo, pnpm workspaces',
    'CI/CD pipelines — GitHub Actions, automated deployments',
    'Real-time features — WebSockets, SSE, Supabase realtime',
    'Error handling, logging, monitoring — Sentry, PostHog',
    'Building for scale — architecture review and refactoring',
  ]
  phase2Weeks.push(makeWeek(w, 'Phase 2', pw, p2Themes[pw - 1],
    ['Advanced Engineering', 'Portfolio Projects', 'Public Building'],
    {
      mon: p2Day(P2_ENG[0], P2_FE[0], P2_DOCS[0], P1_HEALTH[0]),
      tue: p2Day(P2_ENG[1], P2_FE[1], P2_DOCS[2], P1_HEALTH[1]),
      wed: p2Day(P2_ENG[2], P2_FE[2], P2_DOCS[1], P1_HEALTH[2]),
      thu: p2Day(P2_ENG[3], P2_FE[0], P2_DOCS[3], P1_HEALTH[3]),
      fri: p2Day(P2_ENG[4], P2_FE[1], P2_DOCS[0], P1_HEALTH[0]),
      sat: p2Weekend(P2_PORT[0], P2_DOCS[1], P1_HEALTH[1]),
      sun: p2Weekend(P2_PORT[1], P2_DOCS[2], P1_HEALTH[2]),
    }
  ))
}

// Weeks 37-52: Product + brand building + deep specialisation
for (let w = 37; w <= 52; w++) {
  const pw = w - 36
  const themes = [
    'Product metrics — analytics, A/B testing, user feedback',
    'Design to code — ship pixel-perfect UI from Figma',
    'Open source — contribute to a project you use daily',
    'Public API design — build and document a REST API',
    'Technical writing — write a series, not just one post',
    'Build in public — launch something small every week',
    'Advanced AI integration — RAG, embeddings, agent flows',
    'Mobile-first design and Progressive Web Apps',
    'Internationalisation, localisation, timezone handling',
    'Build a developer tool or CLI and open-source it',
    'Phase 2 portfolio showcase — write 3 full case studies',
    'Phase 2 review — audit scores, plan Phase 3 focus',
    'Brand building — consistent voice across all platforms',
    'Community engagement — reply, retweet, give value daily',
    'Freelance/client project — build something for someone else',
    'Phase 2 final push — ship your best project yet',
  ]
  phase2Weeks.push(makeWeek(w, 'Phase 2', pw, themes[pw - 1] ?? 'Phase 2 deep work sprint',
    ['Product Depth', 'Brand Building', 'Shipping'],
    {
      mon: p2Day(P2_ENG[5], P2_FE[2], P2_DOCS[0], P1_HEALTH[0]),
      tue: p2Day(P2_ENG[0], P2_FE[0], P2_DOCS[3], P1_HEALTH[3]),
      wed: p2Day(P2_ENG[2], P2_FE[1], P2_DOCS[1], P1_HEALTH[1]),
      thu: p2Day(P2_ENG[4], P2_FE[2], P2_DOCS[2], P1_HEALTH[2]),
      fri: p2Day(P2_ENG[1], P2_FE[0], P2_DOCS[0], P1_HEALTH[0]),
      sat: p2Weekend(P2_PORT[2], P2_DOCS[1], P1_HEALTH[1]),
      sun: p2Weekend(P2_PORT[0], P2_DOCS[3], P1_HEALTH[2]),
    }
  ))
}

// ─────────────────────────────────────────────────────────────
// PHASE 3 WEEKS (53–76) — Mastery
// ─────────────────────────────────────────────────────────────

const phase3Weeks: WeeklyFocus[] = []
for (let w = 53; w <= 76; w++) {
  const pw = w - 52
  const themes = [
    'OSS contribution — merged PR in a starred repo',
    'System design interview prep — HLD and LLD',
    'Build a SaaS product from scratch — week 1',
    'Build a SaaS product from scratch — week 2',
    'Build a SaaS product from scratch — week 3 (launch)',
    'Technical conference talk prep or workshop',
    'Advanced AI systems — fine-tuning, agents, RAG pipelines',
    'Leading without authority — influence through quality',
    'Code architecture — domain-driven design patterns',
    'Performance mastery — profiling, optimisation, benchmarking',
    'Security deep dive — OWASP top 10 in practice',
    'Build and publish an npm package',
    'Write a comprehensive engineering guide (2000+ words)',
    'Mentoring — help a junior engineer with their project',
    'OSS maintainer sprint — review issues and PRs',
    'Product launch — full go-to-market for a side project',
    'Data engineering basics — pipelines, warehouses, dbt',
    'Mobile development — React Native or Expo basics',
    'Technical leadership — run a team meeting or retro',
    'Portfolio v3 — complete redesign and relaunch',
    'Industry networking — 5 meaningful connections this week',
    'Phase 3 portfolio: 5 fully documented case studies',
    'Speaking or podcast appearance',
    'Phase 3 review and Phase 4 plan',
  ]
  phase3Weeks.push(makeWeek(w, 'Phase 3', pw, themes[pw - 1] ?? 'Mastery sprint',
    ['OSS Contributions', 'Thought Leadership', 'Deep Technical Work'],
    {
      mon: [P3_ENG[0], P2_FE[0], P3_DOCS[0], P1_HEALTH[0]],
      tue: [P3_ENG[1], P2_FE[1], P3_DOCS[1], P1_HEALTH[1]],
      wed: [P3_ENG[2], P2_FE[2], P3_DOCS[2], P1_HEALTH[2]],
      thu: [P3_ENG[3], P2_FE[0], P3_DOCS[0], P1_HEALTH[3]],
      fri: [P3_ENG[0], P2_FE[1], P3_DOCS[1], P1_HEALTH[0]],
      sat: [...P3_PORT, P1_HEALTH[1]],
      sun: [P3_PORT[1], P3_DOCS[2], P1_HEALTH[2]],
    }
  ))
}

// ─────────────────────────────────────────────────────────────
// PHASE 4 WEEKS (77–96) — Leadership
// ─────────────────────────────────────────────────────────────

const phase4Weeks: WeeklyFocus[] = []
for (let w = 77; w <= 96; w++) {
  const pw = w - 76
  const themes = [
    'Build and launch your personal brand newsletter',
    'Create a free course or tutorial series',
    'Lead a real project from inception to delivery',
    'Staff-level system design — write the doc, present it',
    'Hire or mentor someone — document the process',
    'Build a platform or tool others depend on',
    'Give a conference talk or workshop',
    'Engineering blog series — 5 posts, 5 weeks',
    'Open source project — become a co-maintainer',
    'Technical advisor to a startup or small team',
    'Year 2 portfolio showcase — 10 projects documented',
    'Assess the job market — update CV, LinkedIn, portfolio',
    'Technical interview prep sprint',
    'Final project — your magnum opus',
    'Ship it — deploy, announce, promote',
    'Retrospective — 2 years, what changed, what\'s next',
    'Next phase planning — year 3 goals',
    'Rest, reflect, and recharge',
    'Teach what you know — write your engineering philosophy',
    'The next chapter — plan your first senior role',
  ]
  phase4Weeks.push(makeWeek(w, 'Phase 4', pw, themes[pw - 1] ?? 'Leadership sprint',
    ['Technical Leadership', 'Mentoring', 'Building Legacy'],
    {
      mon: [P4_ENG[0], P2_FE[0], P4_DOCS[0], P1_HEALTH[0]],
      tue: [P4_ENG[1], P2_FE[1], P4_DOCS[1], P1_HEALTH[1]],
      wed: [P4_ENG[2], P2_FE[2], P4_DOCS[2], P1_HEALTH[2]],
      thu: [P4_ENG[0], P2_FE[0], P4_DOCS[0], P1_HEALTH[3]],
      fri: [P4_ENG[1], P2_FE[1], P4_DOCS[1], P1_HEALTH[0]],
      sat: [P4_ENG[2], P4_DOCS[2], P1_HEALTH[1]],
      sun: [P4_ENG[0], P4_DOCS[0], P1_HEALTH[2]],
    }
  ))
}

// ─────────────────────────────────────────────────────────────
// EXPORTED COMPLETE ROADMAP
// ─────────────────────────────────────────────────────────────

export const weeklyFocuses: WeeklyFocus[] = [
  ...phase1Weeks,
  ...phase2Weeks,
  ...phase3Weeks,
  ...phase4Weeks,
]

// ─────────────────────────────────────────────────────────────
// HELPER FUNCTIONS
// ─────────────────────────────────────────────────────────────

type DayName = keyof DayTasks

/** Get today's tasks for a user based on their start date */
export function getTodaysTasks(startDate: string): {
  tasks: DailyTask[]
  weekFocus: WeeklyFocus
  weekNumber: number
  dayName: DayName
} {
  const start   = new Date(startDate + 'T00:00:00')
  const today   = new Date()
  today.setHours(0, 0, 0, 0)

  const daysElapsed = Math.floor((today.getTime() - start.getTime()) / 86400000)
  const weekNumber  = Math.min(Math.floor(daysElapsed / 7) + 1, 96)

  const dayIndex = today.getDay() // 0=Sun, 1=Mon, … 6=Sat
  const dayNames: DayName[] = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']
  const dayName = dayNames[dayIndex]

  const weekFocus = weeklyFocuses[weekNumber - 1] ?? weeklyFocuses[weeklyFocuses.length - 1]
  const tasks = weekFocus.dailyTasks[dayName] ?? []

  return { tasks, weekFocus, weekNumber, dayName }
}

/** Get tasks for a specific date */
export function getTasksForDate(startDate: string, targetDate: string): {
  tasks: DailyTask[]
  weekFocus: WeeklyFocus
  weekNumber: number
  dayName: DayName
} {
  const start   = new Date(startDate + 'T00:00:00')
  const target  = new Date(targetDate + 'T00:00:00')

  const daysElapsed = Math.floor((target.getTime() - start.getTime()) / 86400000)
  const weekNumber  = Math.min(Math.max(Math.floor(daysElapsed / 7) + 1, 1), 96)

  const dayIndex = target.getDay()
  const dayNames: DayName[] = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']
  const dayName = dayNames[dayIndex]

  const weekFocus = weeklyFocuses[weekNumber - 1] ?? weeklyFocuses[weeklyFocuses.length - 1]
  const tasks = weekFocus.dailyTasks[dayName] ?? []

  return { tasks, weekFocus, weekNumber, dayName }
}

/** Get a specific week's focus by week number */
export function getWeekFocus(weekNumber: number): WeeklyFocus {
  const idx = Math.min(Math.max(weekNumber - 1, 0), weeklyFocuses.length - 1)
  return weeklyFocuses[idx]
}

/** Format day name nicely */
export function formatDayName(day: DayName): string {
  return day.charAt(0).toUpperCase() + day.slice(1)
}

/** Total estimated minutes for a task list */
export function totalMinutes(tasks: DailyTask[]): number {
  return tasks.reduce((s, t) => s + t.estimated_minutes, 0)
}
