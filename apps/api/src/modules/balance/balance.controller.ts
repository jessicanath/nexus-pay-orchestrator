import { Controller, Get, Post, Body, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags, ApiOperation } from '@nestjs/swagger';
import { BalanceService } from './balance.service';
import { TopUpDto, WithdrawDto } from '@nexus-pay/shared';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('balance')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('balance')
export class BalanceController {
  constructor(private readonly balanceService: BalanceService) {}

  @Get()
  @ApiOperation({ summary: 'Get current user balance' })
  getBalance(@CurrentUser() user: { id: string }) {
    return this.balanceService.getBalance(user.id);
  }

  @Post('topup')
  @ApiOperation({ summary: 'Initiate a top-up via Airtm' })
  topUp(@CurrentUser() user: { id: string }, @Body() dto: TopUpDto) {
    return this.balanceService.topUp(user.id, dto);
  }

  @Post('withdraw')
  @ApiOperation({ summary: 'Withdraw funds to Airtm account' })
  withdraw(@CurrentUser() user: { id: string }, @Body() dto: WithdrawDto) {
    return this.balanceService.withdraw(user.id, dto);
  }
}
