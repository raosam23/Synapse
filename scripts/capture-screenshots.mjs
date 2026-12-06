#!/usr/bin/env node
/**
 * Capture README screenshots from a production Next.js build.
 * API traffic to localhost:8000 is mocked via Playwright route interception
 * (no live backend / LLM keys required).
 *
 * Usage (from frontend/): bun run screenshots
 * Or: node scripts/capture-screenshots.mjs
 */

import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const FRONTEND = path.join(ROOT, "frontend");
const OUT_DIR = path.join(ROOT, "docs", "screenshots");
const API_ORIGIN = "http://localhost:8000";
const APP_ORIGIN = "http://127.0.0.1";
const VIEWPORT = { width: 1440, height: 900 };

const USER = {
  id: "11111111-1111-4111-8111-111111111111",
  email: "sam@example.com",
  name: "Sam Rao",
  created_at: "2026-03-01T10:00:00.000Z",
};

const PROJECT_ID = "22222222-2222-4222-8222-222222222222";
const MEMBER_SAM = "33333333-3333-4333-8333-333333333331";
const MEMBER_PRIYA = "33333333-3333-4333-8333-333333333332";
const MEMBER_ALEX = "33333333-3333-4333-8333-333333333333";
const SPRINT_1 = "44444444-4444-4444-8444-444444444441";
const SPRINT_2 = "44444444-4444-4444-8444-444444444442";
const SPRINT_3 = "44444444-4444-4444-8444-444444444443";

const PROJECT = {
  id: PROJECT_ID,
  name: "Campus Meal Planner",
  requirements: `Build a web app for college students to plan weekly meals on a budget.

Team
- Sam (full-stack, React, FastAPI, Postgres)
- Priya (frontend, TypeScript, accessibility)
- Alex (backend, auth, APIs)

Duration
- 6 weeks total
- Prefer fixed 2-week sprints

Product
- Students can register/login
- Create a weekly meal plan from a recipe catalog
- Filter recipes by diet tags and max cost per meal
- Generate a grocery list from the selected plan
- Mark grocery items as bought
- Save favorite recipes
- Mobile-friendly UI`,
  duration_weeks: 6,
  sprint_length_weeks: 2,
  ai_opinion:
    "Feasible in six weeks with a three-person team. Ship auth + recipe catalog in sprint 1, meal planning + grocery list in sprint 2, and polish (favorites, mobile) in sprint 3. Main risks: recipe data quality and keeping grocery cost estimates honest.",
  status: "active",
  created_by_id: USER.id,
  created_at: "2026-03-02T12:00:00.000Z",
  updated_at: "2026-03-10T16:30:00.000Z",
};

const SECOND_PROJECT = {
  id: "22222222-2222-4222-8222-222222222229",
  name: "Library Desk Booking",
  requirements: "Reserve study desks by hour; admin can close rooms for events.",
  duration_weeks: 4,
  sprint_length_weeks: 2,
  ai_opinion: null,
  status: "planning",
  created_by_id: USER.id,
  created_at: "2026-03-08T09:00:00.000Z",
  updated_at: "2026-03-08T09:00:00.000Z",
};

const MEMBERS = [
  {
    id: MEMBER_SAM,
    name: "Sam Rao",
    skills: ["React", "FastAPI", "Postgres"],
    user_id: USER.id,
    project_id: PROJECT_ID,
  },
  {
    id: MEMBER_PRIYA,
    name: "Priya Shah",
    skills: ["TypeScript", "a11y", "CSS"],
    user_id: "55555555-5555-4555-8555-555555555552",
    project_id: PROJECT_ID,
  },
  {
    id: MEMBER_ALEX,
    name: "Alex Kim",
    skills: ["auth", "APIs", "Postgres"],
    user_id: "55555555-5555-4555-8555-555555555553",
    project_id: PROJECT_ID,
  },
];

const SPRINTS = [
  {
    id: SPRINT_1,
    project_id: PROJECT_ID,
    index: 1,
    start_date: "2026-03-09",
    end_date: "2026-03-22",
  },
  {
    id: SPRINT_2,
    project_id: PROJECT_ID,
    index: 2,
    start_date: "2026-03-23",
    end_date: "2026-04-05",
  },
  {
    id: SPRINT_3,
    project_id: PROJECT_ID,
    index: 3,
    start_date: "2026-04-06",
    end_date: "2026-04-19",
  },
];

