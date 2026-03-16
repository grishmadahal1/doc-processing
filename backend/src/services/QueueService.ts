import Bull from "bull";
import { pipelineService } from "./PipelineService";

interface DeadLetterEntry {
  jobId: string;
  error: string;
  timestamp: Date;
}

class BullQueueService {
  private readonly processingQueue: Bull.Queue;
  private readonly deadLetterQueue: Bull.Queue;

  constructor(redisUrl: string) {
    this.processingQueue = new Bull("document-processing", redisUrl, {
      defaultJobOptions: {
        attempts: 3,
        backoff: { type: "exponential", delay: 2000 },
        removeOnComplete: true,
      },
    });

    this.deadLetterQueue = new Bull("dead-letter", redisUrl);
  }

  async enqueue(jobId: string, pdfBuffer: Buffer): Promise<void> {
    await this.processingQueue.add({
      jobId,
      pdfBase64: pdfBuffer.toString("base64"),
    });
  }

  async enqueueDeadLetter(jobId: string, error: string): Promise<void> {
    await this.deadLetterQueue.add({ jobId, error, timestamp: new Date() });
  }

  start(): void {
    this.processingQueue.process(async (bullJob) => {
      const { jobId, pdfBase64 } = bullJob.data;
      const pdfBuffer = Buffer.from(pdfBase64, "base64");
      const result = await pipelineService.process(jobId, pdfBuffer);

      if (result.status === "dead-letter") {
        await this.enqueueDeadLetter(
          jobId,
          result.error || "Max retries exceeded"
        );
      }

      return result;
    });

    this.processingQueue.on("failed", (job, err) => {
      console.error(`Job ${job.data.jobId} failed:`, err.message);
    });
  }

  async close(): Promise<void> {
    await this.processingQueue.close();
    await this.deadLetterQueue.close();
  }
}

class InProcessQueueService {
  private readonly deadLetters: DeadLetterEntry[] = [];

  async enqueue(jobId: string, pdfBuffer: Buffer): Promise<void> {
    setImmediate(async () => {
      try {
        const result = await pipelineService.process(jobId, pdfBuffer);
        if (result.status === "dead-letter") {
          await this.enqueueDeadLetter(
            jobId,
            result.error || "Max retries exceeded"
          );
        }
      } catch (err) {
        console.error(`InProcessQueue: Job ${jobId} failed:`, err);
      }
    });
  }

  async enqueueDeadLetter(jobId: string, error: string): Promise<void> {
    this.deadLetters.push({ jobId, error, timestamp: new Date() });
    console.warn(`Dead-letter: Job ${jobId} — ${error}`);
  }

  start(): void {}
  async close(): Promise<void> {}
}

export type QueueService = BullQueueService | InProcessQueueService;

function createQueueService(): QueueService {
  const redisUrl = process.env.REDIS_URL;
  if (redisUrl) {
    return new BullQueueService(redisUrl);
  }
  return new InProcessQueueService();
}

export const queueService = createQueueService();
queueService.start();
