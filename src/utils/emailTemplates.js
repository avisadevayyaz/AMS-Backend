export const emailTemplates = {
    otpVerification: (otp, userName = "User") => ({
        subject: "🔐 Verify Your Email - OTP Code",
        html: `
            <!DOCTYPE html>
            <html lang="en">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Email Verification</title>
                <style>
                    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                    .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
                    .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
                    .otp-box { background: white; border: 2px dashed #667eea; padding: 20px; text-align: center; margin: 20px 0; border-radius: 8px; }
                    .otp-code { font-size: 32px; font-weight: bold; color: #667eea; letter-spacing: 5px; }
                    .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
                    .warning { background: #fff3cd; border: 1px solid #ffeaa7; padding: 15px; border-radius: 5px; margin: 20px 0; }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <h1>🔐 Email Verification</h1>
                        <p>Hello ${userName}, please verify your email address</p>
                    </div>
                    <div class="content">
                        <p>Thank you for signing up! To complete your registration, please use the OTP code below:</p>
                        
                        <div class="otp-box">
                            <div class="otp-code">${otp}</div>
                            <p><strong>Your verification code</strong></p>
                        </div>
                        
                        <div class="warning">
                            <strong>⚠️ Important:</strong>
                            <ul>
                                <li>This code will expire in 10 minutes</li>
                                <li>Never share this code with anyone</li>
                                <li>If you didn't request this, please ignore this email</li>
                            </ul>
                        </div>
                        
                        <p>If you have any questions, please contact our support team.</p>
                    </div>
                    <div class="footer">
                        <p>© 2024 AMS System. All rights reserved.</p>
                    </div>
                </div>
            </body>
            </html>
        `,
    }),

    passwordReset: (otp, userName = "User") => ({
        subject: "🔑 Reset Your Password - OTP Code",
        html: `
            <!DOCTYPE html>
            <html lang="en">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Password Reset</title>
                <style>
                    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                    .header { background: linear-gradient(135deg, #ff6b6b 0%, #ee5a24 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
                    .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
                    .otp-box { background: white; border: 2px dashed #ff6b6b; padding: 20px; text-align: center; margin: 20px 0; border-radius: 8px; }
                    .otp-code { font-size: 32px; font-weight: bold; color: #ff6b6b; letter-spacing: 5px; }
                    .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
                    .warning { background: #fff3cd; border: 1px solid #ffeaa7; padding: 15px; border-radius: 5px; margin: 20px 0; }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <h1>🔑 Password Reset</h1>
                        <p>Hello ${userName}, reset your password</p>
                    </div>
                    <div class="content">
                        <p>We received a request to reset your password. Use the OTP code below to proceed:</p>
                        
                        <div class="otp-box">
                            <div class="otp-code">${otp}</div>
                            <p><strong>Your reset code</strong></p>
                        </div>
                        
                        <div class="warning">
                            <strong>⚠️ Security Notice:</strong>
                            <ul>
                                <li>This code expires in 10 minutes</li>
                                <li>Don't share this code with anyone</li>
                                <li>If you didn't request this, secure your account immediately</li>
                            </ul>
                        </div>
                        
                        <p>After entering the code, you'll be able to set a new password.</p>
                    </div>
                    <div class="footer">
                        <p>© 2024 AMS System. All rights reserved.</p>
                    </div>
                </div>
            </body>
            </html>
        `,
    }),

    loginVerification: (otp, userName = "User") => ({
        subject: "🔒 Login Verification - OTP Code",
        html: `
            <!DOCTYPE html>
            <html lang="en">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Login Verification</title>
                <style>
                    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                    .header { background: linear-gradient(135deg, #4ecdc4 0%, #44a08d 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
                    .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
                    .otp-box { background: white; border: 2px dashed #4ecdc4; padding: 20px; text-align: center; margin: 20px 0; border-radius: 8px; }
                    .otp-code { font-size: 32px; font-weight: bold; color: #4ecdc4; letter-spacing: 5px; }
                    .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
                    .warning { background: #fff3cd; border: 1px solid #ffeaa7; padding: 15px; border-radius: 5px; margin: 20px 0; }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <h1>🔒 Login Verification</h1>
                        <p>Hello ${userName}, verify your login</p>
                    </div>
                    <div class="content">
                        <p>We detected a login attempt from a new device. Please verify it's you by entering the code below:</p>
                        
                        <div class="otp-box">
                            <div class="otp-code">${otp}</div>
                            <p><strong>Your verification code</strong></p>
                        </div>
                        
                        <div class="warning">
                            <strong>⚠️ Security Alert:</strong>
                            <ul>
                                <li>This code expires in 10 minutes</li>
                                <li>Only enter this code if you initiated the login</li>
                                <li>If this wasn't you, change your password immediately</li>
                            </ul>
                        </div>
                        
                        <p>This helps keep your account secure from unauthorized access.</p>
                    </div>
                    <div class="footer">
                        <p>© 2024 AMS System. All rights reserved.</p>
                    </div>
                </div>
            </body>
            </html>
        `,
    }),

    welcomeEmail: (userName) => ({
        subject: " Welcome to AMS System!",
        html: `
            <!DOCTYPE html>
            <html lang="en">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Welcome to AMS</title>
                <style>
                    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                    .header { background:  #854297); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
                    .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
                    .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <h1>Welcome to AMS System!</h1>
                        <p>Your account has been successfully created</p>
                    </div>
                    <div class="content">
                        <p>Hello <strong>${userName}</strong>,</p>
                        <p>Welcome to the AMS (Attendance Management System)! We're excited to have you on board.</p>
                        
                        <p>Your account is now active and ready to use. You can:</p>
                        <ul>
                            <li>✅ Log in to your dashboard</li>
                            <li>✅ Manage your attendance</li>
                            <li>✅ View your schedule</li>
                            <li>✅ Access company resources</li>
                            <li>✅ Access his salary</li>
                            <li>✅ Access Company holidays</li>

                       


                        </ul>
                        
                        <p>If you have any questions or need assistance, don't hesitate to contact our support team.</p>
                        
                        <p>Best regards,<br>The AMS Team</p>
                    </div>
                    <div class="footer">
                        <p>© 2024 AMS System. All rights reserved.</p>
                    </div>
                </div>
            </body>
            </html>
        `,
    }),

    employeeCredentials: (userName, email, password) => ({
        subject: " Welcome to AMS - Your Account Credentials",
        html: `
            <!DOCTYPE html>
            <html lang="en">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Welcome to AMS</title>
                <style>
                    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                    .header { background: l #854297; color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
                    .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
                    .credentials-box { background: white; border: 2px solid #667eea; padding: 20px; margin: 20px 0; border-radius: 8px; }
                    .credential-item { margin: 10px 0; padding: 10px; background: #f8f9fa; border-radius: 5px; }
                    .credential-label { font-weight: bold; color: #667eea; }
                    .credential-value { color: #333; font-family: monospace; font-size: 16px; }
                    .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
                    .warning { background: #fff3cd; border: 1px solid #ffeaa7; padding: 15px; border-radius: 5px; margin: 20px 0; }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <h1>Welcome to AMS System!</h1>
                        <p>Your account has been created successfully</p>
                    </div>
                    <div class="content">
                        <p>Hello <strong>${userName}</strong>,</p>
                        <p>Welcome to the AMS (Attendance Management System)! Your account has been created by the administrator.</p>
                        
                        <div class="credentials-box">
                            <h3 style="color: #667eea; margin-top: 0;">🔐 Your Login Credentials</h3>
                            <div class="credential-item">
                                <span class="credential-label">Email:</span><br>
                                <span class="credential-value">${email}</span>
                            </div>
                            <div class="credential-item">
                                <span class="credential-label">Password:</span><br>
                                <span class="credential-value">${password}</span>
                            </div>
                        </div>
                        
                        <div class="warning">
                            <strong>🔒 Security Notice:</strong>
                            <ul>
                                <li>Please change your password after your first login</li>
                                <li>Keep your credentials secure and don't share them</li>
                                <li>If you didn't expect this email, please contact your administrator</li>
                            </ul>
                        </div>
                        
                        <p>You can now log in to your account and access:</p>
                        <ul>
                            <li>✅ Your dashboard</li>
                            <li>✅ Attendance management</li>
                            <li>✅ Leave requests</li>
                            <li>✅ Company resources</li>
                        </ul>
                        
                        <p>If you have any questions or need assistance, don't hesitate to contact our support team.</p>
                        
                        <p>Best regards,<br>The AMS Team</p>
                    </div>
                    <div class="footer">
                        <p>© 2025 AMS System. All rights reserved.</p>
                    </div>
                </div>
            </body>
            </html>
        `,
    }),

    salaryNotificationEmail: (userName, payroll) => {
        const { grossSalary, deductions, netSalary } = payroll;

        return {
            subject: `Salary Processed for ${payroll.month}/${payroll.year}`,
            html: `
      <!DOCTYPE html>
      <html lang="en">
      <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Salary Notification</title>
          <style>
              body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
              .container { max-width: 600px; margin: 0 auto; padding: 20px; }
              .header { background: #854297; color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
              .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
              .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
              table { width: 100%; border-collapse: collapse; margin-top: 20px; }
              th, td { padding: 10px; border: 1px solid #ddd; text-align: left; }
          </style>
      </head>
      <body>
          <div class="container">
              <div class="header">
                  <h1>Salary Notification</h1>
                  <p>Hello ${userName}, your salary is being processed.</p>
              </div>
              <div class="content">
                  <p>Hi <strong>${userName}</strong>,</p>
                  <p>Your salary for ${payroll.month}/${payroll.year} is being processed. You will receive it within 2 working days.</p>
                  
                  <h3>Salary Details:</h3>
                  <table>
                      <tr>
                          <th>Description</th>
                          <th>Amount</th>
                      </tr>
                      <tr>
                          <td>Gross Salary (Basic + Allowances)</td>
                          <td>${grossSalary}</td>
                      </tr>
                      <tr>
                          <td>Deferred Cut</td>
                          <td>${deductions.deferredCut}</td>
                      </tr>
                      <tr>
                          <td>Absent Deduction</td>
                          <td>${deductions.absentDeduction}</td>
                      </tr>
                      <tr>
                          <td>Total Deductions</td>
                          <td>${deductions.total}</td>
                      </tr>
                      <tr>
                          <th>Net Salary</th>
                          <th>${netSalary}</th>
                      </tr>
                  </table>

                  <p>If you have any questions, please contact HR.</p>

                  <p>Best regards,<br>The AMS Team</p>
              </div>
              <div class="footer">
                  <p>© 2024 AMS System. All rights reserved.</p>
              </div>
          </div>
      </body>
      </html>
    `,
        };
    },
    holidayNotificationEmail: (holiday) => {
        const { name, dates, type, description } = holiday;

        const formattedDates = dates
            .map((d) => new Date(d).toDateString())
            .join(", ");

        return {
            subject: `Upcoming Holiday: ${name}`,
            html: `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Holiday Notification</title>
        <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #854297; color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
            .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { padding: 10px; border: 1px solid #ddd; text-align: left; }
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1>Upcoming Holiday</h1>
                <p>We’re happy to inform you about an upcoming holiday</p>
            </div>

            <div class="content">
                <p>Dear Team,</p>

                <p>Please note the following upcoming holiday:</p>

                <table>
                    <tr>
                        <th>Holiday Name</th>
                        <td>${name}</td>
                    </tr>
                    <tr>
                        <th>Date(s)</th>
                        <td>${formattedDates}</td>
                    </tr>
                  
                    <tr>
                        <th>Description</th>
                        <td>${description || "—"}</td>
                    </tr>
                </table>

                <p>Kindly plan your work accordingly.</p>

                <p>Best regards,<br>The AMS Team</p>
            </div>

            <div class="footer">
                <p>© 2024 AMS System. All rights reserved.</p>
            </div>
        </div>
    </body>
    </html>
    `,
        };
    },

    holidayCancelledEmail: (holiday) => {
        const { name, dates, type, description } = holiday;

        // Format dates nicely
        const formattedDates = dates.map(d => new Date(d).toDateString()).join(", ");

        return {
            subject: `Holiday Cancelled: ${name}`,
            html: `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Holiday Cancelled</title>
        <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #854297; color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
            .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { padding: 10px; border: 1px solid #ddd; text-align: left; }
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1>Holiday Cancelled</h1>
                <p>Important update regarding upcoming holidays</p>
            </div>

            <div class="content">
                <p>Dear Team,</p>

                <p>The following holiday has been <strong>cancelled</strong>:</p>

                <table>
                    <tr>
                        <th>Holiday Name</th>
                        <td>${name}</td>
                    </tr>
                    <tr>
                        <th>Date(s)</th>
                        <td>${formattedDates}</td>
                    </tr>
                 
                    <tr>
                        <th>Description</th>
                        <td>${description || "—"}</td>
                    </tr>
                </table>

                <p>Please adjust your schedules accordingly.</p>

                <p>Best regards,<br>The AMS Team</p>
            </div>

            <div class="footer">
                <p>© 2024 AMS System. All rights reserved.</p>
            </div>
        </div>
    </body>
    </html>
    `,
        };
        ;
    },



    salaryIncrement: ({
        userName = "User",
        percentage,
        incrementAmount,
        newSalary,
        effectiveMonth,
        effectiveYear,
    }) => ({
        subject: " Salary Increment Notification",
        html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8" />
         <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #854297; color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
            .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { padding: 10px; border: 1px solid #ddd; text-align: left; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h2>Congratulations!</h2>
            <p>Salary Increment Applied</p>
          </div>

          <div class="content">
            <p>Dear <strong>${userName}</strong>,</p>

            <p>We are pleased to inform you that your salary has been incremented.</p>

            <div class="box">
              <p><strong>Increment:</strong> ${percentage}%</p>
              <p><strong>Increment Amount:</strong> Rs ${incrementAmount}</p>
              <p><strong>New Salary:</strong> Rs ${newSalary}</p>
              <p><strong>Effective From:</strong> ${effectiveMonth}/${effectiveYear}</p>
            </div>

            <p>Keep up the great work!</p>
          </div>

          <div class="footer">
            <p>© ${new Date().getFullYear()} AvisaDev HR System</p>
          </div>
        </div>
      </body>
      </html>
    `,
    }),

    poolBonus: ({ userName = "User", percentage, totalAmount, totalMonths, dateRange }) => ({
        subject: " Pool Bonus Generated!",
        html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8" />
        <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #854297; color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
            .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { padding: 10px; border: 1px solid #ddd; text-align: left; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h2>Congratulations!</h2>
            <p>Your Pool Bonus has been generated</p>
          </div>

          <div class="content">
            <p>Dear <strong>${userName}</strong>,</p>

            <p>We are pleased to inform you that your pool bonus has been successfully calculated.</p>

            <div class="box">
              <p><strong>Bonus Percentage:</strong> ${percentage}%</p>
              <p><strong>Total Bonus Amount:</strong> Rs ${totalAmount}</p>
              <p><strong>Months Covered:</strong> ${totalMonths}</p>
               <p><strong>Period:</strong> ${dateRange}</p>
            </div>

            <p>Keep up the excellent performance!</p>
          </div>

          <div class="footer">
            <p>© ${new Date().getFullYear()} AvisaDev HR System</p>
          </div>
        </div>
      </body>
      </html>
    `,
    }),



};

export default emailTemplates;
