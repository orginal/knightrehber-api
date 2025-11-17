const express = require("express");
const cors = require("cors");
const sendMail = require("./sendMail");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("KnightRehber API Çalışıyor ✔️");
});

app.post("/send-mail", async (req, res) => {
  const { email, subject, message } = req.body;

  const result = await sendMail(email, subject, message);
  res.json(result);
});

const port = process.env.PORT || 5000;
app.listen(port, () => {
  console.log("API çalışıyor:", port);
});
