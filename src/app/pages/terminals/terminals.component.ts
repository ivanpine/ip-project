import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { StateService } from '../../services/state.service';
import { Terminal, TerminalStatus } from '../../../models/terminal.model';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Component({
  selector: 'app-terminals',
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
    MatDialogModule
  ],
  templateUrl: './terminals.component.html',
  styleUrl: './terminals.component.css'
})
export class TerminalsComponent implements OnInit {
  terminals$: Observable<Terminal[]>;
  filteredTerminals$: Observable<Terminal[]>;
  searchTerm = '';
  statusFilter: TerminalStatus | 'all' = 'all';
  displayedColumns: string[] = ['name', 'location', 'status', 'lastSeen', 'transactionCount', 'actions'];

  isAdding = false;
  newTerminal = {
    name: '',
    location: '',
    status: TerminalStatus.ONLINE
  };

  constructor(
    private stateService: StateService,
    public dialog: MatDialog
  ) {
    this.terminals$ = this.stateService.terminals$;
    this.filteredTerminals$ = this.terminals$;
  }

  ngOnInit(): void {
    this.applyFilters();
  }

  applyFilters(): void {
    this.filteredTerminals$ = this.terminals$.pipe(
      map(terminals => {
        let filtered = terminals;

        if (this.searchTerm) {
          const search = this.searchTerm.toLowerCase();
          filtered = filtered.filter(t =>
            t.name.toLowerCase().includes(search) ||
            t.location.toLowerCase().includes(search)
          );
        }

        if (this.statusFilter !== 'all') {
          filtered = filtered.filter(t => t.status === this.statusFilter);
        }

        return filtered;
      })
    );
  }

  onSearchChange(): void {
    this.applyFilters();
  }

  onStatusFilterChange(): void {
    this.applyFilters();
  }

  startAdding(): void {
    this.isAdding = true;
    this.newTerminal = { name: '', location: '', status: TerminalStatus.ONLINE };
  }

  cancelAdding(): void {
    this.isAdding = false;
  }

  addTerminal(): void {
    if (!this.newTerminal.name || !this.newTerminal.location) return;

    this.stateService.addTerminal({
      ...this.newTerminal,
      lastSeen: new Date().toISOString(),
      transactionCount: 0
    });

    this.isAdding = false;
    this.newTerminal = { name: '', location: '', status: TerminalStatus.ONLINE };
  }

  deleteTerminal(id: string): void {
    if (confirm('Are you sure you want to delete this terminal?')) {
      this.stateService.deleteTerminal(id);
    }
  }

  getStatusColor(status: TerminalStatus): string {
    switch (status) {
      case TerminalStatus.ONLINE:
        return 'text-green-600 bg-green-100';
      case TerminalStatus.OFFLINE:
        return 'text-red-600 bg-red-100';
      case TerminalStatus.MAINTENANCE:
        return 'text-yellow-600 bg-yellow-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  }

  canEdit(): boolean {
    return this.stateService.isAdmin;
  }
}

