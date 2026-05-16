import { IsNumber, IsPositive, IsString, IsOptional, IsUUID, Min } from 'class-validator';
import { TransactionStatus, TransactionType } from '../enums';

export class TopUpDto {
  @IsNumber({ maxDecimalPlaces: 7 })
  @IsPositive()
  amount: number;

  /** Airtm account identifier of the sender */
  @IsString()
  airtmAccount: string;

  /** Client-supplied idempotency key */
  @IsString()
  @IsOptional()
  idempotencyKey?: string;
}

export class WithdrawDto {
  @IsNumber({ maxDecimalPlaces: 7 })
  @IsPositive()
  amount: number;

  /** Airtm account to receive funds */
  @IsString()
  airtmAccount: string;

  @IsString()
  @IsOptional()
  idempotencyKey?: string;
}

export class BalanceResponseDto {
  userId: string;
  available: number;
  reserved: number;
  currency: string;
  updatedAt: Date;
}

export class TransactionResponseDto {
  id: string;
  type: TransactionType;
  status: TransactionStatus;
  amount: number;
  currency: string;
  description: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export class PaginatedTransactionsDto {
  data: TransactionResponseDto[];
  total: number;
  page: number;
  limit: number;
}

export class PaginationQueryDto {
  @IsNumber()
  @Min(1)
  @IsOptional()
  page?: number = 1;

  @IsNumber()
  @Min(1)
  @IsOptional()
  limit?: number = 20;
}
