import { Injectable, Logger } from '@nestjs/common';
import { EmailService } from './email.service';
import type {
  RegistrationConfirmationData,
  AccountApprovalData,
  AccountRejectionData,
  BalanceAdjustmentData,
  PaymentConfirmationData,
} from './email.service';

interface EmailJob {
  id: string;
  type: 'registration' | 'approval' | 'rejection' | 'balance' | 'payment';
  data: any;
  attempts: number;
  maxAttempts: number;
  createdAt: Date;
  nextRetryAt: Date;
}

@Injectable()
export class EmailQueueService {
  private readonly logger = new Logger(EmailQueueService.name);
  private queue: EmailJob[] = [];
  private processing = false;
  private readonly MAX_ATTEMPTS = 3;
  private readonly RETRY_DELAYS = [5000, 15000, 60000]; // 5s, 15s, 60s

  constructor(private emailService: EmailService) {
    // Start processing queue
    this.startProcessing();
  }

  async queueRegistrationConfirmation(data: RegistrationConfirmationData): Promise<void> {
    this.addToQueue('registration', data);
  }

  async queueAccountApproval(data: AccountApprovalData): Promise<void> {
    this.addToQueue('approval', data);
  }

  async queueAccountRejection(data: AccountRejectionData): Promise<void> {
    this.addToQueue('rejection', data);
  }

  async queueBalanceAdjustment(data: BalanceAdjustmentData): Promise<void> {
    this.addToQueue('balance', data);
  }

  async queuePaymentConfirmation(data: PaymentConfirmationData): Promise<void> {
    this.addToQueue('payment', data);
  }

  private addToQueue(type: EmailJob['type'], data: any): void {
    const job: EmailJob = {
      id: `${type}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      type,
      data,
      attempts: 0,
      maxAttempts: this.MAX_ATTEMPTS,
      createdAt: new Date(),
      nextRetryAt: new Date(),
    };

    this.queue.push(job);
    this.logger.log(`Email job queued: ${job.id} (${type})`);
  }

  private startProcessing(): void {
    setInterval(() => {
      if (!this.processing && this.queue.length > 0) {
        this.processQueue();
      }
    }, 1000);
  }

  private async processQueue(): Promise<void> {
    if (this.processing || this.queue.length === 0) {
      return;
    }

    this.processing = true;

    try {
      const now = new Date();
      const jobsToProcess = this.queue.filter(job => job.nextRetryAt <= now);

      for (const job of jobsToProcess) {
        await this.processJob(job);
      }
    } finally {
      this.processing = false;
    }
  }

  private async processJob(job: EmailJob): Promise<void> {
    try {
      job.attempts++;
      this.logger.log(`Processing email job: ${job.id} (attempt ${job.attempts}/${job.maxAttempts})`);

      switch (job.type) {
        case 'registration':
          await this.emailService.sendRegistrationConfirmation(job.data);
          break;
        case 'approval':
          await this.emailService.sendAccountApproval(job.data);
          break;
        case 'rejection':
          await this.emailService.sendAccountRejection(job.data);
          break;
        case 'balance':
          await this.emailService.sendBalanceAdjustment(job.data);
          break;
        case 'payment':
          await this.emailService.sendPaymentConfirmation(job.data);
          break;
      }

      // Success - remove from queue
      this.removeFromQueue(job.id);
      this.logger.log(`Email job completed successfully: ${job.id}`);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      this.logger.error(`Email job failed: ${job.id} - ${errorMessage}`);

      if (job.attempts >= job.maxAttempts) {
        // Max attempts reached - remove from queue and log error
        this.removeFromQueue(job.id);
        this.logger.error(`Email job failed after ${job.maxAttempts} attempts: ${job.id}`);
      } else {
        // Schedule retry
        const retryDelay = this.RETRY_DELAYS[job.attempts - 1] ?? this.RETRY_DELAYS[this.RETRY_DELAYS.length - 1] ?? 60000;
        job.nextRetryAt = new Date(Date.now() + retryDelay);
        this.logger.log(`Email job will retry in ${retryDelay}ms: ${job.id}`);
      }
    }
  }

  private removeFromQueue(jobId: string): void {
    this.queue = this.queue.filter(job => job.id !== jobId);
  }

  // For monitoring/debugging
  getQueueStatus(): { pending: number; jobs: EmailJob[] } {
    return {
      pending: this.queue.length,
      jobs: this.queue.map(job => ({
        ...job,
        data: undefined, // Don't expose sensitive data
      })),
    };
  }
}
