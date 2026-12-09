import nodemailer, { type Transporter } from "nodemailer";

/**
 * One way out for every mail the desk sends.
 *
 * Gmail is first choice: the desk Gmail account can send to any buyer with a
 * Gmail app password, and it needs no domain verification. Resend is kept as a
 * fallback for a host that has a verified domain instead.
 */

export type MailAttachment = { filename: string; content: Buffer };

export type Mail = {
  to: string;
  subject: string;
  html: string;
  text?: string;
  replyTo?: string;
  bcc?: string;
  attachments?: MailAttachment[];
};

function gmailUser(): string {
  return process.env.GMAIL_USER?.trim() ?? "";
}

function gmailPassword(): string {
  // Google shows the app password with spaces; SMTP wants it without them.
  return (process.env.GMAIL_APP_PASSWORD ?? "").replace(/\s+/g, "");
}

export function gmailConfigured(): boolean {
  return Boolean(gmailUser() && gmailPassword());
}

export function mailConfigured(): boolean {
  return gmailConfigured() || Boolean(process.env.RESEND_API_KEY?.trim());
}

/** Which channel will carry the next mail. Shown in the desk UI. */
export function mailChannel(): "gmail" | "resend" | "none" {
  if (gmailConfigured()) return "gmail";
  if (process.env.RESEND_API_KEY?.trim()) return "resend";
  return "none";
}

let transporter: Transporter | null = null;

function gmail(): Transporter {
  if (transporter) return transporter;
  transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: { user: gmailUser(), pass: gmailPassword() },
  });
  return transporter;
}

function fromHeader(): string {
  const configured = process.env.MAIL_FROM?.trim();
  if (configured) return configured;
  if (gmailConfigured()) return `Otaku Vault <${gmailUser()}>`;
  return process.env.RESEND_FROM?.trim() || "Otaku Vault <tickets@otakuvault.club>";
}

/** Returns the provider's message id, or null when the mail could not leave. */
export async function deliverMail(mail: Mail): Promise<string | null> {
  if (gmailConfigured()) {
    try {
      const info = await gmail().sendMail({
        from: fromHeader(),
        to: mail.to,
        bcc: mail.bcc,
        replyTo: mail.replyTo,
        subject: mail.subject,
        text: mail.text,
        html: mail.html,
        attachments: mail.attachments,
      });
      return info.messageId ?? "sent";
    } catch (error) {
      console.error("[mail] gmail send failed", error instanceof Error ? error.message : error);
      return null;
    }
  }

  if (!process.env.RESEND_API_KEY?.trim()) return null;

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY!.trim()}`,
        "Content-Type": "application/json",
      },
      cache: "no-store",
      signal: AbortSignal.timeout(15_000),
      body: JSON.stringify({
        from: fromHeader(),
        to: [mail.to],
        bcc: mail.bcc ? [mail.bcc] : undefined,
        reply_to: mail.replyTo,
        subject: mail.subject,
        html: mail.html,
        text: mail.text,
        attachments: mail.attachments?.map((file) => ({
          filename: file.filename,
          content: file.content.toString("base64"),
        })),
      }),
    });
    if (!response.ok) return null;
    const data = (await response.json().catch(() => null)) as { id?: string } | null;
    return data?.id ?? "sent";
  } catch {
    return null;
  }
}
