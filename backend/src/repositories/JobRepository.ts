import { Job } from "../models/Job";

class JobRepository {
  private readonly jobs = new Map<string, Job>();

  async create(job: Job): Promise<Job> {
    this.jobs.set(job.id, { ...job });
    return { ...job };
  }

  async findById(id: string): Promise<Job | null> {
    const job = this.jobs.get(id);
    return job ? { ...job } : null;
  }

  async update(job: Job): Promise<Job> {
    if (!this.jobs.has(job.id)) {
      throw new Error(`Job ${job.id} not found`);
    }
    this.jobs.set(job.id, { ...job });
    return { ...job };
  }

  async findAll(): Promise<Job[]> {
    return Array.from(this.jobs.values()).map((j) => ({ ...j }));
  }
}

export const jobRepository = new JobRepository();
