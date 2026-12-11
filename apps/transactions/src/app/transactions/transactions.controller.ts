import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import {
  ChargeAuthorizationDto,
  CreateTransactionDto,
  CreateWalletDto,
  CreateWithdrawalDto,
  PaginationDto,
  SavePayoutAccountDto,
  TransactionPatterns,
  UpdateTransactionDto,
} from '@medicpadi-backend/contracts';
import { TransactionsService } from './transactions.service';

@Controller()
export class TransactionsController {
  constructor(private readonly transactionsService: TransactionsService) {}

  @MessagePattern(TransactionPatterns.TRANSACTIONS.CREATE)
  create(@Payload('data') dto: CreateTransactionDto) {
    return this.transactionsService.create(dto);
  }

  @MessagePattern(TransactionPatterns.TRANSACTIONS.FIND_ALL)
  findAll(@Payload('data') query: PaginationDto) {
    return this.transactionsService.findAll(query);
  }

  @MessagePattern(TransactionPatterns.TRANSACTIONS.RETRIEVE)
  findOne(@Payload('data') id: string) {
    return this.transactionsService.findOne(id);
  }

  @MessagePattern(TransactionPatterns.TRANSACTIONS.FIND_BY_ORDER_ID)
  findByOrderId(@Payload('data') id: string) {
    return this.transactionsService.findByOrderId(id);
  }

  @MessagePattern(TransactionPatterns.TRANSACTIONS.FIND_BY_REFERENCE)
  findByReference(@Payload('data') reference: string) {
    return this.transactionsService.findByReference(reference);
  }

  @MessagePattern(TransactionPatterns.TRANSACTIONS.UPDATE)
  update(@Payload('data') dto: UpdateTransactionDto) {
    return this.transactionsService.update(dto.id, dto);
  }

  @MessagePattern(TransactionPatterns.TRANSACTIONS.DELETE)
  remove(@Payload('data') id: string) {
    return this.transactionsService.remove(id);
  }

  @MessagePattern(TransactionPatterns.TRANSACTIONS.VERIFY)
  verify(@Payload('data') reference: string) {
    return this.transactionsService.verify(reference);
  }

  @MessagePattern(TransactionPatterns.TRANSACTIONS.WEBHOOK)
  handleWebhook(@Payload('data') payload: { event: string; data: any }) {
    return this.transactionsService.handleWebhook(payload);
  }

  @MessagePattern(TransactionPatterns.TRANSACTIONS.CREDIT_PROVIDER)
  creditProviderWallet(@Payload('data') sourceId: string) {
    return this.transactionsService.creditProviderWallet(sourceId);
  }

  @MessagePattern(TransactionPatterns.TRANSACTIONS.REFUND)
  refundTransaction(@Payload('data') sourceId: string) {
    return this.transactionsService.refundTransaction(sourceId);
  }

  @MessagePattern(TransactionPatterns.TRANSACTIONS.CHARGE_AUTHORIZATION)
  chargeAuthorization(@Payload('data') dto: ChargeAuthorizationDto) {
    return this.transactionsService.chargeAuthorization(dto);
  }

  @MessagePattern(TransactionPatterns.WALLET.CREATE)
  createWallet(@Payload('data') dto: CreateWalletDto) {
    return this.transactionsService.createWallet(dto);
  }

  @MessagePattern(TransactionPatterns.WALLET.RETRIEVE)
  getWallet(@Payload('data') userId: string) {
    return this.transactionsService.getWallet(userId);
  }

  @MessagePattern(TransactionPatterns.PAYOUT.LIST_BANKS)
  listBanks() {
    return this.transactionsService.listBanks();
  }

  @MessagePattern(TransactionPatterns.PAYOUT.SAVE_ACCOUNT)
  savePayoutAccount(@Payload('data') dto: SavePayoutAccountDto) {
    return this.transactionsService.savePayoutAccount(dto);
  }

  @MessagePattern(TransactionPatterns.PAYOUT.GET_ACCOUNT)
  getPayoutAccount(@Payload('data') userId: string) {
    return this.transactionsService.getPayoutAccount(userId);
  }

  @MessagePattern(TransactionPatterns.WITHDRAWAL.CREATE)
  createWithdrawal(@Payload('data') dto: CreateWithdrawalDto) {
    return this.transactionsService.createWithdrawal(dto);
  }

  @MessagePattern(TransactionPatterns.WITHDRAWAL.FIND_ALL)
  findWithdrawals(@Payload('data') query: PaginationDto) {
    return this.transactionsService.findWithdrawals(query);
  }
}
