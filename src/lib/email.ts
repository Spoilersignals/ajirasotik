import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "smtp.gmail.com",
  port: parseInt(process.env.SMTP_PORT || "587"),
  secure: false,
  auth: {
    user: process.env.SMTP_USER || "",
    pass: process.env.SMTP_PASS || "",
  },
});

export async function sendVerificationCode(email: string, code: string): Promise<boolean> {
  try {
    if (!process.env.SMTP_USER) {
      console.log(`[DEV] Email verification code for ${email}: ${code}`);
      return true;
    }
    await transporter.sendMail({
      from: `"AJIRA SOTIK" <${process.env.SMTP_USER}>`,
      to: email,
      subject: "AJIRA SOTIK - Verification Code",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 20px;">
          <h2 style="color: #0d9488;">AJIRA SOTIK Verification</h2>
          <p>Your verification code is:</p>
          <div style="background: #f0fdfa; border: 2px solid #0d9488; border-radius: 8px; padding: 20px; text-align: center; margin: 20px 0;">
            <span style="font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #0d9488;">${code}</span>
          </div>
          <p style="color: #666; font-size: 14px;">This code expires in 10 minutes. Do not share this code with anyone.</p>
        </div>
      `,
    });
    return true;
  } catch (error) {
    console.error("Email send error:", error);
    return false;
  }
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

export async function sendNotificationEmail(email: string, title: string, message: string): Promise<boolean> {
  try {
    if (!process.env.SMTP_USER) {
      console.log(`[DEV] Notification email for ${email}: ${title} - ${message}`);
      return true;
    }
    await transporter.sendMail({
      from: `"AJIRA SOTIK" <${process.env.SMTP_USER}>`,
      to: email,
      subject: `AJIRA SOTIK - ${title}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 20px;">
          <h2 style="color: #0d9488;">${escapeHtml(title)}</h2>
          <p style="color: #333; white-space: pre-wrap;">${escapeHtml(message)}</p>
          <p style="color: #666; font-size: 13px; margin-top: 24px;">Log in to your AJIRA SOTIK dashboard to view this message.</p>
        </div>
      `,
    });
    return true;
  } catch (error) {
    console.error("Notification email send error:", error);
    return false;
  }
}
