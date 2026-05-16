import { Controller, Post, Body, Headers, RawBodyRequest, Req, HttpCode } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { Request } from 'express';
import { WebhooksService } from './webhooks.service';
import { Public } from '../../common/decorators/public.decorator';

@ApiTags('webhooks')
@Controller('webhooks')
export class WebhooksController {
  constructor(private readonly webhooksService: WebhooksService) {}

  @Public()
  @Post('airtm')
  @HttpCode(200)
  @ApiOperation({ summary: 'Airtm payment webhook' })
  airtm(
    @Headers('x-airtm-signature') signature: string,
    @Req() req: RawBodyRequest<Request>,
    @Body() body: Record<string, unknown>,
  ) {
    const raw = req.rawBody?.toString() ?? JSON.stringify(body);
    this.webhooksService.verifyAirtmSignature(raw, signature);
    return this.webhooksService.handleAirtmEvent(body);
  }

  @Public()
  @Post('trustless-work')
  @HttpCode(200)
  @ApiOperation({ summary: 'Trustless Work escrow webhook' })
  trustlessWork(
    @Headers('x-tw-signature') signature: string,
    @Req() req: RawBodyRequest<Request>,
    @Body() body: Record<string, unknown>,
  ) {
    const raw = req.rawBody?.toString() ?? JSON.stringify(body);
    this.webhooksService.verifyTrustlessWorkSignature(raw, signature);
    return this.webhooksService.handleTrustlessWorkEvent(body);
  }
}
