import { Request, Response } from "express";
import { v4 as uuidv4 } from "uuid";
import { Job } from "../models/Job";
import { jobRepository } from "../repositories/JobRepository";
import { queueService } from "../services/QueueService";

export class UploadController {
  async upload(req: Request, res: Response): Promise<void> {
    try {
      if (!req.file) {
        res.status(400).json({ error: "No PDF file provided" });
        return;
      }

      const job: Job = {
        id: uuidv4(),
        fileName: req.file.originalname,
        status: "pending",
        extraction: null,
        validation: null,
        error: null,
        retryCount: 0,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      await jobRepository.create(job);
      await queueService.enqueue(job.id, req.file.buffer);

      res.status(202).json({ jobId: job.id, status: job.status });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Upload failed";
      res.status(500).json({ error: message });
    }
  }
}

export const uploadController = new UploadController();
