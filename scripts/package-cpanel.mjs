import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";

const root = process.cwd();
const standaloneDir = path.join(root, ".next", "standalone");
const buildDir = path.join(root, ".next");
const staticDir = path.join(buildDir, "static");
const serverDir = path.join(buildDir, "server");
const publicDir = path.join(root, "public");
const nodeModulesDir = path.join(root, "node_modules");
const outputDir = path.join(root, "dist-cpanel");
const runtimeDir = path.join(outputDir, "runtime");
const rootServerFile = path.join(root, "server.js");
const runtimeNodeModulesDir = path.join(runtimeDir, "node_modules");

function ensureBuildArtifacts() {
  if (existsSync(standaloneDir)) {
    return "standalone";
  }

  if (!existsSync(serverDir) || !existsSync(staticDir)) {
    throw new Error(
      "Production build output was not found. Run `npm run build` first.",
    );
  }

  if (!existsSync(nodeModulesDir)) {
    throw new Error(
      "node_modules was not found. Install dependencies locally before packaging.",
    );
  }

  if (!existsSync(rootServerFile)) {
    throw new Error("server.js was not found in the project root.");
  }

  return "node-runtime";
}

function resetOutput() {
  rmSync(outputDir, { recursive: true, force: true });
  mkdirSync(outputDir, { recursive: true });
  mkdirSync(runtimeDir, { recursive: true });
}

function writeRootFiles(mode) {
  writeFileSync(
    path.join(outputDir, "app.js"),
    `"use strict";\nrequire("./runtime/server.js");\n`,
    "utf8",
  );

  writeFileSync(
    path.join(outputDir, "package.json"),
    JSON.stringify(
      {
        name: "siri-cpanel-runtime",
        private: true,
        main: "app.js",
      },
      null,
      2,
    ) + "\n",
    "utf8",
  );

  const lines = [
    "SYRI cPanel deploy package",
    "",
    "Upload the contents of this folder to your Node.js app root on cPanel.",
    "Use app.js as the startup file if cPanel expects the default Passenger entry.",
    "Set environment variables in cPanel before restarting the app.",
    "No npm build step is required on the server for this package.",
    'The application root intentionally does not contain a physical node_modules folder.',
  ];

  if (mode === "standalone") {
    lines.push(
      "Runtime dependencies live under runtime/node_modules via Next standalone output.",
    );
  } else {
    lines.push(
      "This package uses the compiled .next output plus runtime/node_modules because standalone output was not emitted on the local machine.",
    );
      lines.push(
      "Do not run npm install on the server unless your host specifically requires it.",
    );
  }

  writeFileSync(path.join(outputDir, "DEPLOY-README.txt"), lines.join("\n"), "utf8");
}

function copyPublicAssets() {
  if (existsSync(publicDir)) {
    cpSync(publicDir, path.join(runtimeDir, "public"), { recursive: true });
  }
}

function getPackageDir(packageName) {
  return path.join(nodeModulesDir, ...packageName.split("/"));
}

function getRuntimePackageDir(packageName) {
  return path.join(runtimeNodeModulesDir, ...packageName.split("/"));
}

function readPackageJson(packageDir) {
  return JSON.parse(readFileSync(path.join(packageDir, "package.json"), "utf8"));
}

function copyPackageTree(packageName, seen = new Set()) {
  if (seen.has(packageName)) {
    return;
  }

  seen.add(packageName);

  const sourceDir = getPackageDir(packageName);

  if (!existsSync(sourceDir)) {
    throw new Error(`Required package "${packageName}" was not found in local node_modules.`);
  }

  const destinationDir = getRuntimePackageDir(packageName);
  mkdirSync(path.dirname(destinationDir), { recursive: true });
  cpSync(sourceDir, destinationDir, { recursive: true });

  const pkg = readPackageJson(sourceDir);

  const dependencies = Object.keys(pkg.dependencies || {});
  const optionalDependencies = Object.keys(pkg.optionalDependencies || {});

  for (const dependency of [...dependencies, ...optionalDependencies]) {
    copyPackageTree(dependency, seen);
  }

  for (const dependency of Object.keys(pkg.peerDependencies || {})) {
    const isOptional = pkg.peerDependenciesMeta?.[dependency]?.optional;
    if (!isOptional && existsSync(getPackageDir(dependency))) {
      copyPackageTree(dependency, seen);
    }
  }
}

function packageStandaloneRuntime() {
  cpSync(standaloneDir, runtimeDir, { recursive: true });
  mkdirSync(runtimeNodeModulesDir, { recursive: true });

  copyPackageTree("mysql2");

  if (existsSync(staticDir)) {
    mkdirSync(path.join(runtimeDir, ".next"), { recursive: true });
    cpSync(staticDir, path.join(runtimeDir, ".next", "static"), { recursive: true });
  }

  copyPublicAssets();
}

function packageNodeRuntime() {
  cpSync(rootServerFile, path.join(runtimeDir, "server.js"));
  cpSync(buildDir, path.join(runtimeDir, ".next"), { recursive: true });
  cpSync(nodeModulesDir, path.join(runtimeDir, "node_modules"), { recursive: true });
  cpSync(path.join(root, "package.json"), path.join(runtimeDir, "package.json"));
  copyPublicAssets();
}

const mode = ensureBuildArtifacts();
resetOutput();

if (mode === "standalone") {
  packageStandaloneRuntime();
} else {
  packageNodeRuntime();
}

writeRootFiles(mode);

console.log(`cPanel package created at ${outputDir} using ${mode} mode`);
