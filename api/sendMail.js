import { Resend } from "resend";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Only POST requests allowed" });
  }

  const resend = new Resend(process.env.RESEND_API_KEY);

  try {
    const { to, subject, html } = req.body;

    if (!to || !subject || !html) {
      return res.status(400).json({ error: "Missing to / subject / html" });
    }

    const data = await resend.emails.send({
      from: "noreply@knightrehber.com",
      to,
      subject,
      html,
    });

    return res.status(200).json({ success: true, data });
  } catch (error) {
    console.error("SendMail Error:", error);
    return res.status(500).json({ error: error.message });
  }
}
