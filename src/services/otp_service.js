


import OTP from '../mrc/user/otp_model.js';
import { sendEmail } from '../config/nodemailer.js';
import emailTemplates from '../utils/emailTemplates.js';

class OTPService {
    generateOTP() {
        return Math.floor(1000 + Math.random() * 9000).toString();
    }

    async createAndSendOTP(email, type = "email_verification", userName = "User") {
        try {
            const existingOTP = await OTP.findOne({
                email,
                type,
                isUsed: false,
                expiresAt: { $gt: new Date() }
            });

            if (existingOTP) {
                const timeDiff = Date.now() - existingOTP.createdAt.getTime();
                const minInterval = 60000;
                if (timeDiff < minInterval) {
                    const remainingTime = Math.ceil((minInterval - timeDiff) / 1000);
                    return {
                        success: false,
                        message: `Please wait ${remainingTime} seconds before requesting another OTP`,
                        canResend: false
                    };
                }
                await existingOTP.markAsUsed();
            }

            const otp = this.generateOTP();
            console.log("otp...",otp)
            const expiresAt = new Date(Date.now() + 5 * 60 * 1000); 

            const otpRecord = await OTP.create({
                email,
                otp,
                type,
                expiresAt
            });

            let emailTemplate;
            switch (type) {
                case 'password_reset':
                    emailTemplate = emailTemplates.passwordReset(otp, userName);
                    break;
                case 'login_verification':
                    emailTemplate = emailTemplates.loginVerification(otp, userName);
                    break;
                default:
                    emailTemplate = emailTemplates.otpVerification(otp, userName);
            }

            const mailOptions = {
                from: process.env.MAILER_USER,
                to: email,
                subject: emailTemplate.subject,
                html: emailTemplate.html
            };

            const emailResult = await sendEmail(mailOptions);

            if (!emailResult) {
                await OTP.findByIdAndDelete(otpRecord._id);
                return {
                    success: false,
                    message: "Failed to send OTP email. Try again later"
                };
            }

            return {
                success: true,
                message: "OTP sent successfully",
                email,
                expiresIn: "10 minutes",
                canResend: true
            };

        } catch (error) {
            console.error("OTP creation error:", error);
            return {
                success: false,
                message: "Internal server error during OTP creation",
                error: error.message
            };
        }
    }

    async verifyOTP(email, otp, type = "email_verification") {
        try {
            const otpRecord = await OTP.findOne({
                email,
                otp,
                type,
                isUsed: false,

            });

            if (!otpRecord) {
                return { success: false, message: "Invalid OTP", isValid: false };
            }

            if (otpRecord.isExpired()) {
                await otpRecord.markAsUsed();
                return { success: false, message: "OTP expired", isValid: false };
            }

            await otpRecord.markAsUsed();
            otpRecord.isAllowed = true;
            await otpRecord.save();

            return {
                success: true,
                message: "OTP verified successfully",
                email
            };
        } catch (error) {
            console.error("OTP verification error:", error);
            return {
                success: false,
                message: "Internal server error during OTP verification"
            };
        }
    }

    async resendOTP(email, type = "email_verification", userName = "User") {
        try {
            const recentOTP = await OTP.findOne({
                email,
                type,
                createdAt: { $gt: new Date(Date.now() - 60000) }
            });

            if (recentOTP) {
                return {
                    success: false,
                    message: "Please wait 1 minute before requesting another OTP",
                    canResend: false
                };
            }

            return await this.createAndSendOTP(email, type, userName);

        } catch (error) {
            console.error("OTP resend error:", error);
            return {
                success: false,
                message: "Internal server error during OTP resend"
            };
        }
    }
}

export default new OTPService();
