import { ConflictException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { randomUUID } from 'node:crypto';
import { Prisma } from '../../generated/prisma/client.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { PaymentsService } from './payments.service.js';

type TransactionClientMock = {
  paymentTemplate: {
    updateMany: ReturnType<typeof vi.fn>;
  };
  payment: {
    upsert: ReturnType<typeof vi.fn>;
    findFirst: ReturnType<typeof vi.fn>;
    update: ReturnType<typeof vi.fn>;
  };
  account: {
    findFirst: ReturnType<typeof vi.fn>;
  };
  transaction: {
    create: ReturnType<typeof vi.fn>;
  };
  paymentPart: {
    create: ReturnType<typeof vi.fn>;
  };
};

describe('PaymentsService', () => {
  let service: PaymentsService;
  let findMany: ReturnType<typeof vi.fn>;
  let updateMany: ReturnType<typeof vi.fn>;
  let upsert: ReturnType<typeof vi.fn>;
  let transaction: ReturnType<typeof vi.fn>;
  let tx: TransactionClientMock;

  let findPayment: ReturnType<typeof vi.fn>;
  let findAccount: ReturnType<typeof vi.fn>;
  let createTransaction: ReturnType<typeof vi.fn>;
  let createPaymentPart: ReturnType<typeof vi.fn>;
  let updatePayment: ReturnType<typeof vi.fn>;

  const createUser = () => ({
    familyId: randomUUID(),
  });

  const createTemplate = (overrides: Record<string, unknown> = {}) => ({
    id: randomUUID(),
    familyId: randomUUID(),
    name: 'Оплата интернета',
    amount: '500',
    categoryId: null,
    frequency: 'YEARLY',
    interval: 1,
    nextDueDate: new Date(Date.now() - 60_000),
    endDate: null,
    dayOfMonth: 1,
    monthOfYear: 1,
    ...overrides,
  });

  beforeEach(async () => {
    findMany = vi.fn().mockResolvedValue([]);
    updateMany = vi.fn().mockResolvedValue({ count: 1 });

    const generatedPayment = {
      id: randomUUID(),
      name: 'Оплата интернета',
      amount: '500',
    };

    upsert = vi.fn().mockResolvedValue(generatedPayment);

    findPayment = vi.fn();
    findAccount = vi.fn();
    createTransaction = vi.fn();
    createPaymentPart = vi.fn();
    updatePayment = vi.fn();

    tx = {
      paymentTemplate: {
        updateMany,
      },
      payment: {
        upsert,
        findFirst: findPayment,
        update: updatePayment,
      },
      account: {
        findFirst: findAccount,
      },
      transaction: {
        create: createTransaction,
      },
      paymentPart: {
        create: createPaymentPart,
      },
    };

    transaction = vi.fn(
      async (callback: (client: TransactionClientMock) => Promise<unknown>) =>
        callback(tx),
    );

    const module = await Test.createTestingModule({
      providers: [
        PaymentsService,
        {
          provide: PrismaService,
          useValue: {
            paymentTemplate: {
              findMany,
            },
            payment: {
              upsert,
            },
            $transaction: transaction,
          },
        },
      ],
    }).compile();

    service = module.get(PaymentsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getDuePaymentTemplates', () => {
    it('should return due payment templates', async () => {
      const user = createUser();
      const currentDate = new Date();
      const templates = [createTemplate()];

      findMany.mockResolvedValue(templates);

      const result = await service.getDuePaymentTemplates(user, currentDate);

      expect(result).toEqual(templates);
      expect(findMany).toHaveBeenCalledWith({
        where: {
          isActive: true,
          nextDueDate: {
            lte: currentDate,
          },
          familyId: user.familyId,
        },
      });
    });
  });

  describe('create', () => {
    it('should return empty array when there are no due templates', async () => {
      const result = await service.create(createUser());

      expect(result).toEqual([]);
      expect(transaction).not.toHaveBeenCalled();
    });

    it('should generate payment and update template next due date', async () => {
      const user = createUser();
      const template = createTemplate({
        familyId: user.familyId,
      });

      findMany.mockResolvedValue([template]);

      const result = await service.create(user);

      const nextDueDate = new Date(
        Date.UTC(template.nextDueDate.getUTCFullYear() + 1, 0, 1),
      );

      expect(result).toHaveLength(1);

      expect(updateMany).toHaveBeenCalledWith({
        where: {
          id: template.id,
          familyId: user.familyId,
          nextDueDate: template.nextDueDate,
        },
        data: {
          nextDueDate,
          isActive: true,
        },
      });

      expect(upsert).toHaveBeenCalledWith({
        where: {
          templateId_dueDate: {
            templateId: template.id,
            dueDate: template.nextDueDate,
          },
        },
        create: {
          familyId: template.familyId,
          templateId: template.id,
          name: template.name,
          amount: template.amount,
          categoryId: template.categoryId,
          originalDueDate: template.nextDueDate,
          dueDate: template.nextDueDate,
        },
        update: {},
      });
    });

    it('should stop generation when template was already changed', async () => {
      const user = createUser();
      const template = createTemplate({
        familyId: user.familyId,
      });

      findMany.mockResolvedValue([template]);
      updateMany.mockResolvedValue({ count: 0 });

      const result = await service.create(user);

      expect(result).toEqual([]);
      expect(updateMany).toHaveBeenCalledTimes(1);
      expect(upsert).not.toHaveBeenCalled();
    });

    it('should deactivate template after its final payment', async () => {
      const user = createUser();
      const template = createTemplate({
        familyId: user.familyId,
      });

      template.endDate = template.nextDueDate;

      findMany.mockResolvedValue([template]);

      const result = await service.create(user);

      expect(result).toHaveLength(1);
      expect(updateMany).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            isActive: false,
          }),
        }),
      );
      expect(upsert).toHaveBeenCalledTimes(1);
    });

    it('should generate all missed payments', async () => {
      const user = createUser();
      const firstDueDate = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000);

      const template = createTemplate({
        familyId: user.familyId,
        frequency: 'DAILY',
        nextDueDate: firstDueDate,
      });

      findMany.mockResolvedValue([template]);

      const result = await service.create(user);

      expect(result).toHaveLength(4);
      expect(updateMany).toHaveBeenCalledTimes(4);
      expect(upsert).toHaveBeenCalledTimes(4);

      const generatedDates = upsert.mock.calls.map(
        ([args]) => args.create.dueDate,
      );

      expect(generatedDates).toEqual([
        firstDueDate,
        new Date(firstDueDate.getTime() + 24 * 60 * 60 * 1000),
        new Date(firstDueDate.getTime() + 2 * 24 * 60 * 60 * 1000),
        new Date(firstDueDate.getTime() + 3 * 24 * 60 * 60 * 1000),
      ]);
    });

    it('should not generate payments after end date', async () => {
      const user = createUser();
      const firstDueDate = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000);
      const endDate = new Date(firstDueDate.getTime() + 24 * 60 * 60 * 1000);

      const template = createTemplate({
        familyId: user.familyId,
        frequency: 'DAILY',
        nextDueDate: firstDueDate,
        endDate,
      });

      findMany.mockResolvedValue([template]);

      const result = await service.create(user);

      expect(result).toHaveLength(2);
      expect(upsert).toHaveBeenCalledTimes(2);

      expect(updateMany).toHaveBeenLastCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            isActive: false,
          }),
        }),
      );
    });

    it('should propagate transaction errors', async () => {
      const user = createUser();
      const template = createTemplate({
        familyId: user.familyId,
      });
      const error = new Error('Database error');

      findMany.mockResolvedValue([template]);
      transaction.mockRejectedValue(error);

      await expect(service.create(user)).rejects.toThrow(error);

      expect(upsert).not.toHaveBeenCalled();
    });
  });

  describe('createPaymentPart', () => {
    it('should create an expense transaction and payment part', async () => {
      const user = {
        sub: randomUUID(),
        familyId: randomUUID(),
      };
      const paymentId = randomUUID();
      const accountId = randomUUID();
      const categoryId = randomUUID();
      const transactionId = randomUUID();

      findPayment.mockResolvedValue({
        id: paymentId,
        familyId: user.familyId,
        amount: new Prisma.Decimal('500'),
        categoryId,
        status: 'UPCOMING',
        parts: [],
      });

      findAccount.mockResolvedValue({
        id: accountId,
        familyId: user.familyId,
        isActive: true,
      });

      createTransaction.mockResolvedValue({
        id: transactionId,
      });

      const paymentPart = {
        id: randomUUID(),
        paymentId,
        transactionId,
      };

      createPaymentPart.mockResolvedValue(paymentPart);

      const result = await service.createPaymentPart(
        paymentId,
        {
          accountId,
          amount: '200',
          description: 'Частичная оплата',
        },
        user as any,
      );

      expect(result).toEqual(paymentPart);

      expect(createTransaction).toHaveBeenCalledTimes(1);

      const transactionData = createTransaction.mock.calls[0][0].data;

      expect(transactionData).toEqual(
        expect.objectContaining({
          familyId: user.familyId,
          type: 'EXPENSE',
          accountId,
          categoryId,
          description: 'Частичная оплата',
          createdByUserId: user.sub,
        }),
      );

      expect(transactionData.amount.toString()).toBe('200');

      expect(createPaymentPart).toHaveBeenCalledWith({
        data: {
          paymentId,
          transactionId,
        },
      });

      expect(updatePayment).toHaveBeenCalledWith({
        where: {
          id: paymentId,
        },
        data: {
          status: 'PARTIALLY_PAID',
        },
      });
    });

    it('should mark payment as PAID after final partial payment', async () => {
      const user = {
        sub: randomUUID(),
        familyId: randomUUID(),
      };
      const paymentId = randomUUID();
      const accountId = randomUUID();

      findPayment.mockResolvedValue({
        id: paymentId,
        familyId: user.familyId,
        amount: new Prisma.Decimal('500'),
        categoryId: null,
        status: 'PARTIALLY_PAID',
        parts: [
          {
            transaction: {
              amount: new Prisma.Decimal('200'),
            },
          },
        ],
      });

      findAccount.mockResolvedValue({
        id: accountId,
        familyId: user.familyId,
        isActive: true,
      });

      createTransaction.mockResolvedValue({
        id: randomUUID(),
      });

      createPaymentPart.mockResolvedValue({
        id: randomUUID(),
      });

      await service.createPaymentPart(
        paymentId,
        {
          accountId,
          amount: '300',
        },
        user as any,
      );

      expect(updatePayment).toHaveBeenCalledWith({
        where: {
          id: paymentId,
        },
        data: {
          status: 'PAID',
        },
      });
    });

    it('should reject an amount greater than the remaining balance', async () => {
      const user = {
        sub: randomUUID(),
        familyId: randomUUID(),
      };
      const paymentId = randomUUID();
      const accountId = randomUUID();

      findPayment.mockResolvedValue({
        id: paymentId,
        familyId: user.familyId,
        amount: new Prisma.Decimal('500'),
        categoryId: null,
        status: 'PARTIALLY_PAID',
        parts: [
          {
            transaction: {
              amount: new Prisma.Decimal('200'),
            },
          },
        ],
      });

      findAccount.mockResolvedValue({
        id: accountId,
        familyId: user.familyId,
        isActive: true,
      });

      await expect(
        service.createPaymentPart(
          paymentId,
          {
            accountId,
            amount: '301',
          },
          user as any,
        ),
      ).rejects.toThrow(ConflictException);

      expect(createTransaction).not.toHaveBeenCalled();
      expect(createPaymentPart).not.toHaveBeenCalled();
      expect(updatePayment).not.toHaveBeenCalled();
    });

    it('should throw NotFoundException when payment does not exist', async () => {
      findPayment.mockResolvedValue(null);

      await expect(
        service.createPaymentPart(
          randomUUID(),
          {
            accountId: randomUUID(),
            amount: '100',
          },
          {
            sub: randomUUID(),
            familyId: randomUUID(),
          } as any,
        ),
      ).rejects.toThrow('Платёж не найден');

      expect(findAccount).not.toHaveBeenCalled();
      expect(createTransaction).not.toHaveBeenCalled();
    });

    it('should throw NotFoundException when account does not exist', async () => {
      findPayment.mockResolvedValue({
        id: randomUUID(),
        amount: new Prisma.Decimal('500'),
        categoryId: null,
        status: 'UPCOMING',
        parts: [],
      });

      findAccount.mockResolvedValue(null);

      await expect(
        service.createPaymentPart(
          randomUUID(),
          {
            accountId: randomUUID(),
            amount: '100',
          },
          {
            sub: randomUUID(),
            familyId: randomUUID(),
          } as any,
        ),
      ).rejects.toThrow('Счёт не найден');

      expect(createTransaction).not.toHaveBeenCalled();
      expect(createPaymentPart).not.toHaveBeenCalled();
    });

    it.each(['SKIPPED', 'CANCELLED'])(
      'should reject payment with status %s',
      async (status) => {
        findPayment.mockResolvedValue({
          id: randomUUID(),
          amount: new Prisma.Decimal('500'),
          status,
          parts: [],
        });

        await expect(
          service.createPaymentPart(
            randomUUID(),
            {
              accountId: randomUUID(),
              amount: '100',
            },
            {
              sub: randomUUID(),
              familyId: randomUUID(),
            } as any,
          ),
        ).rejects.toThrow('Данный тип платежа нельзя оплатить');

        expect(findAccount).not.toHaveBeenCalled();
        expect(createTransaction).not.toHaveBeenCalled();
      },
    );

    it('should reject an already fully paid payment', async () => {
      findPayment.mockResolvedValue({
        id: randomUUID(),
        amount: new Prisma.Decimal('500'),
        status: 'PAID',
        parts: [
          {
            transaction: {
              amount: new Prisma.Decimal('500'),
            },
          },
        ],
      });

      await expect(
        service.createPaymentPart(
          randomUUID(),
          {
            accountId: randomUUID(),
            amount: '100',
          },
          {
            sub: randomUUID(),
            familyId: randomUUID(),
          } as any,
        ),
      ).rejects.toThrow('Платёж уже полностью оплачен');

      expect(findAccount).not.toHaveBeenCalled();
      expect(createTransaction).not.toHaveBeenCalled();
    });

    it('should convert serialization conflict into ConflictException', async () => {
      const error = new Prisma.PrismaClientKnownRequestError(
        'Transaction failed due to a write conflict or a deadlock.',
        {
          code: 'P2034',
          clientVersion: 'test',
        },
      );

      transaction.mockImplementation(() => Promise.reject(error));

      await expect(
        service.createPaymentPart(
          randomUUID(),
          {
            accountId: randomUUID(),
            amount: '100',
          },
          {
            sub: randomUUID(),
            familyId: randomUUID(),
          } as any,
        ),
      ).rejects.toThrow(ConflictException);
    });
  });
});
