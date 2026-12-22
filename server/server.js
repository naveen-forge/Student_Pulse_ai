import express from "express";
import dotenv from "dotenv";
import path from "path";
import fs from "fs";
import zlib from "zlib";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, "..", ".env") });

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || "";

function readRgbaPngForPdf(filePath) {
  const png = fs.readFileSync(filePath);
  if (png.toString("ascii", 1, 4) !== "PNG" || png[24] !== 8 || png[25] !== 6) throw new Error("Logo must be an 8-bit RGBA PNG");
  const width = png.readUInt32BE(16), height = png.readUInt32BE(20), idat = [];
  for (let offset = 8; offset < png.length;) {
    const length = png.readUInt32BE(offset), type = png.toString("ascii", offset + 4, offset + 8);
    if (type === "IDAT") idat.push(png.subarray(offset + 8, offset + 8 + length));
    offset += length + 12;
  }
  const raw = zlib.inflateSync(Buffer.concat(idat)), rowBytes = width * 4, rgba = Buffer.alloc(rowBytes * height);
  let source = 0;
  for (let y = 0; y < height; y++) {
    const filter = raw[source++], row = rgba.subarray(y * rowBytes, (y + 1) * rowBytes), previous = y ? rgba.subarray((y - 1) * rowBytes, y * rowBytes) : null;
    for (let x = 0; x < rowBytes; x++) {
      const value = raw[source++], left = x >= 4 ? row[x - 4] : 0, up = previous ? previous[x] : 0, upLeft = previous && x >= 4 ? previous[x - 4] : 0;
      if (filter === 0) row[x] = value;
      else if (filter === 1) row[x] = (value + left) & 255;
      else if (filter === 2) row[x] = (value + up) & 255;
      else if (filter === 3) row[x] = (value + Math.floor((left + up) / 2)) & 255;
      else if (filter === 4) { const p = left + up - upLeft, pa = Math.abs(p - left), pb = Math.abs(p - up), pc = Math.abs(p - upLeft); row[x] = (value + (pa <= pb && pa <= pc ? left : pb <= pc ? up : upLeft)) & 255; }
      else throw new Error("Unsupported PNG filter");
    }
  }
  const rgb = Buffer.alloc(width * height * 3), alpha = Buffer.alloc(width * height);
  for (let sourceIndex = 0, rgbIndex = 0, alphaIndex = 0; sourceIndex < rgba.length; sourceIndex += 4) { rgb[rgbIndex++] = rgba[sourceIndex]; rgb[rgbIndex++] = rgba[sourceIndex + 1]; rgb[rgbIndex++] = rgba[sourceIndex + 2]; alpha[alphaIndex++] = rgba[sourceIndex + 3]; }
  return { width, height, rgb: zlib.deflateSync(rgb), alpha: zlib.deflateSync(alpha) };
}

const PDF_LOGO = readRgbaPngForPdf(path.join(__dirname, "..", "public", "assets", "studentpulse-ai-logo.png"));
const PDF_SIGNATURE = readRgbaPngForPdf(path.join(__dirname, "..", "public", "assets", "signature-lorem-ipsum.png"));

function pdfSafe(value, maxLength = 100) {
  return String(value ?? "").normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\x20-\x7E]/g, " ").replace(/[()\\]/g, "\\$&").trim().slice(0, maxLength);
}

