import axios, { AxiosInstance } from 'axios';

export interface CreateEscrowPayload {
  buyerStellarAddress: string;
  sellerStellarAddress: string;
  amount: string; // in USDC
  description: string;
  orderId?: string;
}

export interface ReleaseEscrowPayload {
  contractId: string;
  signerSecret: string;
}

export class TrustlessWorkClient {
  private readonly http: AxiosInstance;

  constructor() {
    this.http = axios.create({
      baseURL: process.env.TRUSTLESS_WORK_API_URL ?? 'https://api.trustlesswork.com/v1',
      headers: {
        Authorization: `Bearer ${process.env.TRUSTLESS_WORK_API_KEY ?? ''}`,
        'Content-Type': 'application/json',
      },
      timeout: 60_000,
    });
  }

  async createEscrow(payload: CreateEscrowPayload): Promise<{ contractId: string; txHash: string }> {
    const { data } = await this.http.post('/escrow', payload);
    return data;
  }

  async releaseEscrow(payload: ReleaseEscrowPayload): Promise<{ txHash: string }> {
    const { data } = await this.http.post('/escrow/release', payload);
    return data;
  }

  async getEscrow(contractId: string): Promise<{ status: string; amount: string }> {
    const { data } = await this.http.get(`/escrow/${contractId}`);
    return data;
  }
}
