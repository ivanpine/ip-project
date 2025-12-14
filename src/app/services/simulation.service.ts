import { Injectable } from '@angular/core';
import { interval, Observable, Subject } from 'rxjs';
import { switchMap, takeUntil } from 'rxjs/operators';
import { faker } from '@faker-js/faker';
import { Transaction, TransactionStatus } from '../../models/transaction.model';
import { Alert, AlertType, AlertSeverity } from '../../models/alert.model';
import { Terminal, TerminalStatus } from '../../models/terminal.model';
import { StateService } from './state.service';

@Injectable({
  providedIn: 'root'
})
export class SimulationService {
  private isSimulating = false;
  private stopSimulation$ = new Subject<void>();
  private terminals: Terminal[] = [];

  constructor(private stateService: StateService) {
    this.stateService.terminals$.subscribe(terminals => {
      this.terminals = terminals;
    });
  }

  startSimulation(intervalMs: number = 3000): void {
    if (this.isSimulating) return;

    this.isSimulating = true;
    interval(intervalMs)
      .pipe(
        takeUntil(this.stopSimulation$),
        switchMap(() => this.generateTransaction())
      )
      .subscribe(transaction => {
        this.stateService.addTransaction(transaction);
        
        // Generate alert if transaction failed
        if (transaction.status === TransactionStatus.FAILED) {
          this.generateAlert(transaction);
        }
      });
  }

  stopSimulation(): void {
    this.isSimulating = false;
    this.stopSimulation$.next();
  }

  private generateTransaction(): Observable<Transaction> {
    return new Observable(observer => {
      const terminal = this.getRandomTerminal();
      if (!terminal) {
        observer.complete();
        return;
      }

      const isSuccess = Math.random() > 0.15; // 85% success rate
      const status = isSuccess ? TransactionStatus.SUCCESS : TransactionStatus.FAILED;
      const amount = parseFloat(faker.finance.amount({ min: 10, max: 1000, dec: 2 }));

      const transaction: Omit<Transaction, 'id'> = {
        terminalId: terminal.id,
        terminalName: terminal.name,
        amount,
        status,
        timestamp: new Date().toISOString(),
        customerId: faker.string.uuid(),
        paymentMethod: faker.helpers.arrayElement(['card', 'cash', 'mobile']),
        errorMessage: !isSuccess ? faker.helpers.arrayElement([
          'Insufficient funds',
          'Network timeout',
          'Card declined',
          'Terminal error'
        ]) : undefined
      };

      observer.next(transaction as Transaction);
      observer.complete();
    });
  }

  private generateAlert(transaction: Transaction): void {
    const alert: Alert = {
      id: faker.string.uuid(),
      type: AlertType.TRANSACTION_FAILED,
      severity: AlertSeverity.MEDIUM,
      title: `Transaction Failed - ${transaction.terminalName}`,
      message: transaction.errorMessage || 'Transaction failed',
      terminalId: transaction.terminalId,
      transactionId: transaction.id,
      timestamp: new Date().toISOString(),
      read: false
    };

    this.stateService.addAlert(alert);
  }

  simulateTerminalOffline(terminalId: string): void {
    this.stateService.updateTerminal(terminalId, { status: TerminalStatus.OFFLINE });
    
    const terminal = this.terminals.find(t => t.id === terminalId);
    if (terminal) {
      const alert: Alert = {
        id: faker.string.uuid(),
        type: AlertType.TERMINAL_OFFLINE,
        severity: AlertSeverity.HIGH,
        title: `Terminal Offline - ${terminal.name}`,
        message: `Terminal ${terminal.name} at ${terminal.location} is offline`,
        terminalId: terminal.id,
        timestamp: new Date().toISOString(),
        read: false
      };
      this.stateService.addAlert(alert);
    }
  }

  private getRandomTerminal(): Terminal | undefined {
    const onlineTerminals = this.terminals.filter(t => t.status === TerminalStatus.ONLINE);
    if (onlineTerminals.length === 0) return undefined;
    return faker.helpers.arrayElement(onlineTerminals);
  }
}