const TASKS = [
  {
    id: "66666666-6666-4666-8666-666666666661",
    title: "[Feature]: Email/password auth for students",
    description: "Register, login, and session cookie for the meal planner.",
    status: "done",
    sprint_id: SPRINT_1,
    assignee_id: MEMBER_ALEX,
    story_points: 5,
    risk_flag: false,
    created_by_id: USER.id,
    project_id: PROJECT_ID,
    created_at: "2026-03-03T10:00:00.000Z",
    updated_at: "2026-03-12T18:00:00.000Z",
  },
  {
    id: "66666666-6666-4666-8666-666666666662",
    title: "[Feature]: Recipe catalog with diet tags",
    description: "Browse recipes filtered by veg, vegan, high-protein, and max cost.",
    status: "doing",
    sprint_id: SPRINT_1,
    assignee_id: MEMBER_PRIYA,
    story_points: 5,
    risk_flag: true,
    created_by_id: USER.id,
    project_id: PROJECT_ID,
    created_at: "2026-03-03T10:05:00.000Z",
    updated_at: "2026-03-14T11:00:00.000Z",
  },
  {
    id: "66666666-6666-4666-8666-666666666663",
    title: "[Feature]: Weekly meal plan builder",
    description: "Drag recipes into Mon–Sun slots and show estimated weekly cost.",
    status: "todo",
    sprint_id: SPRINT_1,
    assignee_id: MEMBER_SAM,
    story_points: 8,
    risk_flag: false,
    created_by_id: USER.id,
    project_id: PROJECT_ID,
    created_at: "2026-03-03T10:10:00.000Z",
    updated_at: "2026-03-10T09:00:00.000Z",
  },
  {
    id: "66666666-6666-4666-8666-666666666664",
    title: "[Feature]: Grocery list from meal plan",
    description: "Aggregate ingredients, allow mark-as-bought, print-friendly view.",
    status: "todo",
    sprint_id: SPRINT_1,
    assignee_id: MEMBER_SAM,
    story_points: 5,
    risk_flag: false,
    created_by_id: USER.id,
    project_id: PROJECT_ID,
    created_at: "2026-03-03T10:15:00.000Z",
    updated_at: "2026-03-10T09:05:00.000Z",
  },
  {
    id: "66666666-6666-4666-8666-666666666665",
    title: "[Feature]: Favorite recipes",
    description: "Persist favorites per student for faster planning next week.",
    status: "backlog",
    sprint_id: null,
    assignee_id: null,
    story_points: 3,
    risk_flag: false,
    created_by_id: USER.id,
    project_id: PROJECT_ID,
    created_at: "2026-03-03T10:20:00.000Z",
    updated_at: "2026-03-03T10:20:00.000Z",
  },
  {
    id: "66666666-6666-4666-8666-666666666666",
    title: "[Feature]: Mobile-friendly meal plan layout",
    description: "Responsive plan and grocery views for phone browsers.",
    status: "backlog",
    sprint_id: null,
    assignee_id: null,
    story_points: 5,
    risk_flag: null,
    created_by_id: USER.id,
    project_id: PROJECT_ID,
    created_at: "2026-03-03T10:25:00.000Z",
    updated_at: "2026-03-03T10:25:00.000Z",
  },
];

const SEARCH_USERS = [
  { id: USER.id, email: USER.email, name: USER.name },
  {
    id: "55555555-5555-4555-8555-555555555552",
    email: "priya@example.com",
    name: "Priya Shah",
  },
  {
    id: "55555555-5555-4555-8555-555555555553",
    email: "alex@example.com",
    name: "Alex Kim",
  },
];

let authenticated = false;
let emptyProjects = false;

function json(data, status = 200) {
  return {
    status,
    contentType: "application/json",
    body: status === 204 ? undefined : JSON.stringify(data),
  };
}

function parseUrl(raw) {
  const url = new URL(raw);
  return { pathname: url.pathname.replace(/\/$/, "") || "/", search: url.searchParams };
}

