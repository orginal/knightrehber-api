import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { Resend } from "resend";   // ← Eksik olan import

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Resend client (sadece 1 kere)
const resend = new Resend(process.env.RESEND_API_KEY);

// ============================
//  GEÇİCİ ŞİFRE SIFIRLAMA KOD STORAGE
// ============================
const resetCodes = {};

// ============================
//  TEST ENDPOINT
// ============================
app.get("/", (req, res) => {
    res.send("KnightRehber API çalışıyor.");
});

// ============================
//  KAYIT OLUNCA MAIL GÖNDERME
// ============================
app.post("/send-register-mail", async (req, res) => {
    const { email, fullname } = req.body;

    try {
        const data = await resend.emails.send({
            from: "KnightRehber <noreply@knightrehber.com>",
            to: email,
            subject: "Kayıt Başarılı!",
            html: `
                <h2>Merhaba ${fullname},</h2>
                <p>KnightRehber'e başarıyla kayıt oldun!</p>
                <p>Artık giriş yapabilirsin.</p>
                <br/>
                <small>Bu mail Resend üzerinden gönderilmiştir.</small>
            `
        });

        res.status(200).json({ success: true, data });
    } catch (error) {
        console.error("Mail hatası:", error);
        res.status(500).json({ success: false, error });
    }
});

// ============================
//  ŞİFREMİ UNUTTUM — 6 HANELİ KOD GÖNDER
// ============================
app.post("/send-reset-code", async (req, res) => {
    const { email } = req.body;

    // 6 haneli kod üret
    const code = Math.floor(100000 + Math.random() * 900000).toString();

    // 5 dakika geçerlilik
    resetCodes[email] = {
        code,
        expires: Date.now() + 5 * 60 * 1000
    };

    try {
        await resend.emails.send({
            from: "KnightRehber <noreply@knightrehber.com>",
            to: email,
            subject: "Şifre Sıfırlama Kodun",
            html: `
                <h2>Şifre Sıfırlama Kodu</h2>
                <p>Kodun: <b>${code}</b></p>
                <p>Bu kod 5 dakika geçerlidir.</p>
            `
        });

        res.json({ success: true });

    } catch (error) {
        console.error("Mail hatası:", error);
        res.status(500).json({ success: false });
    }
});

// ============================
//  SIFIRLAMA KODU DOĞRULA + YENİ ŞİFRE
// ============================
app.post("/verify-reset-code", (req, res) => {
    const { email, code, newPassword } = req.body;

    const record = resetCodes[email];

    if (!record) {
        return res.status(400).json({ success: false, msg: "Kod bulunamadı." });
    }

    if (record.expires < Date.now()) {
        return res.status(400).json({ success: false, msg: "Kodun süresi dolmuş." });
    }

    if (record.code !== code) {
        return res.status(400).json({ success: false, msg: "Kod yanlış." });
    }

    // Buraya veritabanına yeni şifre kaydedilecek (DB eklenince)
    delete resetCodes[email];

    res.json({ success: true, msg: "Kod doğrulandı. Yeni şifre kaydedildi (simülasyon)." });
});

// ============================
//  PORT
// ============================
const PORT = process.env.PORT || 10000;

app.listen(PORT, () => {
    console.log("API çalışıyor:", PORT);
});
