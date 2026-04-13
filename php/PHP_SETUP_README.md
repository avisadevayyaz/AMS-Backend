# PHP Email Server Setup

This guide explains how to set up the PHP email server that will handle email sending for your AMS Backend.

## Overview

Since SMTP ports are blocked on Railway.app, this PHP server acts as a proxy that receives email data from your Node.js backend and sends emails using PHPMailer.

## Files

- `send_email.php` - Main PHP script that handles email sending
- `composer.json` - PHP dependencies (PHPMailer)

## Setup Instructions

### 1. Upload Files to Your PHP Server

Upload the following files to your PHP server:
- `send_email.php`
- `composer.json`

### 2. Install PHP Dependencies

On your PHP server, run:

```bash
composer install
```

This will install PHPMailer (version 6.9 or higher) which is required for sending emails.

### 3. Configure PHP Server URL

In your Node.js backend's `.env` file, set the `PHP_SERVER_URL` to point to your PHP server:

```env
PHP_SERVER_URL=https://your-php-server.com/send_email.php
```

**Important:** Make sure to include the full path to `send_email.php` in the URL.

### 4. PHP Server Requirements

- PHP 7.4 or higher
- Composer installed
- `allow_url_fopen` enabled (for file_get_contents if needed)
- HTTPS enabled (recommended for security)

### 5. Security Considerations

Since this PHP script accepts SMTP credentials from your Node.js backend, make sure to:

- Use HTTPS for your PHP server endpoint
- Implement rate limiting to prevent abuse
- Consider adding API key authentication if needed
- Restrict access to your PHP server (firewall rules, IP whitelisting, etc.)

## How It Works

1. Your Node.js backend prepares email data and SMTP configuration
2. Node.js makes an HTTP POST request to your PHP server with:
   - SMTP configuration (host, port, user, pass, secure)
   - Email data (from, to, subject, html, etc.)
3. PHP server receives the request, validates the data, and sends the email using PHPMailer
4. PHP server returns a JSON response with success/error status

## API Endpoint

**URL:** `POST /send_email.php`

**Request Body (JSON):**
```json
{
  "smtp": {
    "host": "smtp.gmail.com",
    "port": 465,
    "secure": true,
    "user": "your-email@gmail.com",
    "pass": "your-app-password"
  },
  "email": {
    "from": "sender@example.com",
    "to": ["recipient@example.com"],
    "subject": "Test Email",
    "html": "<h1>Hello World</h1>",
    "text": "Hello World" // optional
  }
}
```

**Response (Success):**
```json
{
  "success": true,
  "message": "Email sent successfully",
  "info": {
    "from": "sender@example.com",
    "to": ["recipient@example.com"],
    "subject": "Test Email"
  }
}
```

**Response (Error):**
```json
{
  "success": false,
  "error": "Error message here"
}
```

## Testing

You can test the PHP endpoint directly using curl:

```bash
curl -X POST https://your-php-server.com/send_email.php \
  -H "Content-Type: application/json" \
  -d '{
    "smtp": {
      "host": "smtp.gmail.com",
      "port": 465,
      "secure": true,
      "user": "test@gmail.com",
      "pass": "test-password"
    },
    "email": {
      "from": "test@gmail.com",
      "to": "recipient@example.com",
      "subject": "Test Email",
      "html": "<h1>Test</h1>"
    }
  }'
```

## Troubleshooting

### Composer autoload not found
If you see an error about PHPMailer class not found, make sure:
- You've run `composer install`
- The `vendor/autoload.php` file exists
- The path in `send_email.php` is correct

### Email not sending
- Check PHP error logs
- Verify SMTP credentials are correct
- Ensure PHP server has internet access to reach SMTP server
- Check that ports (465/587) are not blocked on your PHP server

### CORS errors
If you encounter CORS issues, the script already includes CORS headers. If needed, you can adjust them in the PHP file.

## Notes

- All SMTP configuration is passed from Node.js - no hardcoded values in PHP
- The PHP script is reusable across multiple servers/projects
- Supports all standard email features: CC, BCC, Reply-To, attachments, etc.