function makeCertificatePdf(certificate) {
  const name = pdfSafe(certificate.recipient, 70) || "Student";
  const roll = pdfSafe(certificate.roll, 45) || "Not provided";
  const role = pdfSafe(certificate.roleTitle, 70) || "Career Readiness";
  const id = pdfSafe(certificate.certId, 50);
  const issuedAt = pdfSafe(certificate.issuedAt, 20);
  const score = Math.max(0, Math.min(100, Number(certificate.score) || 0));
  const verified = Math.max(0, Math.floor(Number(certificate.verifiedCount) || 0));
  const centered = (text, y, font, size, color, center = 421) => `${color} rg\nBT /${font} ${size} Tf 1 0 0 1 ${Math.max(40, center - text.length * size * 0.25).toFixed(1)} ${y} Tm (${text}) Tj ET`;
  const left = (text, x, y, font, size, color) => `${color} rg\nBT /${font} ${size} Tf 1 0 0 1 ${x} ${y} Tm (${text}) Tj ET`;
  const content = [
    "1 1 1 rg 0 0 842 595 re f", "q /GS1 gs", centered("SPAi", 260, "F2", 112, "0.18 0.42 0.78", 421), "Q", "0.62 0.64 0.67 RG 1 w 10 10 822 575 re S", "0.74 0.75 0.77 RG 0.7 w 18 18 806 559 re S", "q 260 0 0 173 78 398 cm /Logo Do Q",
    "0.92 0.93 0.96 rg 562 218 m 762 218 l 762 575 l 662 135 l 562 575 l h f", "0.75 0.76 0.79 RG 1 w 562 218 m 762 218 l 762 575 l 662 135 l 562 575 l h S",
    left("This is to certify that", 80, 390, "F1", 11, "0.35 0.36 0.38"), left(name, 80, 346, "F3", 28, "0.16 0.17 0.19"), left("has successfully completed the StudentPulse AI career-readiness review", 80, 313, "F1", 10, "0.35 0.36 0.38"), left(role, 80, 280, "F1", 15, "0.18 0.19 0.22"), left("with evidence-backed skills mapped to the selected career track.", 80, 252, "F1", 9, "0.45 0.46 0.49"),
    left("Student ID: " + roll, 80, 222, "F1", 10, "0.35 0.36 0.38"), left(`Readiness Index: ${score}%     Verified Skills: ${verified}`, 80, 200, "F2", 10, "0.18 0.42 0.78"),
    "0.22 0.23 0.25 RG 0.7 w 80 112 m 250 112 l S", "q 170 0 0 57 80 112 cm /Signature Do Q", left("StudentPulse AI", 80, 93, "F3", 13, "0.17 0.18 0.20"), left("Career Readiness Platform", 80, 78, "F1", 8, "0.40 0.41 0.44"),
    centered("COURSE", 530, "F2", 12, "0.20 0.21 0.24", 662), centered("CERTIFICATE", 512, "F2", 12, "0.20 0.21 0.24", 662),
    "0.27 0.29 0.33 RG [1.5 2.5] 0 d 1.4 w 720 330 m 720 362 694 388 662 388 c 630 388 604 362 604 330 c 604 298 630 272 662 272 c 694 272 720 298 720 330 c S [] 0 d", "0.27 0.29 0.33 RG 1 w 712 330 m 712 357.6 689.6 380 662 380 c 634.4 380 612 357.6 612 330 c 612 302.4 634.4 280 662 280 c 689.6 280 712 302.4 712 330 c S",
    centered("EDUCATION FOR EVERYONE", 354, "F1", 5.5, "0.27 0.29 0.33", 662), centered("SPAi", 323, "F2", 21, "0.18 0.42 0.78", 662), centered("COURSE CERTIFICATE", 299, "F1", 5.5, "0.27 0.29 0.33", 662),
    centered(`Issued: ${issuedAt}     Credential ID: ${id}`, 42, "F1", 7, "0.40 0.41 0.44", 421)
  ].join("\n");
  const objects = ["<< /Type /Catalog /Pages 2 0 R >>", "<< /Type /Pages /Kids [3 0 R] /Count 1 >>", "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 842 595] /Resources << /Font << /F1 5 0 R /F2 6 0 R /F3 7 0 R >> /XObject << /Logo 8 0 R /Signature 10 0 R >> /ExtGState << /GS1 12 0 R >> >> /Contents 4 0 R >>", `<< /Length ${Buffer.byteLength(content, "ascii")} >>\nstream\n${content}\nendstream`, "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>", "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>", "<< /Type /Font /Subtype /Type1 /BaseFont /Times-Italic >>", `<< /Type /XObject /Subtype /Image /Width ${PDF_LOGO.width} /Height ${PDF_LOGO.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /FlateDecode /SMask 9 0 R /Length ${PDF_LOGO.rgb.length} >>\nstream\n${PDF_LOGO.rgb.toString("binary")}\nendstream`, `<< /Type /XObject /Subtype /Image /Width ${PDF_LOGO.width} /Height ${PDF_LOGO.height} /ColorSpace /DeviceGray /BitsPerComponent 8 /Filter /FlateDecode /Length ${PDF_LOGO.alpha.length} >>\nstream\n${PDF_LOGO.alpha.toString("binary")}\nendstream`, `<< /Type /XObject /Subtype /Image /Width ${PDF_SIGNATURE.width} /Height ${PDF_SIGNATURE.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /FlateDecode /SMask 11 0 R /Length ${PDF_SIGNATURE.rgb.length} >>\nstream\n${PDF_SIGNATURE.rgb.toString("binary")}\nendstream`, `<< /Type /XObject /Subtype /Image /Width ${PDF_SIGNATURE.width} /Height ${PDF_SIGNATURE.height} /ColorSpace /DeviceGray /BitsPerComponent 8 /Filter /FlateDecode /Length ${PDF_SIGNATURE.alpha.length} >>\nstream\n${PDF_SIGNATURE.alpha.toString("binary")}\nendstream`, "<< /Type /ExtGState /ca 0.05 /CA 0.05 >>"];
  let pdf = "%PDF-1.4\n%\xE2\xE3\xCF\xD3\n"; const offsets = [0];
  objects.forEach((object, index) => { offsets.push(Buffer.byteLength(pdf, "binary")); pdf += `${index + 1} 0 obj\n${object}\nendobj\n`; });
  const xref = Buffer.byteLength(pdf, "binary"); pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`; offsets.slice(1).forEach(offset => { pdf += `${String(offset).padStart(10, "0")} 00000 n \n`; });
  return Buffer.from(`${pdf}trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`, "binary");
}

app.use(express.json({ limit: "2mb" }));
app.use(express.static(path.join(__dirname, "..", "public")));

app.get("/api/health", (_req, res) => {
  res.json({
    status: "healthy",
    service: "StudentPulse AI Express Server",
    geminiConfigured: Boolean(GEMINI_API_KEY),
    timestamp: new Date().toISOString()
  });
});

app.post("/api/certificates", (req, res) => {
  const certificate = req.body || {};
  if (!pdfSafe(certificate.certId) || !pdfSafe(certificate.recipient)) return res.status(400).json({ error: "certId and recipient are required" });
  const pdf = makeCertificatePdf(certificate);
  res.set({ "Content-Type": "application/pdf", "Content-Disposition": `attachment; filename="${pdfSafe(certificate.certId, 50)}.pdf"`, "Content-Length": pdf.length, "Cache-Control": "no-store" });
  res.status(201).send(pdf);
});

app.post("/api/gemini", async (req, res) => {
  try {
    if (!GEMINI_API_KEY) {
      return res.status(400).json({ error: "GEMINI_API_KEY is missing in .env" });
    }
    const { prompt, systemInstruction, useSearch, generationConfig } = req.body || {};
    if (!prompt || !String(prompt).trim()) {
      return res.status(400).json({ error: "prompt is required" });
    }
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(GEMINI_API_KEY)}`;

    const payload = {
      contents: [{ parts: [{ text: String(prompt || "") }] }],
      generationConfig: {
        temperature: 0.15,
        topP: 0.85,
        ...(generationConfig && typeof generationConfig === "object" ? generationConfig : {})
      }
    };
    if (systemInstruction) {
      payload.systemInstruction = { parts: [{ text: String(systemInstruction) }] };
    }
    if (useSearch) {
      payload.tools = [{ google_search: {} }];
    }

    const upstream = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const data = await upstream.json();
    if (!upstream.ok) {
      return res.status(upstream.status).json({ error: data?.error?.message || "Gemini upstream error", raw: data });
    }
    const text = (data?.candidates?.[0]?.content?.parts || []).map(p => p?.text || "").join("").trim();
    res.json({ text, raw: data });
  } catch (err) {
    res.status(500).json({ error: err?.message || "Internal server error" });
  }
});

app.get("*", (_req, res) => {
  res.sendFile(path.join(__dirname, "..", "public", "index.html"));
});

app.listen(PORT, () => {
  console.log(`StudentPulse AI running on http://localhost:${PORT}`);
});
  
