# Sunegale Migration Guide

This document outlines the migration plan for the sunegale project to use shared code from the `astro-shared` repository.

## Overview

The sunegale project will be migrated to use shared PHP API code, deployment scripts, and frontend utilities while preserving project-specific customizations, particularly Russian language support.

## Key Differences Identified

### 1. Language Support

- **Sunegale**: Uses Russian language in API messages and labels
- **SoulAtlas**: Uses English language
- **Action**: Preserve Russian language strings in sunegale's config files

### 2. Telegram Message Formatting

- **Sunegale**: Russian labels in `formatMessage()` function:
  - "Новое сообщение с сайта" (New message from website)
  - "👤 Имя:" (Name)
  - "📞 Телефон" (Phone)
  - "🎯 Тема:" (Topic)
  - "💬 Сообщение:" (Message)
  - "Страница:" (Page)
  - "🏷️ UTM метки:" (UTM Tags)
  - "Время:" (Time)
- **Action**: Create project-specific override or configuration for language

### 3. Program/Topic Labels

- **Sunegale**: Has specific Russian program labels:
  - 'dark-retreat' => '🌑 Тёмный ретрит'
  - 'dieta' => '🍃 Голодание'
  - 'sd' => '🌿 Природный детокс'
  - 'kambo' => '🐸 Камбо церемония'
  - 'investments' => '💰 Инвестиции'
  - 'cooperation' => '🤝 Сотрудничество'
  - 'hosting' => '🏠 Проведение ретрита'
  - 'other' => '❓ Другое'
- **Action**: Preserve these labels in project-specific config

### 4. Validation Error Messages

- **Sunegale**: Russian error messages:
  - "Укажите ваше имя" (Please provide your name)
  - "Напишите сообщение" (Please write a message)
  - "Выберите способ связи" (Please select a contact method)
  - etc.
- **Action**: Create language-aware validation or preserve in config

### 5. Configuration Values

- **Sunegale**: Has actual production values:
  - `PRODUCTION_DOMAIN`: 'house-suneagle.ru'
  - `TELEGRAM_BOT_TOKEN`: Actual token (must be preserved)
  - `CHAT_IDS`: Actual chat IDs (must be preserved)
- **Action**: Keep these values in project-specific config files

### 6. Form Field Labels

- **Sunegale**: Russian labels in `FORM_FIELDS`:
  - 'Имя' (Name)
  - 'Телефон' (Phone)
  - 'Сообщение' (Message)
  - 'Тема' (Topic)
- **Action**: Preserve in project-specific config

## Migration Strategy

### Option 1: Language Configuration (Recommended)

Create a language configuration system that allows projects to specify their language:

1. Add language constants to `constants.php`:

```php
define('API_LANGUAGE', 'ru'); // or 'en'
```

2. Create language files or use configuration arrays for messages
3. Update shared `submit-form.php` to use language configuration

### Option 2: Project-Specific Override

Keep shared code generic (English) and allow projects to override message formatting:

1. Create `api/messages.php` in sunegale with Russian messages
2. Override `formatMessage()` function in project-specific file
3. Include project-specific file after shared core

### Option 3: Preserve Custom Implementation

Keep sunegale's current `submit-form.php` implementation and only share:

- `images.php` (image processing)
- `index.php` (API dashboard)
- Deployment scripts
- Frontend utilities

## Recommended Approach: Hybrid

Use **Option 1** for long-term maintainability:

1. **Migrate shared code that's language-agnostic:**

   - `images.php` - No language strings
   - `index.php` - Can be made generic
   - Deployment scripts - No language strings
   - Frontend utilities - TypeScript, no language strings

2. **Create language-aware submit-form.php:**

   - Add language configuration support
   - Use language arrays for messages
   - Allow project-specific language files

3. **Preserve project-specific configs:**
   - Keep `config.php`, `constants.php`, `image-config.php` project-specific
   - Never sync these files

## Migration Checklist

### Phase 1: Preparation

