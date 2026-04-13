<?php
/**
 * Email Sending Service
 * This script receives email data and SMTP configuration from Node.js
 * and sends emails using PHPMailer.
 * 
 * Usage: POST request with JSON body containing:
 * - smtp: {host, port, secure, user, pass}
 * - email: {from, to, subject, html}
 */

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// Only allow POST requests
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode([
        'success' => false,
        'error' => 'Method not allowed. Only POST requests are accepted.'
    ]);
    exit;
}

// Load PHPMailer via Composer autoload
$autoloadPath = __DIR__ . '/vendor/autoload.php';
if (file_exists($autoloadPath)) {
    require_once $autoloadPath;
} else {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error' => 'PHPMailer not found. Please run "composer install" to install dependencies.'
    ]);
    exit;
}

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

try {
    // Get JSON input
    $input = file_get_contents('php://input');
    $data = json_decode($input, true);

    if (json_last_error() !== JSON_ERROR_NONE) {
        throw new Exception('Invalid JSON format: ' . json_last_error_msg());
    }

    // Validate required fields
    if (!isset($data['smtp']) || !isset($data['email'])) {
        throw new Exception('Missing required fields: smtp and email are required');
    }

    $smtp = $data['smtp'];
    $emailData = $data['email'];

    // Validate SMTP configuration
    $requiredSmtpFields = ['host', 'port', 'user', 'pass'];
    foreach ($requiredSmtpFields as $field) {
        if (!isset($smtp[$field]) || empty($smtp[$field])) {
            throw new Exception("Missing required SMTP field: $field");
        }
    }

    // Validate email data
    if (!isset($emailData['from']) || empty($emailData['from'])) {
        throw new Exception('Missing required email field: from');
    }
    if (!isset($emailData['to']) || empty($emailData['to'])) {
        throw new Exception('Missing required email field: to');
    }
    if (!isset($emailData['subject']) || empty($emailData['subject'])) {
        throw new Exception('Missing required email field: subject');
    }
    if (!isset($emailData['html']) || empty($emailData['html'])) {
        throw new Exception('Missing required email field: html');
    }

    // Create PHPMailer instance
    $mail = new PHPMailer(true);

    // Server settings
    $mail->isSMTP();
    $mail->Host = $smtp['host'];
    $mail->SMTPAuth = true;
    $mail->Username = $smtp['user'];
    $mail->Password = $smtp['pass'];
    $mail->Port = (int)$smtp['port'];
    
    // Set secure connection based on port or secure flag
    $secure = isset($smtp['secure']) ? $smtp['secure'] : ($smtp['port'] == 465 || $smtp['port'] == 587);
    if ($smtp['port'] == 465) {
        $mail->SMTPSecure = PHPMailer::ENCRYPTION_SMTPS;
    } elseif ($smtp['port'] == 587) {
        $mail->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;
    } elseif ($secure === true || $secure === 'true') {
        $mail->SMTPSecure = PHPMailer::ENCRYPTION_SMTPS;
    } else {
        $mail->SMTPSecure = false;
    }

    // Enable verbose debug output (optional, set to 0 for production)
    $mail->SMTPDebug = 0;
    $mail->Debugoutput = 'error_log';

    // Parse the "from" field - it may be in "Display Name <email@address.com>" format
    $fromAddress = $emailData['from'];
    $fromName = $emailData['fromName'] ?? '';
    
    // Check if "from" is in "Display Name <email@address.com>" format
    if (preg_match('/^(.+?)\s*<(.+?)>$/', $fromAddress, $matches)) {
        // Extract name and email from the format
        $fromName = trim($matches[1]);
        $fromAddress = trim($matches[2]);
    }
    
    // If fromName is provided separately (higher priority), use it
    if (!empty($emailData['fromName'])) {
        $fromName = $emailData['fromName'];
    }

    // Recipients
    $mail->setFrom($fromAddress, $fromName);
    
    // Handle 'to' as array or string
    $toRecipients = is_array($emailData['to']) ? $emailData['to'] : [$emailData['to']];
    foreach ($toRecipients as $to) {
        $mail->addAddress($to);
    }

    // Handle CC if provided
    if (isset($emailData['cc']) && !empty($emailData['cc'])) {
        $ccRecipients = is_array($emailData['cc']) ? $emailData['cc'] : [$emailData['cc']];
        foreach ($ccRecipients as $cc) {
            $mail->addCC($cc);
        }
    }

    // Handle BCC if provided
    if (isset($emailData['bcc']) && !empty($emailData['bcc'])) {
        $bccRecipients = is_array($emailData['bcc']) ? $emailData['bcc'] : [$emailData['bcc']];
        foreach ($bccRecipients as $bcc) {
            $mail->addBCC($bcc);
        }
    }

    // Handle Reply-To if provided
    if (isset($emailData['replyTo']) && !empty($emailData['replyTo'])) {
        $mail->addReplyTo($emailData['replyTo']);
    }

    // Content
    $mail->isHTML(true);
    $mail->Subject = $emailData['subject'];
    $mail->Body = $emailData['html'];
    
    // Plain text alternative (optional)
    if (isset($emailData['text']) && !empty($emailData['text'])) {
        $mail->AltBody = $emailData['text'];
    } else {
        // Generate plain text from HTML
        $mail->AltBody = strip_tags($emailData['html']);
    }

    // Handle attachments if provided
    if (isset($emailData['attachments']) && is_array($emailData['attachments'])) {
        foreach ($emailData['attachments'] as $attachment) {
            if (isset($attachment['path']) && file_exists($attachment['path'])) {
                $mail->addAttachment(
                    $attachment['path'],
                    $attachment['name'] ?? basename($attachment['path'])
                );
            } elseif (isset($attachment['content']) && isset($attachment['name'])) {
                // Handle base64 encoded attachments
                $mail->addStringAttachment(
                    base64_decode($attachment['content']),
                    $attachment['name']
                );
            }
        }
    }

    // Send email
    $mail->send();

    // Success response
    http_response_code(200);
    echo json_encode([
        'success' => true,
        'message' => 'Email sent successfully',
        'info' => [
            'from' => $emailData['from'],
            'to' => $toRecipients,
            'subject' => $emailData['subject']
        ]
    ]);

} catch (Exception $e) {
    // Error response
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error' => $e->getMessage()
    ]);
    
    // Log error (optional)
    error_log('Email sending error: ' . $e->getMessage());
}

