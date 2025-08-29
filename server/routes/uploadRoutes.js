import express from "express";
import multer from "multer";
import xlsx from "xlsx";
import fs from "fs";
import path from "path";

import authMiddleware from "../middleware/authMiddleware.js";
import DistributedList from "../models/DistributedList.js";
import User from "../models/User.js";

const router = express.Router();
const upload = multer({ dest: "uploads/" });

// 🔹 Normalize header names
function normalizeHeader(header) {
  return header.replace(/\s+/g, "").toLowerCase();
}

router.post("/", authMiddleware, upload.single("file"), async (req, res) => {
  try {
    if (!req.user || req.user.role !== "admin") {
      return res.status(403).json({ msg: "Access denied" });
    }

    if (!req.file) {
      return res.status(400).json({ msg: "No file uploaded" });
    }

    const filePath = path.join(process.cwd(), req.file.path);
    const ext = path.extname(req.file.originalname).toLowerCase();
    let rows = [];

    // CSV handling
    if (ext === ".csv") {
      const fileContent = fs.readFileSync(filePath, "utf-8");
      const lines = fileContent.split(/\r?\n/).filter(Boolean);

      let headers = lines[0].split(",").map(h => normalizeHeader(h));

      if (!headers.includes("firstname") || !headers.includes("phone")) {
        return res
          .status(400)
          .json({ msg: "CSV must include FirstName and Phone columns" });
      }

      for (let i = 1; i < lines.length; i++) {
        const cols = lines[i].split(",");
        const mappedRow = {};
        headers.forEach((h, idx) => (mappedRow[h] = cols[idx]?.trim()));

        const firstName = mappedRow.firstname;
        const phone = mappedRow.phone;
        const notes = mappedRow.notes || "";

        if (!firstName || !phone) {
          return res.status(400).json({
            msg: `Row ${i + 1} is missing FirstName or Phone`,
          });
        }

        rows.push({ firstName, phone, notes });
      }
    }

    // XLSX handling
    else if (ext === ".xlsx" || ext === ".xls") {
      const workbook = xlsx.readFile(filePath);
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      let jsonRows = xlsx.utils.sheet_to_json(sheet, { defval: "" });

      for (let i = 0; i < jsonRows.length; i++) {
        const row = jsonRows[i];
        // Normalize keys
        const normalized = {};
        Object.keys(row).forEach(
          key => (normalized[normalizeHeader(key)] = row[key])
        );

        if (!normalized.firstname || !normalized.phone) {
          return res
            .status(400)
            .json({ msg: `Row ${i + 2} is missing FirstName or Phone` });
        }

        rows.push({
          firstName: normalized.firstname,
          phone: normalized.phone,
          notes: normalized.notes || "",
        });
      }
    } else {
      return res.status(400).json({ msg: "Only CSV/XLSX/XLS files allowed" });
    }

    // Assign to agents
    const agents = await User.find({ role: "agent" });
    if (agents.length < 1) {
      return res.status(400).json({ msg: "No agents available" });
    }

    const distributedData = {};
    agents.forEach(agent => (distributedData[agent._id] = []));
    rows.forEach((row, idx) => {
      const agent = agents[idx % agents.length];
      distributedData[agent._id].push(row);
    });

    // Save to DB
    for (let agentId of Object.keys(distributedData)) {
      await DistributedList.create({
        agentId,
        items: distributedData[agentId],
      });
    }

    fs.unlinkSync(filePath); // cleanup

    res.json({ msg: "File uploaded & distributed successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: "Server error" });
  }
});

router.get('/', authMiddleware, async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'admin') {
      return res.status(403).json({ msg: 'Access denied' });
    }

    const lists = await DistributedList.find().populate('agentId', 'name email');
    res.json(lists);
  } catch (error) {
    res.status(500).json({ msg: 'Server error' });
  }
});

export default router