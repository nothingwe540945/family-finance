import { Module } from '@nestjs/common';
import { FamilyController } from './family.controller.js';
import { FamilyService } from './family.service.js';
import { PrismaModule } from '../../prisma/prisma.module.js';
import { AuthModule } from '../auth/auth.module.js';
import { RolesGuard } from '../../common/guards/roles.guard.js';

@Module({
  imports: [PrismaModule, AuthModule],
  controllers: [FamilyController],
  providers: [FamilyService, RolesGuard],
})
export class FamilyModule {}
