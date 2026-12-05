import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import type { JwtPayload } from '../../common/types/jwt-payload.interface.js';
import { FamilyService } from './family.service.js';
import { RolesGuard } from '../../common/guards/roles.guard.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import { CreateInvitationDto } from '../../common/dto/create-invitation.dto.js';
import { AcceptInvitationDto } from '../../common/dto/accept-token.dto.js';

@Controller('family')
export class FamilyController {
  constructor(private readonly familyService: FamilyService) {}

  @UseGuards(JwtAuthGuard)
  @Get()
  getFamily(@CurrentUser() user: JwtPayload) {
    return this.familyService.getFamily(user.familyId);
  }

  @UseGuards(JwtAuthGuard)
  @Get('members')
  getMembers(@CurrentUser() user: JwtPayload) {
    return this.familyService.getMembers(user.familyId);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Post('members/invitation')
  createInvitation(
    @CurrentUser() user: JwtPayload,
    @Body() data: CreateInvitationDto,
  ) {
    return this.familyService.createInvitation(
      data.email,
      user.familyId,
      user.sub,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Post('invitations/accept')
  acceptInvitation(
    @CurrentUser() user: JwtPayload,
    @Body() data: AcceptInvitationDto,
  ) {
    return this.familyService.acceptInvitation(data.token, user.sub);
  }
}
