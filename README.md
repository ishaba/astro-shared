# Astro Shared

Shared code repository for Astro.js projects with PHP API backend.

This repository contains reusable code that can be shared across multiple Astro projects:

- **PHP API Backend**: Image processing and form submission APIs
- **Deployment Scripts**: Shared deployment utilities
- **Frontend Utilities**: TypeScript types and constants

## Structure

```
astro-shared/
├── api/                    # Shared PHP API code
│   ├── core/              # Core API files (shared)
│   └── config/            # Configuration templates
├── packages/
│   ├── deploy/            # npm package for deployment
│   └── frontend-utils/    # npm package for frontend
└── scripts/
    └── sync-api.sh        # Script to sync PHP to projects
```

## Usage in Projects

### PHP API (via Git Submodule or Copy)

1. Add this repository as a git submodule:

```bash
git submodule add <repo-url> shared
```

2. Copy or symlink core files to your project's `api/` directory:

```bash
cp shared/api/core/*.php api/
```

3. Copy config templates and customize:

```bash
cp shared/api/config/*.template.php api/
# Rename and customize for your project
```

### npm Packages

Install shared packages in your project:

```bash
pnpm add @astro-shared/deploy @astro-shared/frontend-utils
```

Or via git:

```json
{
  "dependencies": {
    "@astro-shared/deploy": "git+https://github.com/your-org/astro-shared.git#packages/deploy",
    "@astro-shared/frontend-utils": "git+https://github.com/your-org/astro-shared.git#packages/frontend-utils"
  }
}
```

## Packages

### @astro-shared/deploy

Deployment utilities for Astro projects. See [packages/deploy/README.md](packages/deploy/README.md).

### @astro-shared/frontend-utils

Frontend utilities and TypeScript types. See [packages/frontend-utils/README.md](packages/frontend-utils/README.md).

## Syncing PHP Files

Use the sync script to update PHP files in projects:

```bash
./scripts/sync-api.sh [project1] [project2] ...
```

If no projects specified, syncs to all projects in parent directory.

## Contributing

When updating shared code:

1. Make changes in this repository
2. Test changes
3. Commit and push
4. Update projects using sync script or git submodule update

## License

MIT
