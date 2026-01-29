export interface CliFlags {
  noGit: boolean;
  noInstall: boolean;
  default: boolean;
  CI: boolean;
}

export interface CliResults {
  appName: string;
  // Project Setup
  typescript: boolean;
  tailwind: boolean;
  appRouter: boolean;
  // Features
  authentication: boolean;
  authProvider?: string;
  uiLibrary?: string;
  icons: string[];
  stateManagement?: string;
  serverActions: boolean;
  // Backend / Services
  databaseClient?: string;
  cloudSDK?: string;
  // AI Agent SDK
  aiAgentSDK?: string;
  // Channels
  channels?: string;
  // DX Tools
  eslint: boolean;
  prettier: boolean;
  testing: boolean;
  // Flags
  flags: CliFlags;
  packages: AvailablePackages[];
}

export enum AvailablePackages {
  // Project Setup
  typescript = "typescript",
  tailwind = "tailwind",
  appRouter = "app-router",

  // Authentication Providers
  clerk = "clerk",
  auth0 = "auth0",
  nextAuth = "next-auth",
  supabaseAuth = "supabase-auth",
  firebaseAuth = "firebase-auth",

  // UI Libraries
  shadcn = "shadcn",
  mui = "mui",
  chakra = "chakra",
  mantine = "mantine",
  radix = "radix",

  // Icons
  lucide = "lucide",
  reactIcons = "react-icons",
  heroicons = "heroicons",
  tabler = "tabler",

  // State Management
  zustand = "zustand",
  redux = "redux",
  jotai = "jotai",
  valtio = "valtio",
  recoil = "recoil",

  // Server Actions
  serverActions = "server-actions",

  // Database Clients
  prisma = "prisma",
  drizzle = "drizzle",
  supabase = "supabase",
  firebase = "firebase",
  mongodb = "mongodb",

  // Cloud SDKs
  aws = "aws",
  vercel = "vercel",
  cloudflare = "cloudflare",
  gcp = "gcp",

  // AI Agent SDKs
  openai = "openai",
  vercelAI = "vercel-ai",
  anthropic = "anthropic",
  gemini = "gemini",

  // Channels
  socketio = "socketio",
  sse = "sse",
  pusher = "pusher",

  // DX Tools
  eslint = "eslint",
  prettier = "prettier",
  vitest = "vitest",
  jest = "jest",
  playwright = "playwright",
}

export interface InstallerOptions {
  projectDir: string;
  packages: AvailablePackages[];
  appName: string;
  results: CliResults;
  noInstall: boolean;
}

export type Installer = (opts: InstallerOptions) => Promise<void>;

export interface PkgInstallerMap {
  [key: string]: {
    inUse: boolean;
    installer: Installer;
  };
}
