#!/usr/bin/env bun

import { run_cli } from "./index.js";

// Run the CLI
run_cli()
  .then((results) => {
    console.log("\n✅ CLI completed successfully!");
    console.log("\n📋 Selected options:");
    console.log(JSON.stringify(results, null, 2));
  })
  .catch((error) => {
    console.error("\n❌ CLI error:", error);
    process.exit(1);
  });
