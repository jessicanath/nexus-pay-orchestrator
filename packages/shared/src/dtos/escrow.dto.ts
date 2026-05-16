import { IsNumber, IsPositive, IsString, IsOptional, IsUUID } from 'class-validator';
import { EscrowStatus } from '../enums';

export class CreateEscrowDto {
  /** Seller / service provider user ID */
  @IsUUID()
  sellerId: string;

  @IsNumber({ maxDecimalPlaces: 7 })
  @IsPositive()
  amount: number;

  @IsString()
  description: string;

  /** Optional: link to the marketplace order */
  @IsString()
  @IsOptional()
  orderId?: string;

  @IsString()
  @IsOptional()
  idempotencyKey?: string;
}

export class ReleaseEscrowDto {
  @IsUUID()
  escrowId: string;

  @IsString()
  @IsOptional()
  idempotencyKey?: string;
}

export class DisputeEscrowDto {
  @IsUUID()
  escrowId: string;

  @IsString()
  reason: string;
}

export class EscrowResponseDto {
  id: string;
  buyerId: string;
  sellerId: string;
  amount: number;
  currency: string;
  status: EscrowStatus;
  stellarContractId: string | null;
  stellarTxHash: string | null;
  description: string;
  orderId: string | null;
  createdAt: Date;
  updatedAt: Date;
}