async function mockApi(route) {
  const request = route.request();
  const method = request.method();
  const { pathname, search } = parseUrl(request.url());

  if (!pathname.startsWith("/api/v1")) {
    return route.continue();
  }

  // Auth
  if (pathname === "/api/v1/auth/me" && method === "GET") {
    if (!authenticated) return route.fulfill(json({ detail: "Unauthorized" }, 401));
    return route.fulfill(json(USER));
  }
  if (pathname === "/api/v1/auth/login" && method === "POST") {
    authenticated = true;
    return route.fulfill(json(USER));
  }
  if (pathname === "/api/v1/auth/register" && method === "POST") {
    authenticated = true;
    return route.fulfill(json(USER, 201));
  }
  if (pathname === "/api/v1/auth/logout" && method === "POST") {
    authenticated = false;
    return route.fulfill({ status: 200, body: "" });
  }

  if (!authenticated) {
    return route.fulfill(json({ detail: "Unauthorized" }, 401));
  }

  // Users search
  if (pathname === "/api/v1/users" && method === "GET") {
    const q = (search.get("q") || "").trim().toLowerCase();
    if (q.length < 2) return route.fulfill(json([]));
    const hits = SEARCH_USERS.filter(
      (u) =>
        (u.name && u.name.toLowerCase().includes(q)) ||
        u.email.toLowerCase().includes(q),
    );
    return route.fulfill(json(hits));
  }

  // Projects
  if (pathname === "/api/v1/projects" && method === "GET") {
    return route.fulfill(json(emptyProjects ? [] : [PROJECT, SECOND_PROJECT]));
  }
  if (pathname === `/api/v1/projects/${PROJECT_ID}` && method === "GET") {
    return route.fulfill(json(PROJECT));
  }
  if (pathname.startsWith("/api/v1/projects/") && pathname.endsWith("/agents/run")) {
    return route.fulfill(
      json({ project_id: PROJECT_ID, message: "Created 6 backlog tasks." }),
    );
  }
  if (pathname.startsWith("/api/v1/projects/") && pathname.endsWith("/agents/plan-sprint")) {
    return route.fulfill(
      json({ project_id: PROJECT_ID, message: "Assigned 3 tasks into sprint 1." }),
    );
  }
  if (
    pathname.startsWith("/api/v1/projects/") &&
    pathname.endsWith("/agents/analyze-risk")
  ) {
    return route.fulfill(
      json({ project_id: PROJECT_ID, message: "Set risk flags on 6 tasks." }),
    );
  }

  // Team members
  if (pathname === "/api/v1/team-members" && method === "GET") {
    const projectId = search.get("project_id");
    const rows =
      !projectId || projectId === PROJECT_ID ? MEMBERS : [];
    return route.fulfill(json(rows));
  }

  // Sprints
  if (pathname === "/api/v1/sprints" && method === "GET") {
    const projectId = search.get("project_id");
    const rows =
      !projectId || projectId === PROJECT_ID ? SPRINTS : [];
    return route.fulfill(json(rows));
  }

  // Tasks
  if (pathname === "/api/v1/tasks" && method === "GET") {
    const projectId = search.get("project_id");
    const status = search.get("status");
    let rows = !projectId || projectId === PROJECT_ID ? TASKS : [];
    if (status) rows = rows.filter((t) => t.status === status);
    return route.fulfill(json(rows));
  }

  // Comments / deps (task detail) — empty is fine for board shots
  if (pathname === "/api/v1/comments" && method === "GET") {
    return route.fulfill(json([]));
  }
  if (pathname === "/api/v1/task-dependencies" && method === "GET") {
    return route.fulfill(json([]));
  }

  console.warn(`Unhandled mock: ${method} ${pathname}`);
  return route.fulfill(json({ detail: `No mock for ${method} ${pathname}` }, 404));
}

async function shot(page, fileName) {
  await page.evaluate(() => {
    const active = document.activeElement;
    if (active && typeof active.blur === "function") active.blur();
  });
  await page.waitForTimeout(400);
  const dest = path.join(OUT_DIR, fileName);
  await page.screenshot({ path: dest, fullPage: false });
  console.log(`wrote ${path.relative(ROOT, dest)}`);
}

