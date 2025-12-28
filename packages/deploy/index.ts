import { readFileSync, writeFileSync } from "fs";
import ora from "ora";
import path from "path";
import { spawn, type ChildProcess } from "child_process";

const colors = {
  blue: "\x1b[34m",
  green: "\x1b[32m",
  yellow: "\x1b[33m",
  red: "\x1b[31m",
  cyan: "\x1b[36m",
  reset: "\x1b[0m",
} as const;

export interface DeploymentConfig {
  user: string;
  host: string;
  path: string;
  sshKey: string;
  url: string;
}

interface ExecOptions {
  silent?: boolean;
  timeout?: number;
  cwd?: string;
}

interface ExecResult {
  stdout: string;
  stderr: string;
  code: number;
}

type FailType = "fail" | "warn";

const DEFAULT_TIMEOUT = 300000;

function parseEnvFile(envFile: string): Record<string, string> {
  const config: Record<string, string> = {};

  envFile.split("\n").forEach((line) => {
    const trimmedLine = line.trim();
    if (!trimmedLine || trimmedLine.startsWith("#")) {
      return;
    }

    const [key, ...valueParts] = trimmedLine.split("=");
    if (key && valueParts.length > 0) {
      const value = valueParts.join("=").trim();
      config[key.trim()] = value.replace(/^['"]|['"]$/g, "");
    }
  });

  return config;
}

function validateConfig(config: Record<string, string>, envPath: string): void {
  const required = ["PROD_USER", "PROD_HOST", "PROD_PATH", "PROD_SSH_KEY"];
  const missing = required.filter((key) => !config[key]);

  if (missing.length > 0) {
    console.error(`${colors.red}❌ Missing required config: ${missing.join(", ")}${colors.reset}`);
    console.error(`${colors.yellow}Please check ${envPath}${colors.reset}`);
    throw new Error(`Missing required config: ${missing.join(", ")}`);
  }
}

function handleConfigError(error: unknown, envPath: string): never {
  const errorMessage = error instanceof Error ? error.message : "Unknown error";
  console.error(`${colors.red}❌ Cannot read deploy.env: ${errorMessage}${colors.reset}`);
  console.error(`${colors.yellow}Create ${envPath} with required config:${colors.reset}`);
  console.error(`
PROD_USER=your_username
PROD_HOST=your_host
PROD_PATH=/path/to/deployment
PROD_SSH_KEY=~/.ssh/your_key
PROD_WEBSITE_URL=your_domain.com
    `);
  throw error;
}

export function loadConfig(envPath: string): DeploymentConfig {
  try {
    const envFile = readFileSync(envPath, "utf8");
    const config = parseEnvFile(envFile);
    validateConfig(config, envPath);

    return {
      user: config.PROD_USER,
      host: config.PROD_HOST,
      path: config.PROD_PATH,
      sshKey: config.PROD_SSH_KEY.replace(/^~/, process.env.HOME || ""),
      url: config.PROD_WEBSITE_URL || config.PROD_HOST,
    };
  } catch (error) {
    handleConfigError(error, envPath);
  }
}

function quoteArg(arg: string): string {
  if (arg.includes(" ") || arg.includes('"') || arg.includes("'")) {
    return `"${arg.replace(/"/g, '\\"')}"`;
  }
  return arg;
}

function setupProcessHandlers(
  childProcess: ChildProcess,
  options: ExecOptions,
  timeout: number
): {
  stdout: string;
  stderr: string;
  timeoutId: NodeJS.Timeout;
} {
  let stdout = "";
  let stderr = "";
  const timeoutId = setTimeout(() => {
    childProcess.kill("SIGTERM");
  }, timeout);

  const handleStdout = (data: Buffer) => {
    stdout += data.toString();
  };

  const handleStderr = (data: Buffer) => {
    stderr += data.toString();
  };

  childProcess.stdout?.on("data", handleStdout);
  childProcess.stderr?.on("data", handleStderr);

  return { stdout, stderr, timeoutId };
}

function exec(command: string, args: string[] = [], options: ExecOptions = {}): Promise<ExecResult> {
  return new Promise((resolve, reject) => {
    const timeout = options.timeout || DEFAULT_TIMEOUT;
    const quotedArgs = args.map(quoteArg);
    const fullCommand = args.length > 0 ? `${command} ${quotedArgs.join(" ")}` : command;

    const childProcess = spawn(fullCommand, [], {
      stdio: options.silent ? "pipe" : "inherit",
      shell: true,
      ...options,
    });

    const { stdout, stderr, timeoutId } = setupProcessHandlers(childProcess, options, timeout);

    childProcess.on("close", (code) => {
      clearTimeout(timeoutId);
      if (code === 0) {
        resolve({ stdout, stderr, code: code || 0 });
        return;
      }
      reject(new Error(`Command failed (${code}): ${stderr || stdout}`));
    });

    childProcess.on("error", (error) => {
      clearTimeout(timeoutId);
      reject(error);
    });
  });
}

function extractRsyncStats(stdout: string): void {
  const lines = stdout.split("\n");
  const sentLine = lines.find((line) => line.includes("sent") && line.includes("bytes"));

  if (sentLine) {
    console.log(`${colors.cyan}${sentLine}${colors.reset}`);
  }

  const transferredFiles = lines
    .filter((line) => line.match(/^[<>ch.*][fdLDST][cstpoguax+]{9}/))
    .map((line) => {
      const parts = line.split(" ");
      return parts[parts.length - 1].replace(/^\.\//, "");
    })
    .filter((filename) => filename && filename !== "." && filename !== "./");

  if (transferredFiles.length === 0) {
    return;
  }

  console.log(`${colors.cyan}📁 ${transferredFiles.length} files transferred:${colors.reset}`);
  transferredFiles.forEach((file) => {
    console.log(`${colors.green}  ✓ ${file}${colors.reset}`);
  });
}

async function handleDeploymentProgress(command: string, args: string[], text: string, successText: string): Promise<void> {
  console.log(`${colors.blue}${text}${colors.reset}`);
  const result = await exec(command, args, { silent: false });

  if (command === "rsync" && result.stdout) {
    extractRsyncStats(result.stdout);
  }

  console.log(`${colors.green}✔ ${successText}${colors.reset}`);
}

async function handleDeploymentSilent(command: string, args: string[], spinner: ora.Ora, successText: string): Promise<void> {
  await exec(command, args, { silent: true });
  spinner.succeed(successText);
}

function handleDeploymentError(error: unknown, showProgress: boolean, spinner: ora.Ora, successText: string, failType: FailType): void {
  const failureText = successText.replace("deployed", "failed");

  if (showProgress) {
    console.log(`${colors.red}✖ ${failureText}${colors.reset}`);
    return;
  }

  spinner[failType](failureText);
}

export async function deployWithSpinner(text: string, command: string, args: string[], successText: string, failType: FailType = "fail", showProgress = false): Promise<void> {
  const spinner = ora(text).start();

  try {
    if (showProgress) {
      spinner.stop();
      await handleDeploymentProgress(command, args, text, successText);
      return;
    }

    await handleDeploymentSilent(command, args, spinner, successText);
  } catch (error) {
    handleDeploymentError(error, showProgress, spinner, successText, failType);
    if (failType === "fail") {
      throw error;
    }
  }
}

export async function testConnection(config: DeploymentConfig): Promise<void> {
  const spinner = ora("Testing SSH connection...").start();

  try {
    await exec("ssh", ["-i", config.sshKey, "-o", "ConnectTimeout=10", "-o", "StrictHostKeyChecking=no", `${config.user}@${config.host}`, "echo 'Connection OK'"], { silent: true, timeout: 15000 });
    spinner.succeed("SSH connection verified");
    return;
  } catch {
    spinner.warn("SSH connection test failed - will retry during deployment");
    console.log(`${colors.yellow}Note: Server may be temporarily busy. Continuing with deployment...${colors.reset}`);
  }
}

export async function verifyDeployment(config: DeploymentConfig): Promise<void> {
  const spinner = ora("Verifying deployment...").start();

  try {
    const response = await fetch(`https://${config.url}`, {
      method: "HEAD",
    });

    spinner.succeed(response.ok ? `Site responding (HTTP ${response.status})` : `Site returned HTTP ${response.status}`);
    return;
  } catch {
    spinner.warn("Unable to verify (timeout) - normal behavior");
  }
}

function updateServiceWorker(projectRoot: string): void {
  const swPath = path.join(projectRoot, "dist", "sw.js");

  try {
    const swContent = readFileSync(swPath, "utf8");
    const buildTimestamp = Date.now();
    const updatedContent = swContent.replace(/const CACHE_VERSION = `v\${Date.now()}`;/, `const CACHE_VERSION = "v${buildTimestamp}";`);
    writeFileSync(swPath, updatedContent, "utf8");
    console.log(`${colors.cyan}✓ Service worker cache version updated: v${buildTimestamp}${colors.reset}`);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.log(`${colors.yellow}⚠ Could not update service worker version: ${errorMessage}${colors.reset}`);
  }
}

export async function deployPwa(config: DeploymentConfig, projectRoot: string): Promise<void> {
  const spinner = ora("Building project...").start();

  try {
    await exec("pnpm", ["run", "build"], {
      silent: true,
      cwd: projectRoot,
    });
    spinner.succeed("Project built");
  } catch (error) {
    spinner.fail("Build failed");
    throw error;
  }

  updateServiceWorker(projectRoot);

  await deployWithSpinner(
    "Deploying all files...",
    "rsync",
    [
      "-avz",
      "--timeout=120",
      "-e",
      `ssh -i "${config.sshKey}" -o ConnectTimeout=30 -o StrictHostKeyChecking=no`,
      "--exclude=.DS_Store",
      "--exclude=*.log",
      path.join(projectRoot, "dist/"),
      `${config.user}@${config.host}:${config.path}/`,
    ],
    "All files deployed",
    "fail",
    true
  );

  await deployWithSpinner("Setting permissions...", "ssh", ["-i", config.sshKey, `${config.user}@${config.host}`, `chmod -R 755 ${config.path} && find ${config.path} -type f -exec chmod 644 {} \\;`], "Permissions set");

  await verifyDeployment(config);
}

function buildRsyncArgs(config: DeploymentConfig, projectRoot: string, includeVendor: boolean): string[] {
  return [
    "-avz",
    "--timeout=120",
    "-e",
    `ssh -i "${config.sshKey}" -o ConnectTimeout=30 -o StrictHostKeyChecking=no`,
    "--exclude=*.log",
    "--exclude=node_modules/",
    "--exclude=.git/",
    "--exclude=tests/",
    "--exclude=reports/",
    "--exclude=cache/",
    "--exclude=.DS_Store",
    ...(includeVendor ? [] : ["--exclude=vendor/"]),
    path.join(projectRoot, "api/"),
    `${config.user}@${config.host}:${config.path}/api/`,
  ];
}

export async function deployApi(config: DeploymentConfig, projectRoot: string, includeVendor = false): Promise<void> {
  const rsyncArgs = buildRsyncArgs(config, projectRoot, includeVendor);

  await deployWithSpinner("Deploying API files...", "rsync", rsyncArgs, "API files deployed", "fail", true);

  await deployWithSpinner(
    "Setting API permissions...",
    "ssh",
    [
      "-i",
      config.sshKey,
      `${config.user}@${config.host}`,
      `chmod -R 755 ${config.path}/api 2>/dev/null || true; find ${config.path}/api -name '*.php' -exec chmod 644 {} + 2>/dev/null || true; find ${config.path}/api -name '*.json' -exec chmod 644 {} + 2>/dev/null || true; [ -d ${config.path}/api/cache ] && chmod -R 775 ${config.path}/api/cache || true; [ -d ${config.path}/api/logs ] && chmod -R 775 ${config.path}/api/logs || true`,
    ],
    "API permissions set"
  );
}

export function showSummary(config: DeploymentConfig, deployPwaFlag: boolean, deployApiFlag: boolean): void {
  const finalSpinner = ora("Finalizing deployment...").start();

  setTimeout(() => {
    finalSpinner.stopAndPersist({
      symbol: "🎉",
      text: `${colors.green}Deployment completed successfully!${colors.reset}`,
    });

    console.log(`${colors.blue}Components deployed:${colors.reset}`);
    if (deployPwaFlag) {
      console.log("  ✅ PWA (Progressive Web App)");
    }
    if (deployApiFlag) {
      console.log("  ✅ API (Backend services)");
    }

    console.log(`\n${colors.blue}Available at:${colors.reset}`);
    console.log(`  🌐 Site: https://${config.url}`);
    if (deployApiFlag) {
      console.log(`  🔗 API: https://${config.url}/api/`);
    }
  }, 1000);
}
