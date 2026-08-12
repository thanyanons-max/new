import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "10mb" }));

  // API Routes
  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", app: "School Vehicle Booking System" });
  });

  // Gemini AI endpoint for smart trip objectives and fuel/distance estimation
  app.post("/api/ai/estimate", async (req, res) => {
    try {
      const { origin, destination, purpose, vehicleType } = req.body;
      const apiKey = process.env.GEMINI_API_KEY;

      if (!apiKey) {
        return res.status(200).json({
          success: false,
          error: "GEMINI_API_KEY is not configured",
          fallback: {
            estimatedKm: 150,
            estimatedFuelLiters: 15,
            estimatedFuelCost: 480,
            enhancedPurpose: purpose || "ปฏิบัติราชการตามได้รับมอบหมาย",
            suggestedRoute: `จาก ${origin || 'โรงเรียน'} ไปยัง ${destination || 'จุดหมาย'} ผ่านทางหลวงสายหลัก`,
          },
        });
      }

      const ai = new GoogleGenAI({ apiKey });
      const prompt = `คุณคือผู้ช่วย AI ของระบบจองรถราชการโรงเรียน
โปรดประเมินการเดินทางและช่วยเขียนข้อความบันทึกราชการภาษาไทยที่เป็นทางการ:
- ต้นทาง: ${origin || 'โรงเรียน'}
- ปลายทาง: ${destination || 'กรุงเทพมหานคร'}
- วัตถุประสงค์สั้นๆ: ${purpose || 'ปฏิบัติราชการ'}
- ประเภทรถ: ${vehicleType || 'รถตู้'}

โปรดตอบกลับเป็นรูปแบบ JSON แท้ๆ ดังนี้ (ไม่ต้องใส่ markdown backticks):
{
  "estimatedKm": <ระยะทางประมาณกิโลเมตรไป-กลับ เป็นตัวเลข>,
  "estimatedFuelLiters": <น้ำมันที่คาดว่าต้องใช้ประมาณลิตร เป็นตัวเลข>,
  "estimatedFuelCost": <ค่าครองชีพน้ำมันประมาณบาท เป็นตัวเลข>,
  "enhancedPurpose": "<ข้อความวัตถุประสงค์ราชการที่เรียบเรียงอย่างเป็นทางการและสละสลวย>",
  "suggestedRoute": "<เส้นทางแนะนำและข้อระวังการเดินทางสั้นๆ>"
}`;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
      });

      const text = response.text || "";
      const cleaned = text.replace(/```json/g, "").replace(/```/g, "").trim();
      let parsed = {};
      try {
        parsed = JSON.parse(cleaned);
      } catch (err) {
        parsed = {
          estimatedKm: 180,
          estimatedFuelLiters: 18,
          estimatedFuelCost: 580,
          enhancedPurpose: purpose,
          suggestedRoute: `เส้นทางจาก ${origin} ไปยัง ${destination}`,
        };
      }

      return res.json({ success: true, data: parsed });
    } catch (error: any) {
      console.error("AI Estimation Error:", error);
      return res.status(500).json({
        success: false,
        error: error?.message || "Internal Server Error",
      });
    }
  });

  // Vite middleware setup
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
