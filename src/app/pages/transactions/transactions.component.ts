import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { StateService } from '../../services/state.service';
import { Transaction, TransactionStatus } from '../../../models/transaction.model';
import { Observable, Subject } from 'rxjs';
import { map, takeUntil } from 'rxjs/operators';

@Component({
  selector: 'app-transactions',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatInputModule,
    MatFormFieldModule,
    MatSelectModule,
    MatDatepickerModule,
    MatNativeDateModule
  ],
  templateUrl: './transactions.component.html',
  styleUrl: './transactions.component.css'
})
export class TransactionsComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  transactions$: Observable<Transaction[]>;
  filteredTransactions$: Observable<Transaction[]>;
  
  searchTerm = '';
  statusFilter: TransactionStatus | 'all' = 'all';
  terminalFilter = '';
  dateFilter: Date | null = null;
  
  displayedColumns: string[] = ['terminal', 'amount', 'status', 'timestamp'];

  terminals$: Observable<string[]>;

  constructor(private stateService: StateService) {
    this.transactions$ = this.stateService.transactions$;
    this.filteredTransactions$ = this.transactions$;
    
    this.terminals$ = this.stateService.terminals$.pipe(
      map(terminals => terminals.map(t => t.name))
    );
  }

  ngOnInit(): void {
    this.applyFilters();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  applyFilters(): void {
    this.filteredTransactions$ = this.transactions$.pipe(
      map(transactions => {
        let filtered = transactions;

        if (this.searchTerm) {
          const search = this.searchTerm.toLowerCase();
          filtered = filtered.filter(t =>
            t.terminalName.toLowerCase().includes(search) ||
            t.id.toLowerCase().includes(search)
          );
        }

        if (this.statusFilter !== 'all') {
          filtered = filtered.filter(t => t.status === this.statusFilter);
        }

        if (this.terminalFilter) {
          filtered = filtered.filter(t => t.terminalName === this.terminalFilter);
        }

        if (this.dateFilter) {
          const filterDate = new Date(this.dateFilter);
          filterDate.setHours(0, 0, 0, 0);
          const nextDay = new Date(filterDate);
          nextDay.setDate(nextDay.getDate() + 1);
          
          filtered = filtered.filter(t => {
            const transactionDate = new Date(t.timestamp);
            return transactionDate >= filterDate && transactionDate < nextDay;
          });
        }

        return filtered;
      })
    );
  }

  onFilterChange(): void {
    this.applyFilters();
  }

  exportToCSV(): void {
    this.filteredTransactions$.pipe(takeUntil(this.destroy$)).subscribe(transactions => {
      const headers = ['ID', 'Terminal', 'Amount', 'Status', 'Timestamp', 'Customer ID', 'Payment Method', 'Error'];
      const rows = transactions.map(t => [
        t.id,
        t.terminalName,
        t.amount.toString(),
        t.status,
        t.timestamp,
        t.customerId || '',
        t.paymentMethod || '',
        t.errorMessage || ''
      ]);

      const csvContent = [
        headers.join(','),
        ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
      ].join('\n');

      const blob = new Blob([csvContent], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `transactions-${new Date().toISOString()}.csv`;
      link.click();
      window.URL.revokeObjectURL(url);
    }).unsubscribe();
  }

  getStatusColor(status: TransactionStatus): string {
    switch (status) {
      case TransactionStatus.SUCCESS:
        return 'text-green-600 bg-green-100';
      case TransactionStatus.FAILED:
        return 'text-red-600 bg-red-100';
      case TransactionStatus.PENDING:
        return 'text-yellow-600 bg-yellow-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  }
}

