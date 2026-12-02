import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

// Deployment invariants for the GitHub Pages site: the values below are the
// rules the invitation depends on, so a change to any of them must fail here.
// Vitest starts in the project root, so relative paths resolve against cwd.
const root = process.cwd();
const read = (relative: string) => readFileSync(path.join(root, relative), "utf8");

const workflow = read(".github/workflows/deploy.yml");
const viteConfig = read("vite.config.ts");

describe("GitHub Pages deployment", () => {
  it("serves the built site from the /damex40/ sub-path", () => {
    expect(viteConfig).toContain('const GITHUB_PAGES_BASE = "/damex40/";');
  });

  it("deploys on every push to main", () => {
    expect(workflow).toContain("branches: [main]");
    expect(workflow).toContain("actions/deploy-pages@");
  });

  it("uploads the built static site folder", () => {
    expect(workflow).toMatch(/path:\s*\.\/dist\/client\s*$/m);
    expect(workflow).not.toMatch(/path:\s*\.?\/dist\s*$/m);
  });

  it("builds with the Pages flag so the sub-path base applies", () => {
    expect(workflow).toMatch(/GITHUB_PAGES:\s*"true"/);
  });

  it("runs only the standard Pages steps, with no post-build shell scripts", () => {
    expect(workflow).toContain("actions/checkout@");
    expect(workflow).toContain("oven-sh/setup-bun@");
    expect(workflow).toContain("bun install");
    expect(workflow).toContain("bun run build");
    expect(workflow).toContain("actions/configure-pages@v5");
    expect(workflow).toContain("actions/upload-pages-artifact@v3");
    expect(workflow).toContain("actions/deploy-pages@v4");
    expect(workflow).not.toContain("curl");
    expect(workflow).not.toContain("sed -i");
    expect(workflow).not.toContain("cp -a");
  });
});
