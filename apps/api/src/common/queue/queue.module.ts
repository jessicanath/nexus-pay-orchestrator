import { Global, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Queue } from 'bullmq';
import { QueueName } from '@nexus-pay/shared';

export const PAYMENTS_QUEUE = 'PAYMENTS_QUEUE';
export const NOTIFICATIONS_QUEUE = 'NOTIFICATIONS_QUEUE';
export const STELLAR_QUEUE = 'STELLAR_QUEUE';

function createQueue(name: string, configService: ConfigService): Queue {
  return new Queue(name, {
    connection: {
      host: configService.get<string>('app.redisHost'),
      port: configService.get<number>('app.redisPort'),
      password: configService.get<string>('app.redisPassword'),
    },
    defaultJobOptions: {
      attempts: 3,
      backoff: { type: 'exponential', delay: 1000 },
      removeOnComplete: 100,
      removeOnFail: 500,
    },
  });
}

@Global()
@Module({
  providers: [
    {
      provide: PAYMENTS_QUEUE,
      inject: [ConfigService],
      useFactory: (cs: ConfigService) => createQueue(QueueName.PAYMENTS, cs),
    },
    {
      provide: NOTIFICATIONS_QUEUE,
      inject: [ConfigService],
      useFactory: (cs: ConfigService) => createQueue(QueueName.NOTIFICATIONS, cs),
    },
    {
      provide: STELLAR_QUEUE,
      inject: [ConfigService],
      useFactory: (cs: ConfigService) => createQueue(QueueName.STELLAR, cs),
    },
  ],
  exports: [PAYMENTS_QUEUE, NOTIFICATIONS_QUEUE, STELLAR_QUEUE],
})
export class QueueModule {}
