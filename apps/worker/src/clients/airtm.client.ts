import axios, { AxiosInstance } from 'axios';

export interface AirtmTopUpPayload {
  transactionId: string;
  amount: number;
  airtmAccount: string;
}

export interface AirtmWithdrawPayload {
  transactionId: string;
  amount: number;
  airtmAccount: string;
}

export class AirtmClient {
  private readonly http: AxiosInstance;

  constructor() {
    this.http = axios.create({
      baseURL: process.env.AIRTM_API_URL ?? 'https://api.airtm.com/v1',
      headers: {
        'X-App-Id': process.env.AIRTM_APP_ID ?? '',
        'X-App-Secret': process.env.AIRTM_APP_SECRET ?? '',
        'Content-Type': 'application/json',
      },
      timeout: 30_000,
    });
  }

  async initiateTopUp(payload: AirtmTopUpPayload): Promise<{ externalId: string }> {
    const { data } = await this.http.post('/topups', payload);
    return data;
  }

  async initiateWithdrawal(payload: AirtmWithdrawPayload): Promise<{ externalId: string }> {
    const { data } = await this.http.post('/withdrawals', payload);
    return data;
  }
}
