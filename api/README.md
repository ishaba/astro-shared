# Shared PHP API

Shared PHP API code for image processing and form submission.

## Core Files

- `core/images.php` - Image processing endpoint with WebP conversion
- `core/submit-form.php` - Form submission handler with Telegram integration
- `core/index.php` - API dashboard/info endpoint
- `core/helpers.php` - Shared helper functions

## Setup in Project

1. Copy core files to your project's `api/` directory:

```bash
cp api/core/*.php your-project/api/
```

2. Copy config templates:

```bash
cp api/config/*.template.php your-project/api/
```

3. Rename and customize config files:

```bash
cd your-project/api
mv config.template.php config.php
mv constants.template.php constants.php
mv image-config.template.php image-config.php
```

4. Update config files with your project-specific values:

   - `constants.php`: Update `PRODUCTION_DOMAIN`
   - `config.php`: Add Telegram bot token and chat IDs
   - `image-config.php`: Customize image processing settings

5. Install PHP dependencies:

```bash
cd api
composer install
```

## Configuration

Each project needs its own configuration files:

- `config.php` - Telegram bot and CORS settings
- `constants.php` - URLs and endpoints
- `image-config.php` - Image processing settings

These files are project-specific and should NOT be synced from shared code.

## Dependencies

- PHP 8.1+
- Intervention Image library (via Composer)
- GD or Imagick extension
