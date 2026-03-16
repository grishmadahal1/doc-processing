import { Request, Response } from "express";
import { jobRepository } from "../repositories/JobRepository";

export class JobController {
  async getById(req: Request, res: Response): Promise<void> {
    try {
      const job = await jobRepository.findById(req.params.id);
      if (!job) {
        res.status(404).json({ error: "Job not found" });
        return;
      }
      res.json(job);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to fetch job";
      res.status(500).json({ error: message });
    }
  }

  async getAll(_req: Request, res: Response): Promise<void> {
    try {
      const jobs = await jobRepository.findAll();
      res.json(jobs);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to fetch jobs";
      res.status(500).json({ error: message });
    }
  }
}

export const jobController = new JobController();
