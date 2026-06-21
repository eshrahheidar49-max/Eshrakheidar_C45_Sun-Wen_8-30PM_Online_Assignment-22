"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.emailTemplate = void 0;
const emailTemplate = (otp) => {
    return `
<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Email Verification</title>
</head>

<body style="margin:0; padding:0; background-color:#f4f4f4; font-family:Arial, sans-serif;">

    <table width="100%" cellpadding="0" cellspacing="0" style="padding:20px;">
        <tr>
            <td align="center">

                <table width="600" cellpadding="0" cellspacing="0"
                    style="background:#ffffff; border-radius:10px; overflow:hidden;">

                    <!-- Header -->
                    <tr>
                        <td
                            style="background:#6C63FF; padding:20px; text-align:center; color:white;">
                            <h2 style="margin:0;">Social Media App</h2>
                            <p style="margin-top:8px;">Email Verification</p>
                        </td>
                    </tr>

                    <!-- Body -->
                    <tr>
                        <td style="padding:30px; color:#333;">
                            <h3>Hello 👋</h3>

                            <p>
                                Thank you for registering.
                                Please use the verification code below to activate your account.
                            </p>

                            <div style="text-align:center; margin:30px 0;">
                                <span
                                    style="font-size:32px; font-weight:bold; letter-spacing:8px; color:#6C63FF;">
                                    ${otp}
                                </span>
                            </div>

                            <p>
                                This code will expire shortly for security reasons.
                            </p>

                            <p>
                                If you did not create this account, please ignore this email.
                            </p>
                        </td>
                    </tr>

                    <!-- Footer -->
                    <tr>
                        <td
                            style="background:#f8f8f8; padding:15px; text-align:center; color:#777;">
                            © 2026 Social Media App
                        </td>
                    </tr>

                </table>

            </td>
        </tr>
    </table>

</body>

</html>
`;
};
exports.emailTemplate = emailTemplate;
