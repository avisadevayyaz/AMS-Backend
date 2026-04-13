// Email sending via external PHP server
// All email data and SMTP config are sent to the PHP server for actual sending

const host = process.env.MAILER_HOST;
const port = process.env.MAILER_PORT;
const user = process.env.MAILER_USER;
const pass = process.env.MAILER_PASS;
const secure = process.env.MAILER_SECURE === 'true' || process.env.MAILER_SECURE === true;
const phpServerUrl = process.env.PHP_SERVER_URL; // URL of your PHP server (e.g., https://your-php-server.com/send_email.php)

// Email display name and from address (for display purposes)
const fromName = process.env.MAILER_FROM_NAME || 'AvisaDev'; // Display name shown in recipient's inbox
const fromEmail = process.env.MAILER_FROM_EMAIL || user; // Email address shown as sender (can be different from SMTP user)

console.log('Email Config:', { host, port, user: user ? '***' : 'not set', pass: pass ? '***' : 'not set' });
console.log('PHP Server URL:', phpServerUrl);
console.log('Email Display Name:', fromName);

/**
 * Send email via external PHP server
 * @param {Object} mailOptions - Email options
 * @param {string} mailOptions.from - Sender email address
 * @param {string|string[]} mailOptions.to - Recipient email address(es)
 * @param {string} mailOptions.subject - Email subject
 * @param {string} mailOptions.html - Email HTML content
 * @param {string} [mailOptions.text] - Plain text alternative (optional)
 * @param {string|string[]} [mailOptions.cc] - CC recipients (optional)
 * @param {string|string[]} [mailOptions.bcc] - BCC recipients (optional)
 * @param {string} [mailOptions.replyTo] - Reply-To address (optional)
 * @param {Array} [mailOptions.attachments] - Email attachments (optional)
 * @returns {Promise<Object>} Response object with success status and info/error
 */
export const sendEmail = async (mailOptions) => {
    try {
        // Validate PHP server URL
        if (!phpServerUrl) {
            throw new Error('PHP_SERVER_URL environment variable is not set. Please configure your PHP server URL.');
        }

        // Validate required email configuration
        if (!host || !port || !user || !pass) {
            throw new Error('Missing required SMTP configuration. Please check MAILER_HOST, MAILER_PORT, MAILER_USER, and MAILER_PASS environment variables.');
        }

        // Prepare SMTP configuration
        const smtpConfig = {
            host: host,
            port: port,
            secure: secure,
            user: user,
            pass: pass
        };

        // Use configured display name and from email
        // Override with mailOptions values only if explicitly provided
        const emailFromAddress = mailOptions.from || fromEmail;
        const emailDisplayName = mailOptions.fromName || fromName;
        
        // Format the "from" field as "Display Name <email@address.com>"
        // If already in this format, use as is; otherwise, format it
        let formattedFrom = emailFromAddress;
        if (!emailFromAddress.includes('<')) {
            formattedFrom = `${emailDisplayName} <${emailFromAddress}>`;
        }

        // Prepare request payload
        const payload = {
            smtp: smtpConfig,
            email: {
                from: formattedFrom,
                to: mailOptions.to,
                subject: mailOptions.subject,
                html: mailOptions.html
            }
        };

        // Add optional fields
        if (mailOptions.text) payload.email.text = mailOptions.text;
        if (mailOptions.cc) payload.email.cc = mailOptions.cc;
        if (mailOptions.bcc) payload.email.bcc = mailOptions.bcc;
        if (mailOptions.replyTo) payload.email.replyTo = mailOptions.replyTo;
        if (mailOptions.attachments) payload.email.attachments = mailOptions.attachments;
        // Pass fromName separately for PHP to handle properly (PHP will extract name and email)
        if (emailDisplayName) payload.email.fromName = emailDisplayName;

        // Make HTTP request to PHP server
        const response = await fetch(phpServerUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(payload)
        });

        // Parse response
        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || `HTTP error! status: ${response.status}`);
        }

        if (!result.success) {
            throw new Error(result.error || 'Email sending failed');
        }

        console.log('Email sent successfully via PHP server:', result.info);
        return { success: true, info: result.info };

    } catch (error) {
        console.error('Email sending error:', error);
        return { success: false, error: error.message };
    }
};

// Export a default object for backward compatibility (if needed elsewhere)
export default { sendEmail };