<?php
/**
 * Configuration file for form submission handler
 * 
 * IMPORTANT: 
 * 1. Copy this file to your project's api/ directory as config.php
 * 2. Replace placeholder values with your actual Telegram bot credentials
 * 3. Keep this file secure and don't commit it to version control
 * 4. Set proper file permissions (600 or 644)
 */

require_once __DIR__ . '/constants.php';

// Telegram Bot Configuration
// Leave empty for development mode (Telegram sending will be skipped)
define('TELEGRAM_BOT_TOKEN', ''); // Add your bot token here

// Chat IDs - can be negative for groups, positive for users
define('CHAT_IDS', [
    'main' => '',    // Main recipient chat ID
    'backup' => '',  // Backup recipient chat ID (optional)
]);

// Allowed origins for CORS (your website domains)
define('ALLOWED_ORIGINS', [
    PRODUCTION_URL,
    DEV_ASTRO_URL, // For development
]);

// Form field mappings and validation rules
define('FORM_FIELDS', [
    'name' => [
        'required' => false,
        'max_length' => 100,
        'label' => 'Name'
    ],
    'phone' => [
        'required' => false,
        'pattern' => '/^[\+]?[0-9\s\-\(\)]{10,}$/',
        'label' => 'Phone'
    ],
    'email' => [
        'required' => false,
        'validate' => 'email',
        'label' => 'Email'
    ],
    'topic' => [
        'required' => false,
        'max_length' => 200,
        'label' => 'Topic'
    ],
    'message' => [
        'required' => true,
        'max_length' => MESSAGE_MAX_LENGTH,
        'label' => 'Message'
    ]
]);

/**
 * How to get your Telegram bot token and chat ID:
 * 
 * 1. Create a bot:
 *    - Message @BotFather on Telegram
 *    - Send /newbot
 *    - Follow instructions and get your bot token
 * 
 * 2. Get chat ID:
 *    - Add your bot to a group or start a chat
 *    - Send a message to the bot
 *    - Visit: https://api.telegram.org/bot{YOUR_BOT_TOKEN}/getUpdates
 *    - Look for "chat":{"id": NUMBER} in the response
 * 
 * 3. For groups:
 *    - Chat ID will be negative (e.g., -1001234567890)
 */
?>

