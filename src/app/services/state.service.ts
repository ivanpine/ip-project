import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, combineLatest } from 'rxjs';
import { map } from 'rxjs/operators';
import { Terminal, TerminalStatus } from '../../models/terminal.model';
import { Transaction, TransactionStatus } from '../../models/transaction.model';
import { Alert } from '../../models/alert.model';
import { UserRole } from '../../models/user.model';
import { ApiService } from './api.service';

@Injectable({
  providedIn: 'root'
})
export class StateService {
  private terminalsSubject = new BehaviorSubject<Terminal[]>([]);
  private transactionsSubject = new BehaviorSubject<Transaction[]>([]);
  private alertsSubject = new BehaviorSubject<Alert[]>([]);
  private userRoleSubject = new BehaviorSubject<UserRole>(UserRole.ADMIN);

  terminals$ = this.terminalsSubject.asObservable();
  transactions$ = this.transactionsSubject.asObservable();
  alerts$ = this.alertsSubject.asObservable();
  userRole$ = this.userRoleSubject.asObservable();

  // Computed observables
  activeTerminals$ = this.terminals$.pipe(
    map(terminals => terminals.filter(t => t.status === TerminalStatus.ONLINE))
  );

  totalTransactions$ = this.transactions$.pipe(
    map(transactions => transactions.length)
  );

  failedTransactions$ = this.transactions$.pipe(
    map(transactions => transactions.filter(t => t.status === TransactionStatus.FAILED))
  );

  unreadAlerts$ = this.alerts$.pipe(
    map(alerts => alerts.filter(a => !a.read))
  );

  constructor(private apiService: ApiService) {
    this.loadInitialData();
  }

  private loadInitialData(): void {
    this.apiService.getTerminals().subscribe(terminals => {
      this.terminalsSubject.next(terminals);
    });

    this.apiService.getTransactions().subscribe(transactions => {
      this.transactionsSubject.next(transactions);
    });

    this.apiService.getAlerts().subscribe(alerts => {
      this.alertsSubject.next(alerts);
    });
  }

  // Terminal methods
  addTerminal(terminal: Omit<Terminal, 'id' | 'createdAt'>): void {
    this.apiService.createTerminal(terminal).subscribe(newTerminal => {
      const current = this.terminalsSubject.value;
      this.terminalsSubject.next([...current, newTerminal]);
    });
  }

  updateTerminal(id: string, updates: Partial<Terminal>): void {
    this.apiService.updateTerminal(id, updates).subscribe(updated => {
      const current = this.terminalsSubject.value;
      this.terminalsSubject.next(
        current.map(t => t.id === id ? updated : t)
      );
    });
  }

  deleteTerminal(id: string): void {
    this.apiService.deleteTerminal(id).subscribe(() => {
      const current = this.terminalsSubject.value;
      this.terminalsSubject.next(current.filter(t => t.id !== id));
    });
  }

  // Transaction methods
  addTransaction(transaction: Omit<Transaction, 'id'>): void {
    this.apiService.createTransaction(transaction).subscribe(newTransaction => {
      const current = this.transactionsSubject.value;
      this.transactionsSubject.next([newTransaction, ...current]);
    });
  }

  // Alert methods
  addAlert(alert: Alert): void {
    const current = this.alertsSubject.value;
    this.alertsSubject.next([alert, ...current]);
  }

  markAlertAsRead(id: string): void {
    this.apiService.markAlertAsRead(id).subscribe(updated => {
      const current = this.alertsSubject.value;
      this.alertsSubject.next(
        current.map(a => a.id === id ? updated : a)
      );
    });
  }

  // Role methods
  setUserRole(role: UserRole): void {
    this.userRoleSubject.next(role);
  }

  get isAdmin(): boolean {
    return this.userRoleSubject.value === UserRole.ADMIN;
  }
}

