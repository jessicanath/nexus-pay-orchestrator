export enum UserRole {
  BUYER = 'BUYER',
  SELLER = 'SELLER',
  ADMIN = 'ADMIN',
}

export enum TransactionType {
  TOPUP = 'TOPUP',
  PAYMENT = 'PAYMENT',
  WITHDRAWAL = 'WITHDRAWAL',
  ESCROW_LOCK = 'ESCROW_LOCK',
  ESCROW_RELEASE = 'ESCROW_RELEASE',
  ESCROW_DISPUTE = 'ESCROW_DISPUTE',
  FEE = 'FEE',
  REFUND = 'REFUND',
}

export enum TransactionStatus {
  PENDING = 'PENDING',
  PROCESSING = 'PROCESSING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  CANCELLED = 'CANCELLED',
}

export enum EscrowStatus {
  PENDING = 'PENDING',
  FUNDED = 'FUNDED',
  RELEASED = 'RELEASED',
  DISPUTED = 'DISPUTED',
  REFUNDED = 'REFUNDED',
  CANCELLED = 'CANCELLED',
}

export enum JobName {
  PROCESS_TOPUP = 'process-topup',
  PROCESS_WITHDRAWAL = 'process-withdrawal',
  PROCESS_ESCROW_RELEASE = 'process-escrow-release',
  SYNC_STELLAR_TX = 'sync-stellar-tx',
  SEND_NOTIFICATION = 'send-notification',
}

export enum QueueName {
  PAYMENTS = 'payments',
  NOTIFICATIONS = 'notifications',
  STELLAR = 'stellar',
}
