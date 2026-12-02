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
    expect(workflow).toMatch(/path:\s*dist\s*$/m);
    expect(workflow).not.toMatch(/path:\s*dist\/client/);
  });

  it("normalises dist/client into dist so the site root has index.html", () => {
    expect(workflow).toContain("if [ -d dist/client ]; then");
    expect(workflow).toContain("cp -a dist/client/. dist/");
    expect(workflow).toContain("test -f dist/index.html");
  });

  it("bundles the artwork from and into the normalised dist folder", () => {
    expect(workflow).toContain("grep -rho '/__l5e/[^\"]*' dist --include='*.html'");
    expect(workflow).toContain('dest="dist$path"');
    expect(workflow).toContain("touch dist/.nojekyll");
  });

  it("builds with the Pages flag so the sub-path base applies", () => {
    expect(workflow).toMatch(/GITHUB_PAGES:\s*"true"/);
  });
});
