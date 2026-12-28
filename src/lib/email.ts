export function isEmailConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);
}

export async function sendPasswordResetEmail(params: {
  to: string;
  name: string;
  resetUrl: string;
}): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!apiKey || !from) {
    throw new Error("Email service is not configured");
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [params.to],
      subject: "Reset your Buno password",
      html: `
        <div style="font-family: Arial, sans-serif; line-height: 1.5; color: #202124;">
          <p>Hi ${escapeHtml(params.name || "there")},</p>
          <p>We received a request to reset your Buno password. This link is valid for 30 minutes and works once.</p>
          <p><a href="${escapeHtml(params.resetUrl)}" style="display:inline-block;padding:10px 16px;background:#4468E8;color:#fff;border-radius:8px;text-decoration:none;">Reset password</a></p>
          <p>If you did not ask for this, you can ignore this email. Your password stays the same.</p>
          <p>— Buno</p>
        </div>
      `,
    }),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`Resend error ${res.status}: ${body}`);
  }
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
