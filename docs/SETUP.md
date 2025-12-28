# Setup Guide

Quick setup guide for using astro-shared in a new project.

## Quick Start

### 1. Add Git Submodule

```bash
cd your-project
git submodule add <astro-shared-repo-url> shared
```

### 2. Copy PHP Files

```bash
# Copy core API files
cp shared/api/core/*.php api/

# Copy config templates
cp shared/api/config/*.template.php api/

# Rename and customize
cd api
mv config.template.php config.php
mv constants.template.php constants.php
mv image-config.template.php image-config.php
```

### 3. Install PHP Dependencies

```bash
cd api
composer install
```

### 4. Install npm Packages

Add to `package.json`:

```json
{
  "dependencies": {
    "@astro-shared/deploy": "git+https://github.com/your-org/astro-shared.git#packages/deploy",
    "@astro-shared/frontend-utils": "git+https://github.com/your-org/astro-shared.git#packages/frontend-utils"
  }
}
```

Then:

```bash
pnpm install
```

### 5. Configure Project

1. Update `api/constants.php`:

   - Set `PRODUCTION_DOMAIN`

2. Update `api/config.php`:

   - Add Telegram bot token
   - Add chat IDs
   - Update `ALLOWED_ORIGINS`

3. Update `src/lib/api-constants.ts`:

   - Import from `@astro-shared/frontend-utils`
   - Override `PRODUCTION` URL if needed

4. Create `scripts/deploy.env`:
   - Copy from `scripts/deploy.env.example`
   - Fill in deployment credentials

### 6. Update Deployment Script

Create `scripts/deploy.js`:

```javascript
#!/usr/bin/env node

import { fileURLToPath } from "url";
import path from "path";
import { loadConfig, deployPwa, deployApi, showSummary } from "@astro-shared/deploy";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.dirname(__dirname);
const envPath = path.join(__dirname, "deploy.env");

const main = async () => {
  const args = process.argv.slice(2);
  const deployPwaFlag = !args.includes("--api-only");
  const deployApiFlag = !args.includes("--pwa-only");
  const includeVendor = args.includes("--include-vendor");

  try {
    const config = loadConfig(envPath);
    console.log(`🚀 Deploying to: ${config.user}@${config.host}\n`);

    if (deployPwaFlag) await deployPwa(config, projectRoot);
    if (deployApiFlag) await deployApi(config, projectRoot, includeVendor);
    showSummary(config, deployPwaFlag, deployApiFlag);
  } catch (error) {
    console.error(`❌ Deployment failed: ${error.message}`);
    process.exit(1);
  }
};

main().catch((error) => {
  console.error(`Fatal error: ${error.message}`);
  process.exit(1);
});
```

## Updating Shared Code

### Update PHP Files

```bash
cd astro-shared
./scripts/sync-api.sh ../your-project
```

### Update npm Packages

```bash
cd your-project
pnpm update @astro-shared/deploy @astro-shared/frontend-utils
```

## Project Structure After Setup

```
your-project/
├── api/
│   ├── images.php          # From shared (core)
│   ├── submit-form.php     # From shared (core)
│   ├── index.php           # From shared (core)
│   ├── helpers.php         # From shared (core)
│   ├── config.php          # Project-specific
│   ├── constants.php        # Project-specific
│   ├── image-config.php     # Project-specific
│   └── vendor/             # Composer dependencies
├── scripts/
│   ├── deploy.js           # Uses @astro-shared/deploy
│   └── deploy.env          # Project-specific
└── src/
    └── lib/
        └── api-constants.ts # Imports from @astro-shared/frontend-utils
```
