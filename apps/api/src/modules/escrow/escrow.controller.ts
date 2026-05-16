import { Controller, Post, Get, Body, Param, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags, ApiOperation } from '@nestjs/swagger';
import { EscrowService } from './escrow.service';
import { CreateEscrowDto, ReleaseEscrowDto, DisputeEscrowDto } from '@nexus-pay/shared';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('escrow')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('escrow')
export class EscrowController {
  constructor(private readonly escrowService: EscrowService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new escrow (buyer locks funds)' })
  create(@CurrentUser() user: { id: string }, @Body() dto: CreateEscrowDto) {
    return this.escrowService.create(user.id, dto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get escrow by ID' })
  findOne(@CurrentUser() user: { id: string }, @Param('id') id: string) {
    return this.escrowService.findOne(id, user.id);
  }

  @Post('release')
  @ApiOperation({ summary: 'Release escrow funds to seller' })
  release(@CurrentUser() user: { id: string }, @Body() dto: ReleaseEscrowDto) {
    return this.escrowService.release(user.id, dto);
  }

  @Post('dispute')
  @ApiOperation({ summary: 'Open a dispute on an escrow' })
  dispute(@CurrentUser() user: { id: string }, @Body() dto: DisputeEscrowDto) {
    return this.escrowService.dispute(user.id, dto);
  }
}