async function main() {
  await mkdir(OUT_DIR, { recursive: true });

  console.log("Building frontend (production)…");
  await run("bun", ["run", "build"], {
    cwd: FRONTEND,
    env: {
      ...process.env,
      NEXT_PUBLIC_API_BASE_URL: API_ORIGIN,
      NEXT_TELEMETRY_DISABLED: "1",
    },
  });

  const port = await findFreePort(3010);
  const appUrl = `${APP_ORIGIN}:${port}`;
  console.log(`Starting next start on ${appUrl}…`);
  const server = spawn("bun", ["run", "start", "--", "-p", String(port), "-H", "127.0.0.1"], {
    cwd: FRONTEND,
    env: {
      ...process.env,
      NEXT_PUBLIC_API_BASE_URL: API_ORIGIN,
      PORT: String(port),
      NEXT_TELEMETRY_DISABLED: "1",
    },
    stdio: ["ignore", "pipe", "pipe"],
  });

  let serverLog = "";
  server.stdout.on("data", (chunk) => {
    serverLog += chunk.toString();
  });
  server.stderr.on("data", (chunk) => {
    serverLog += chunk.toString();
  });

  try {
    await waitForApp(appUrl);
    const browser = await chromium.launch({ headless: true });
    const context = await browser.newContext({
      viewport: VIEWPORT,
      deviceScaleFactor: 1,
    });
    const page = await context.newPage();
    await page.route(`${API_ORIGIN}/**`, mockApi);
    await page.addStyleTag({
      content: `*, *::before, *::after { caret-color: transparent !important; }`,
    }).catch(() => {});

    // 1) Login (unauthenticated)
    authenticated = false;
    emptyProjects = false;
    await page.goto(`${appUrl}/login`, { waitUntil: "networkidle" });
    await page.waitForSelector("text=Log in");
    await injectCaretHide(page);
    await shot(page, "01-login.png");

    // 2) Empty projects
    authenticated = true;
    emptyProjects = true;
    await page.goto(`${appUrl}/projects`, { waitUntil: "networkidle" });
    await page.waitForSelector("text=No projects yet");
    await injectCaretHide(page);
    await shot(page, "02-projects-empty.png");

    // 3) Projects list
    emptyProjects = false;
    await page.goto(`${appUrl}/projects`, { waitUntil: "networkidle" });
    await page.waitForSelector("text=Campus Meal Planner");
    await injectCaretHide(page);
    await shot(page, "03-projects-list.png");

    // 4) Project overview (requirements + AI opinion + agents)
    await page.goto(`${appUrl}/projects/${PROJECT_ID}`, {
      waitUntil: "networkidle",
    });
    await page.waitForSelector("text=AI opinion");
    await page.waitForSelector("text=Analyze Requirements");
    await injectCaretHide(page);
    await shot(page, "04-project-overview.png");

    // 5) Sprint board with filled columns
    await page.goto(`${appUrl}/projects/${PROJECT_ID}/board`, {
      waitUntil: "networkidle",
    });
    await page.waitForSelector("text=Weekly meal plan builder");
    await injectCaretHide(page);
    await shot(page, "05-sprint-board.png");

    // 6) Team roster
    await page.goto(`${appUrl}/projects/${PROJECT_ID}/team`, {
      waitUntil: "networkidle",
    });
    await page.waitForSelector("text=Priya Shah");
    await injectCaretHide(page);
    await shot(page, "06-team-roster.png");

    // Manifest for regenerators / PR authors
    await writeFile(
      path.join(OUT_DIR, "MANIFEST.txt"),
      [
        "01-login.png — Log in (unauthenticated)",
        "02-projects-empty.png — Projects empty state",
        "03-projects-list.png — Projects list with sample projects",
        "04-project-overview.png — Project overview + agent actions",
        "05-sprint-board.png — Sprint kanban (todo/doing/done + backlog)",
        "06-team-roster.png — Team roster with skills",
        "",
        "Produced by: bun run screenshots (frontend/)",
        "API: Playwright interception of http://localhost:8000 (no live LLM)",
        "",
      ].join("\n"),
    );

    await browser.close();
  } finally {
    server.kill("SIGTERM");
    await new Promise((r) => setTimeout(r, 500));
    if (!server.killed) server.kill("SIGKILL");
  }

  if (server.exitCode && server.exitCode !== 0 && server.exitCode !== null) {
    console.error(serverLog);
  }
  console.log("Done.");
}

async function injectCaretHide(page) {
  await page.addStyleTag({
    content: `*, *::before, *::after { caret-color: transparent !important; }`,
  });
}

function run(cmd, args, opts) {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, { ...opts, stdio: "inherit" });
    child.on("exit", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`${cmd} ${args.join(" ")} exited ${code}`));
    });
  });
}

async function findFreePort(start) {
  for (let port = start; port < start + 40; port++) {
    const free = await new Promise((resolve) => {
      const srv = createServer();
      srv.listen(port, "127.0.0.1", () => {
        srv.close(() => resolve(true));
      });
      srv.on("error", () => resolve(false));
    });
    if (free) return port;
  }
  throw new Error("No free port");
}

async function waitForApp(baseUrl, timeoutMs = 90_000) {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    try {
      const res = await fetch(`${baseUrl}/login`);
      if (res.status < 500) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 400));
  }
  throw new Error(`App did not become ready at ${baseUrl}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
