# Migration Guide

Guide for migrating projects to use shared code from astro-shared repository.

## Overview

This guide explains how to migrate an existing Astro project to use shared code from the `astro-shared` repository.

## Prerequisites

- Existing Astro project with PHP API backend
- Git repository initialized
- pnpm installed

## Migration Steps

### 1. Add Git Submodule (Recommended)

If `astro-shared` is in a remote repository:

```bash
cd your-project
git submodule add <astro-shared-repo-url> shared
```

### 2. Copy Shared PHP Files

Copy core API files to your project's `api/` directory:

```bash
cp shared/api/core/*.php api/
```

Or use the sync script from astro-shared:

```bash
cd ../astro-shared
./scripts/sync-api.sh ../your-project
```

### 3. Set Up Configuration Files

Copy config templates and customize:

```bash
cp shared/api/config/config.template.php api/config.php
cp shared/api/config/constants.template.php api/constants.php
cp shared/api/config/image-config.template.php api/image-config.php
```

Update these files with your project-specific values:

- `constants.php`: Set `PRODUCTION_DOMAIN`
- `config.php`: Add Telegram bot token and chat IDs
- `image-config.php`: Customize as needed

### 4. Install Shared npm Packages

Update `package.json`:

```json
{
  "dependencies": {
    "@astro-shared/deploy": "git+https://github.com/your-org/astro-shared.git#packages/deploy",
    "@astro-shared/frontend-utils": "git+https://github.com/your-org/astro-shared.git#packages/frontend-utils"
  }
}
```

Or if using local development:

```json
{
  "dependencies": {
    "@astro-shared/deploy": "file:../astro-shared/packages/deploy",
    "@astro-shared/frontend-utils": "file:../astro-shared/packages/frontend-utils"
  }
}
```

Then install:

```bash
pnpm install
```

### 5. Update Deployment Script

Replace your `scripts/deploy.js` with:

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

### 6. Update Frontend Constants

Update `src/lib/api-constants.ts`:

```typescript
export { API_CONSTANTS, type ContactFormData, type ApiResponse } from "@astro-shared/frontend-utils";

// Add project-specific overrides if needed
```

### 7. Test Migration

1. Test API endpoints:

```bash
pnpm run api:dev
# Visit http://localhost:8085/api/
```

2. Test form submission
3. Test deployment script (dry run if possible)
4. Verify all functionality works

## Updating Shared Code

### Updating PHP Files

Use the sync script:

```bash
cd astro-shared
./scripts/sync-api.sh ../project1 ../project2
```

Or manually copy files:

```bash
cp api/core/*.php ../project1/api/
cp api/core/*.php ../project2/api/
```

### Updating npm Packages

Update packages in `astro-shared`, then in projects:

```bash
cd your-project
pnpm update @astro-shared/deploy @astro-shared/frontend-utils
```

## Project-Specific Customizations

### PHP Configuration

Keep these files project-specific (don't sync):

- `api/config.php`
- `api/constants.php`
- `api/image-config.php`

### Frontend Overrides

You can override shared constants:

```typescript
import { API_CONSTANTS as sharedConstants } from "@astro-shared/frontend-utils";

export const API_CONSTANTS = {
  ...sharedConstants,
  URLS: {
    ...sharedConstants.URLS,
    PRODUCTION: "https://your-domain.com",
  },
};
```

## Troubleshooting

### PHP Files Not Found

Ensure core files are copied to `api/` directory and paths are correct.

### npm Package Not Found

Check that packages are installed:

```bash
pnpm install
```

### Deployment Fails

Verify `deploy.env` file exists and has correct values.

## Best Practices

1. **Keep config files separate**: Never sync project-specific config files
2. **Test after updates**: Always test after updating shared code
3. **Version control**: Use git submodules for PHP, npm packages for JS/TS
4. **Document customizations**: Document any project-specific overrides
