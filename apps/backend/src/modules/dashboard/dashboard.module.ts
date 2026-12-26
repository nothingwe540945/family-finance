import { Module } from '@nestjs/common';
import { PrismaModule } from '../../prisma/prisma.module.js';
import { AuthModule } from '../auth/auth.module.js';
import { ReservationsModule } from '../reservations/reservations.module.js';
import { SavingsModule } from '../savings/savings.module.js';
import { DashboardController } from './dashboard.controller.js';
import { DashboardService } from './dashboard.service.js';

@Module({
  imports: [PrismaModule, AuthModule, ReservationsModule, SavingsModule],
  controllers: [DashboardController],
  providers: [DashboardService],
})
export class DashboardModule {}