- [ ] Backup current sunegale API files
- [ ] Document all Russian language strings used
- [ ] Document all program/topic labels
- [ ] Document validation error messages
- [ ] Create test plan for Russian language support

### Phase 2: Language Support Implementation

- [ ] Add language configuration to shared code
- [ ] Create Russian language file/array
- [ ] Update shared `submit-form.php` to support languages
- [ ] Test language switching

### Phase 3: Core Migration

- [ ] Copy shared `images.php` to sunegale
- [ ] Copy shared `index.php` to sunegale
- [ ] Copy shared `helpers.php` to sunegale
- [ ] Update `submit-form.php` to use language configuration
- [ ] Preserve all project-specific config files

### Phase 4: npm Packages Migration

- [ ] Install `@astro-shared/deploy` package
- [ ] Install `@astro-shared/frontend-utils` package
- [ ] Update `scripts/deploy.js` to use shared package
- [ ] Update `src/lib/api-constants.ts` to use shared package

### Phase 5: Testing

- [ ] Test image processing API
- [ ] Test form submission with Russian messages
- [ ] Test Telegram message formatting (Russian)
- [ ] Test validation error messages (Russian)
- [ ] Test deployment script
- [ ] Test all program/topic labels

### Phase 6: Documentation

- [ ] Update sunegale documentation
- [ ] Document language configuration
- [ ] Document any customizations

## Files to Preserve (Never Sync)

These files must remain project-specific:

- `api/config.php` - Contains actual Telegram credentials
- `api/constants.php` - Contains production domain
- `api/image-config.php` - May have project-specific settings

## Files to Migrate

These files can use shared code:

- `api/images.php` - Use shared version (no language strings)
- `api/index.php` - Use shared version (make generic)
- `api/helpers.php` - Use shared version
- `scripts/deploy.js` - Use shared package
- `src/lib/api-constants.ts` - Use shared package

## Files Requiring Customization

- `api/submit-form.php` - Needs language support or override

## Implementation Notes

### Language Configuration Example

```php
// In constants.php (project-specific)
define('API_LANGUAGE', 'ru');

// In shared submit-form.php
$messages = [
    'ru' => [
        'new_message' => 'Новое сообщение с сайта',
        'name' => '👤 Имя:',
        'phone' => '📞 Телефон',
        // ... etc
    ],
    'en' => [
        'new_message' => 'New message from website',
        'name' => '👤 Name:',
        'phone' => '📞 Phone',
        // ... etc
    ]
];

$lang = defined('API_LANGUAGE') ? API_LANGUAGE : 'en';
$msg = $messages[$lang];
```

### Program Labels Configuration

```php
// In config.php (project-specific)
define('PROGRAM_LABELS', [
    'dark-retreat' => '🌑 Тёмный ретрит',
    'dieta' => '🍃 Голодание',
    // ... etc
]);
```

## Testing After Migration

1. **API Endpoints:**

   - Test `/api/images.php` with various parameters
   - Test `/api/submit-form.php` with form data
   - Test `/api/index.php` dashboard

2. **Language Support:**

   - Verify all Russian messages appear correctly
   - Verify program labels are in Russian
   - Verify validation errors are in Russian

3. **Telegram Integration:**

   - Test form submission sends to Telegram
   - Verify message format is correct (Russian)
   - Verify all fields are included

4. **Deployment:**
   - Test deployment script works
   - Verify files are deployed correctly

## Rollback Plan

If migration causes issues:

1. Restore backed-up API files
2. Revert package.json changes
3. Restore original deploy.js
4. Document issues encountered

## Timeline Estimate

- Preparation: 1-2 hours
- Language support implementation: 2-3 hours
- Core migration: 1-2 hours
- npm packages migration: 1 hour
- Testing: 2-3 hours
- Documentation: 1 hour

**Total: 8-12 hours**

## Notes

- Russian language support is critical - must be preserved
- Telegram integration must continue working
- All existing functionality must be maintained
- Consider creating a language abstraction layer for future projects
