import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AccountsModule } from './modules/accounts/accounts.module.js';
import { AuthModule } from './modules/auth/auth.module.js';
import { BudgetsModule } from './modules/budgets/budgets.module.js';
import { CategoriesModule } from './modules/categories/categories.module.js';
import { DashboardModule } from './modules/dashboard/dashboard.module.js';
import { FamilyModule } from './modules/family/family.module.js';
import { PaymentTemplatesModule } from './modules/payment-template/payment-templates.module.js';
import { PaymentsModule } from './modules/payment/payments.module.js';
import { ReservationsModule } from './modules/reservations/reservations.module.js';
import { SavingsModule } from './modules/savings/savings.module.js';
import { TransactionsModule } from './modules/transactions/transactions.module.js';
import { PrismaModule } from './prisma/prisma.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    AuthModule,
    PrismaModule,
    FamilyModule,
    AccountsModule,
    CategoriesModule,
    TransactionsModule,
    PaymentTemplatesModule,
    PaymentsModule,
    ReservationsModule,
    BudgetsModule,
    SavingsModule,
    DashboardModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
