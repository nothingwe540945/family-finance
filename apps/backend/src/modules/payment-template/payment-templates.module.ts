import { Module } from '@nestjs/common';
import { PrismaModule } from '../../prisma/prisma.module.js';
import { AuthModule } from '../auth/auth.module.js';
import { PaymentTemplatesController } from './payment-templates.controller.js';
import { PaymentTemplatesService } from './payment-templates.service.js';

@Module({
  imports: [PrismaModule, AuthModule],
  controllers: [PaymentTemplatesController],
  providers: [PaymentTemplatesService],
})
export class PaymentTemplatesModule {}
