import express from "express";
import cors from "cors";
import multer from "multer";
import { uploadController } from "./controllers/UploadController";
import { jobController } from "./controllers/JobController";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype !== "application/pdf") {
      cb(new Error("Only PDF files are allowed"));
      return;
    }
    cb(null, true);
  },
});

const app = express();

app.use(cors());
app.use(express.json());

app.post("/api/upload", upload.single("file"), (req, res) => {
  uploadController.upload(req, res);
});
app.get("/api/jobs/:id", (req, res) => {
  jobController.getById(req, res);
});
app.get("/api/jobs", (req, res) => {
  jobController.getAll(req, res);
});

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

export { app };
