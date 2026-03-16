import { Job } from "../models/Job";
import { jobRepository } from "../repositories/JobRepository";
import { pdfExtractorService } from "./PdfExtractorService";
import { fieldExtractionService } from "./FieldExtractionService";
import { validationService } from "./ValidationService";

const MAX_RETRIES = 3;

class PipelineService {
  async process(jobId: string, pdfBuffer: Buffer): Promise<Job> {
    const job = await jobRepository.findById(jobId);
    if (!job) throw new Error(`Job ${jobId} not found`);

    try {
      job.status = "extracting";
      job.updatedAt = new Date();
      await jobRepository.update(job);

      const text = await pdfExtractorService.extractText(pdfBuffer);

      job.extraction = fieldExtractionService.extract(text);

      job.status = "validating";
      job.updatedAt = new Date();
      await jobRepository.update(job);

      job.validation = validationService.validate(job.extraction);

      if (job.validation.valid) {
        job.status = "completed";
      } else {
        job.status = "failed";
        job.error = job.validation.errors
          .map((e) => `${e.field}: ${e.message}`)
          .join("; ");
      }

      job.updatedAt = new Date();
      return await jobRepository.update(job);
    } catch (err) {
      return this.handleFailure(job, err);
    }
  }

  private async handleFailure(job: Job, err: unknown): Promise<Job> {
    job.retryCount += 1;
    job.error = err instanceof Error ? err.message : String(err);

    if (job.retryCount >= MAX_RETRIES) {
      job.status = "dead-letter";
    } else {
      job.status = "failed";
    }

    job.updatedAt = new Date();
    return await jobRepository.update(job);
  }
}

export const pipelineService = new PipelineService();
