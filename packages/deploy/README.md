# @astro-shared/deploy

Shared deployment utilities for Astro projects with PHP API backend.

## Installation

```bash
pnpm add @astro-shared/deploy
```

Or via git:

```json
{
  "dependencies": {
    "@astro-shared/deploy": "git+https://github.com/your-org/astro-shared.git#packages/deploy"
  }
}
```

## Usage

```javascript
import { loadConfig, deployPwa, deployApi, showSummary, testConnection, verifyDeployment } from "@astro-shared/deploy";
import { fileURLToPath } from "url";
import path from "path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Load config from deploy.env
const config = loadConfig(path.join(__dirname, "deploy.env"));

// Deploy
await deployPwa(config, __dirname);
await deployApi(config, __dirname, false); // false = exclude vendor
showSummary(config, true, true);
```

## API

### `loadConfig(envPath)`

Loads deployment configuration from a `.env` file.

**Parameters:**

- `envPath` (string): Path to deploy.env file

**Returns:** Configuration object with `user`, `host`, `path`, `sshKey`, `url`

### `deployPwa(config, projectRoot)`

Deploys the frontend (PWA) to the server.

**Parameters:**

- `config` (object): Deployment configuration
- `projectRoot` (string): Project root directory

### `deployApi(config, projectRoot, includeVendor)`

Deploys the API backend to the server.

**Parameters:**

- `config` (object): Deployment configuration
- `projectRoot` (string): Project root directory
- `includeVendor` (boolean): Whether to include vendor directory (default: false)

### `showSummary(config, deployPwaFlag, deployApiFlag)`

Shows deployment summary.

### `testConnection(config)`

Tests SSH connection to the server.

### `verifyDeployment(config)`

Verifies deployment by checking site response.
