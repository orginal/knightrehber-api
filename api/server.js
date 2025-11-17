// KnightRehber API — Register Mail Service

import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { Resend } from "resend";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Resend client
const resend = new Resend(process.env.RESEND_API_KEY);

// API Test route
app.get("/", (req, res) => {
  res.send("KnightRehber API Çalışıyor.");
});

// Kayıt mail gönderme
app.post("/send-register-mail", async (req, res) => {
  const { email, fullname } = req.body;

  if (!email || !fullname) {
    return res.status(400).json({
      success: false,
      message: "email ve fullname zorunludur",
    });
  }

  try {
    const data = await resend.emails.send({
      from: "KnightRehber <noreply@knightrehber.com>",
      to: email,
      subject: "Kayıt Başarılı!",
      html: `
        <h2>Merhaba ${fullname},</h2>
        <p>KnightRehber'e başarıyla kayıt oldun!</p>
        <p>Artık giriş yapabilirsin.</p>
        <br />
        <small>Bu mail Resend üzerinden gönderilmiştir.</small>
      `,
    });

    res.status(200).json({ success: true, data });
  } catch (error) {
    console.error("Mail hatası:", error);
    res.status(500).json({ success: false, error });
  }
});

// PORT
const PORT = process.env.PORT || 10000;
app.listen(PORT, () => {
  console.log("API çalışıyor:", PORT);
});
