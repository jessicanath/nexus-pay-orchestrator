import axios, { AxiosInstance, AxiosRequestConfig } from 'axios';
import type {
  LoginDto,
  RegisterDto,
  AuthResponseDto,
  TopUpDto,
  WithdrawDto,
  BalanceResponseDto,
  PaginatedTransactionsDto,
  CreateEscrowDto,
  ReleaseEscrowDto,
  DisputeEscrowDto,
  EscrowResponseDto,
} from '@nexus-pay/shared';

export interface NexusPayClientConfig {
  baseURL: string;
  apiKey?: string;
  timeout?: number;
}

export class NexusPayClient {
  private readonly http: AxiosInstance;

  constructor(config: NexusPayClientConfig) {
    this.http = axios.create({
      baseURL: config.baseURL,
      timeout: config.timeout ?? 30_000,
      headers: {
        'Content-Type': 'application/json',
        ...(config.apiKey ? { Authorization: `Bearer ${config.apiKey}` } : {}),
      },
    });
  }

  /** Set or update the bearer token (e.g. after login) */
  setToken(token: string): void {
    this.http.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  }

  // ── Auth ──────────────────────────────────────────────────────────────────

  async register(dto: RegisterDto): Promise<AuthResponseDto> {
    const { data } = await this.http.post<AuthResponseDto>('/auth/register', dto);
    this.setToken(data.accessToken);
    return data;
  }

  async login(dto: LoginDto): Promise<AuthResponseDto> {
    const { data } = await this.http.post<AuthResponseDto>('/auth/login', dto);
    this.setToken(data.accessToken);
    return data;
  }

  // ── Balance ───────────────────────────────────────────────────────────────

  async getBalance(): Promise<BalanceResponseDto> {
    const { data } = await this.http.get<BalanceResponseDto>('/balance');
    return data;
  }

  async topUp(dto: TopUpDto): Promise<{ transactionId: string }> {
    const { data } = await this.http.post('/balance/topup', dto);
    return data;
  }

  async withdraw(dto: WithdrawDto): Promise<{ transactionId: string }> {
    const { data } = await this.http.post('/balance/withdraw', dto);
    return data;
  }

  async getTransactions(page = 1, limit = 20): Promise<PaginatedTransactionsDto> {
    const { data } = await this.http.get<PaginatedTransactionsDto>('/transactions', {
      params: { page, limit },
    });
    return data;
  }

  // ── Escrow ────────────────────────────────────────────────────────────────

  async createEscrow(dto: CreateEscrowDto): Promise<EscrowResponseDto> {
    const { data } = await this.http.post<EscrowResponseDto>('/escrow', dto);
    return data;
  }

  async getEscrow(escrowId: string): Promise<EscrowResponseDto> {
    const { data } = await this.http.get<EscrowResponseDto>(`/escrow/${escrowId}`);
    return data;
  }

  async releaseEscrow(dto: ReleaseEscrowDto): Promise<EscrowResponseDto> {
    const { data } = await this.http.post<EscrowResponseDto>('/escrow/release', dto);
    return data;
  }

  async disputeEscrow(dto: DisputeEscrowDto): Promise<EscrowResponseDto> {
    const { data } = await this.http.post<EscrowResponseDto>('/escrow/dispute', dto);
    return data;
  }
}
