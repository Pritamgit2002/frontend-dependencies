import * as p from "@clack/prompts";
import chalk from "chalk";
import { Command } from "commander";
import {
  type CliFlags,
  type CliResults,
  AvailablePackages,
} from "../types/index.js";

const defaultOptions: CliFlags = {
  noGit: false,
  noInstall: false,
  default: false,
  CI: false,
};

export const run_cli = async (): Promise<CliResults> => {
  const program = new Command()
    .name("deploy-frontend")
    .description("Bootstrap a production-ready frontend app")
    .argument("[dir]", "The name of the application")
    .option("--noGit", "Skip git initialization", defaultOptions.noGit)
    .option(
      "--noInstall",
      "Skip dependency installation",
      defaultOptions.noInstall,
    )
    .option("--default", "Use default options", defaultOptions.default)
    .option("--CI", "Run in CI mode (non-interactive)", defaultOptions.CI)
    .parse(process.argv);

  const cliProvidedName = program.args[0];
  const cliOptions = program.opts<CliFlags>();

  // CI Mode - skip interactive prompts
  if (cliOptions.CI) {
    return build_from_flags(cliProvidedName, cliOptions);
  }

  // Interactive Mode
  const red = "\x1b[38;5;75m";
  const gray = "\x1b[90m";
  const reset = "\x1b[0m";

  const intro = `
 ${gray}____________________________________________________________________${reset}
${gray}/                                                                    \\${reset}
${gray}|${reset}  ${red}█▀▀▄ █▀▀ █▀▀█ █    █▀▀█ █  █    █▀▀▄ █▀▀▄ █▀▀${reset}                     ${gray}|${reset}
${gray}|${reset}  ${red}█  █ █▀▀ █  █ █    █  █ █▄▄█    █▀▀▄ █▀▀▄ █${reset}                       ${gray}|${reset}
${gray}|${reset}  ${red}█▄▄▀ ▀▀▀ █▀▀▀ ▀▀▀  ▀▀▀▀ ▄▄▄█    █▄▄▀ █▄▄▀ ▀▀▀${reset}                     ${gray}|${reset}
${gray}|${reset}                                                                                   ${gray}|${reset}
${gray}|${reset}  🚀 ${red}Frontend Setup${reset}                                                 ${gray}|${reset}
${gray}|${reset}                                                                                   ${gray}|${reset}
${gray}|${reset}  ${gray}Build modern frontend apps with ease${reset}                              ${gray}|${reset}
${gray}\\____________________________________________________________________/${reset}
  `;

  console.log(intro);
  p.intro(chalk.bgCyan(chalk.black(" Frontend Setup ")));

  const project = await p.group(
    {
      // ──────────────────────────────────────────
      // 📦 PROJECT SETUP
      // ──────────────────────────────────────────
      ...add_cli_header("📦 Project Setup"),

      projectName: () =>
        p.text({
          message: "What will your project be called?",
          placeholder: "my-awesome-app (use '.' for current dir)",
          defaultValue: cliProvidedName || "my-frontend-app",
          validate: (value: string) => {
            if (!value) return "Please enter a project name";
            if (!/^[a-z0-9-_/.]+$/i.test(value)) {
              return "Only letters, numbers, dashes, underscores, and slashes allowed";
            }
            if (value === ".") {
              const fs = require("fs");
              const path = require("path");
              const cwd = process.cwd();
              const conflictingPaths = ["src", "package.json"];
              const conflicts = [];
              for (const pathToCheck of conflictingPaths) {
                if (fs.existsSync(path.join(cwd, pathToCheck))) {
                  conflicts.push(pathToCheck);
                }
              }
              if (conflicts.length > 0) {
                return `Current directory already contains: ${conflicts.join(", ")}. Please use a new directory name or run from an empty directory.`;
              }
            }
            return;
          },
        }),

      typescript: () =>
        p.confirm({
          message: "Use TypeScript?",
          initialValue: true,
        }),

      tailwind: () =>
        p.confirm({
          message: "Use Tailwind CSS?",
          initialValue: true,
        }),

      appRouter: () =>
        p.confirm({
          message: "Use App Router?",
          initialValue: true,
        }),

      // ──────────────────────────────────────────
      // ✨ FEATURES
      // ──────────────────────────────────────────
      ...add_cli_header("✨ Features"),

      authentication: () =>
        p.confirm({
          message: "Add Authentication?",
          initialValue: false,
        }),

      authProvider: ({
        results,
      }: {
        results: { authentication?: boolean };
      }) => {
        if (!results.authentication) return Promise.resolve(undefined);
        return p.select<any, AvailablePackages>({
          message: "Select Authentication Provider:",
          options: [
            {
              value: AvailablePackages.clerk,
              label: "Clerk",
              hint: "Modern auth platform",
            },
            {
              value: AvailablePackages.auth0,
              label: "Auth0",
              hint: "Enterprise auth",
            },
            {
              value: AvailablePackages.nextAuth,
              label: "NextAuth.js",
              hint: "Next.js auth",
            },
            {
              value: AvailablePackages.supabaseAuth,
              label: "Supabase Auth",
              hint: "Open source",
            },
            {
              value: AvailablePackages.firebaseAuth,
              label: "Firebase Auth",
              hint: "Google Firebase",
            },
          ],
        });
      },

      uiLibrary: () =>
        p.select<any, AvailablePackages | "none">({
          message: "Select UI Library:",
          options: [
            {
              value: AvailablePackages.shadcn,
              label: "shadcn/ui",
              hint: "Beautiful components",
            },
            {
              value: AvailablePackages.mui,
              label: "Material-UI",
              hint: "Google Material Design",
            },
            {
              value: AvailablePackages.chakra,
              label: "Chakra UI",
              hint: "Simple & modular",
            },
            {
              value: AvailablePackages.mantine,
              label: "Mantine",
              hint: "Full featured",
            },
            {
              value: AvailablePackages.radix,
              label: "Radix UI",
              hint: "Unstyled, accessible",
            },
            { value: "none", label: "None" },
          ],
          initialValue: AvailablePackages.shadcn,
        }),

      icons: () =>
        p.multiselect({
          message: "Select Icon Libraries: (multi-select)",
          options: [
            {
              value: AvailablePackages.lucide,
              label: "Lucide",
              hint: "Beautiful & consistent",
            },
            {
              value: AvailablePackages.reactIcons,
              label: "React Icons",
              hint: "Popular icon sets",
            },
            {
              value: AvailablePackages.heroicons,
              label: "Heroicons",
              hint: "Tailwind team",
            },
            {
              value: AvailablePackages.tabler,
              label: "Tabler Icons",
              hint: "Free & open source",
            },
          ],
          required: false,
        }),

      stateManagement: () =>
        p.select<any, AvailablePackages | "none">({
          message: "Select State Management:",
          options: [
            {
              value: AvailablePackages.zustand,
              label: "Zustand",
              hint: "Lightweight & simple",
            },
            {
              value: AvailablePackages.redux,
              label: "Redux Toolkit",
              hint: "Predictable state",
            },
            {
              value: AvailablePackages.jotai,
              label: "Jotai",
              hint: "Atomic state",
            },
            {
              value: AvailablePackages.valtio,
              label: "Valtio",
              hint: "Proxy-based",
            },
            {
              value: AvailablePackages.recoil,
              label: "Recoil",
              hint: "Facebook's state library",
            },
            { value: "none", label: "None" },
          ],
          initialValue: "none",
        }),

      serverActions: () =>
        p.confirm({
          message: "Use Server Actions?",
          initialValue: false,
        }),

      // ──────────────────────────────────────────
      // 🔌 BACKEND / SERVICES
      // ──────────────────────────────────────────
      ...add_cli_header("🔌 Backend / Services"),

      databaseClient: () =>
        p.select({
          message: "Select Database Client:",
          options: [
            {
              value: AvailablePackages.prisma,
              label: "Prisma",
              hint: "Type-safe ORM",
            },
            {
              value: AvailablePackages.drizzle,
              label: "Drizzle",
              hint: "Lightweight ORM",
            },
            {
              value: AvailablePackages.supabase,
              label: "Supabase",
              hint: "PostgreSQL platform",
            },
            {
              value: AvailablePackages.firebase,
              label: "Firebase",
              hint: "Google's BaaS",
            },
            {
              value: AvailablePackages.mongodb,
              label: "MongoDB",
              hint: "NoSQL database",
            },
            { value: "none", label: "None" },
          ],
          initialValue: "none",
        }),

      cloudSDK: () =>
        p.select({
          message: "Select Cloud SDK:",
          options: [
            {
              value: AvailablePackages.aws,
              label: "AWS SDK",
              hint: "Amazon Web Services",
            },
            {
              value: AvailablePackages.vercel,
              label: "Vercel SDK",
              hint: "Vercel platform",
            },
            {
              value: AvailablePackages.cloudflare,
              label: "Cloudflare",
              hint: "Edge platform",
            },
            {
              value: AvailablePackages.gcp,
              label: "Google Cloud",
              hint: "GCP services",
            },
            { value: "none", label: "None" },
          ],
          initialValue: "none",
        }),

      // ──────────────────────────────────────────
      // 🤖 AI AGENT SDK
      // ──────────────────────────────────────────
      ...add_cli_header("🤖 AI Agent SDK"),

      aiAgentSDK: () =>
        p.select({
          message: "Select AI Agent SDK:",
          options: [
            {
              value: AvailablePackages.openai,
              label: "OpenAI",
              hint: "GPT models",
            },
            {
              value: AvailablePackages.vercelAI,
              label: "Vercel AI SDK",
              hint: "Unified AI interface",
            },
            {
              value: AvailablePackages.anthropic,
              label: "Anthropic",
              hint: "Claude models",
            },
            {
              value: AvailablePackages.gemini,
              label: "Google Gemini",
              hint: "Gemini models",
            },
            { value: "none", label: "None" },
          ],
          initialValue: "none",
        }),

      // ──────────────────────────────────────────
      // 📡 CHANNELS
      // ──────────────────────────────────────────
      ...add_cli_header("📡 Channels"),

      channels: () =>
        p.select({
          message: "Select Real-time Channel:",
          options: [
            {
              value: AvailablePackages.socketio,
              label: "Socket.io",
              hint: "WebSockets + fallbacks",
            },
            {
              value: AvailablePackages.sse,
              label: "Server-Sent Events",
              hint: "Unidirectional streaming",
            },
            {
              value: AvailablePackages.pusher,
              label: "Pusher",
              hint: "Managed WebSockets",
            },
            { value: "none", label: "None" },
          ],
          initialValue: "none",
        }),

      // ──────────────────────────────────────────
      // 🛠️ DX TOOLS
      // ──────────────────────────────────────────
      ...add_cli_header("🛠️ DX Tools"),

      eslint: () =>
        p.confirm({
          message: "Use ESLint?",
          initialValue: true,
        }),

      prettier: () =>
        p.confirm({
          message: "Use Prettier?",
          initialValue: true,
        }),

      testing: () =>
        p.confirm({
          message: "Set up Testing?",
          initialValue: false,
        }),

      testingFramework: ({ results }: { results: { testing?: boolean } }) => {
        if (!results.testing) return Promise.resolve(undefined);
        return p.select({
          message: "Select Testing Framework:",
          options: [
            {
              value: AvailablePackages.vitest,
              label: "Vitest",
              hint: "Fast Vite-native",
            },
            {
              value: AvailablePackages.jest,
              label: "Jest",
              hint: "Popular & reliable",
            },
            {
              value: AvailablePackages.playwright,
              label: "Playwright",
              hint: "E2E testing",
            },
          ],
          initialValue: AvailablePackages.vitest,
        });
      },

      installDeps: () =>
        p.confirm({
          message: "Install dependencies?",
          initialValue: !cliOptions.noInstall,
        }),

      initGit: () =>
        p.confirm({
          message: "Initialize git repository?",
          initialValue: !cliOptions.noGit,
        }),
    },
    {
      onCancel: () => {
        p.cancel("Operation cancelled");
        process.exit(0);
      },
    },
  );

  // Build packages array
  const packages: AvailablePackages[] = [];

  // Project Setup
  if (project.typescript) packages.push(AvailablePackages.typescript);
  if (project.tailwind) packages.push(AvailablePackages.tailwind);
  if (project.appRouter) packages.push(AvailablePackages.appRouter);

  // Features
  if (project.authProvider && (project.authProvider as string) !== "none") {
    packages.push(project.authProvider as AvailablePackages);
  }
  if (project.uiLibrary && (project.uiLibrary as string) !== "none") {
    packages.push(project.uiLibrary as AvailablePackages);
  }
  if (project.icons && project.icons.length > 0) {
    packages.push(...(project.icons as AvailablePackages[]));
  }
  if (
    project.stateManagement &&
    (project.stateManagement as string) !== "none"
  ) {
    packages.push(project.stateManagement as AvailablePackages);
  }
  if (project.serverActions) {
    packages.push(AvailablePackages.serverActions);
  }

  // Backend / Services
  if (project.databaseClient && (project.databaseClient as string) !== "none") {
    packages.push(project.databaseClient as AvailablePackages);
  }
  if (project.cloudSDK && (project.cloudSDK as string) !== "none") {
    packages.push(project.cloudSDK as AvailablePackages);
  }

  // AI Agent SDK
  if (project.aiAgentSDK && (project.aiAgentSDK as string) !== "none") {
    packages.push(project.aiAgentSDK as AvailablePackages);
  }

  // Channels
  if (project.channels && (project.channels as string) !== "none") {
    packages.push(project.channels as AvailablePackages);
  }

  // DX Tools
  if (project.eslint) packages.push(AvailablePackages.eslint);
  if (project.prettier) packages.push(AvailablePackages.prettier);
  if (
    project.testingFramework &&
    (project.testingFramework as string) !== "none"
  ) {
    packages.push(project.testingFramework as AvailablePackages);
  }

  return {
    appName: project.projectName as string,
    typescript: project.typescript as boolean,
    tailwind: project.tailwind as boolean,
    appRouter: project.appRouter as boolean,
    authentication: project.authentication as boolean,
    authProvider: project.authProvider as string | undefined,
    uiLibrary:
      project.uiLibrary && String(project.uiLibrary) !== "none"
        ? (project.uiLibrary as string)
        : undefined,
    icons: (project.icons || []) as string[],
    stateManagement:
      project.stateManagement && String(project.stateManagement) !== "none"
        ? (project.stateManagement as string)
        : undefined,
    serverActions: project.serverActions as boolean,
    databaseClient:
      project.databaseClient !== "none"
        ? (project.databaseClient as string)
        : undefined,
    cloudSDK:
      project.cloudSDK !== "none" ? (project.cloudSDK as string) : undefined,
    aiAgentSDK:
      project.aiAgentSDK !== "none"
        ? (project.aiAgentSDK as string)
        : undefined,
    channels:
      project.channels !== "none" ? (project.channels as string) : undefined,
    eslint: project.eslint as boolean,
    prettier: project.prettier as boolean,
    testing: project.testing as boolean,
    flags: {
      ...defaultOptions,
      noInstall: !project.installDeps,
      noGit: !project.initGit,
    },
    packages,
  };
};

// Helper to add section headers
function add_cli_header(title: string) {
  return {
    [`_${title.replace(/[^a-zA-Z0-9]/g, "")}`]: () => {
      console.log(chalk.bold.cyan(`\n${title}`));
      return Promise.resolve();
    },
  };
}

// Build project from CLI flags (CI mode)
function build_from_flags(
  appName: string | undefined,
  flags: CliFlags,
): CliResults {
  return {
    appName: appName || "my-frontend-app",
    typescript: true,
    tailwind: true,
    appRouter: true,
    authentication: false,
    icons: [],
    serverActions: false,
    eslint: true,
    prettier: true,
    testing: false,
    flags,
    packages: [
      AvailablePackages.typescript,
      AvailablePackages.tailwind,
      AvailablePackages.appRouter,
      AvailablePackages.eslint,
      AvailablePackages.prettier,
    ],
  };
}
