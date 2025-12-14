import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration } from 'chart.js';
import { StateService } from '../../services/state.service';
import { SimulationService } from '../../services/simulation.service';
import { Observable, combineLatest, Subject } from 'rxjs';
import { map, takeUntil } from 'rxjs/operators';
import { Transaction } from '../../../models/transaction.model';
import { Terminal, TerminalStatus } from '../../../models/terminal.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatIconModule, MatButtonModule, BaseChartDirective],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  isSimulating = false;

  // KPI Data
  totalTransactions$: Observable<number>;
  activeTerminals$: Observable<number>;
  failureRate$: Observable<number>;
  recentTransactions$: Observable<Transaction[]>;

  // Chart data
  transactionChartData: ChartConfiguration['data'] = {
    labels: [],
    datasets: [{
      label: 'Transactions',
      data: [],
      borderColor: 'rgb(59, 130, 246)',
      backgroundColor: 'rgba(59, 130, 246, 0.1)',
      tension: 0.4
    }]
  };

  statusChartData: ChartConfiguration['data'] = {
    labels: ['Online', 'Offline', 'Maintenance'],
    datasets: [{
      data: [0, 0, 0],
      backgroundColor: ['#10b981', '#ef4444', '#f59e0b']
    }]
  };

  chartOptions: ChartConfiguration['options'] = {
    responsive: true,
    maintainAspectRatio: false
  };

  constructor(
    private stateService: StateService,
    private simulationService: SimulationService
  ) {
    this.totalTransactions$ = this.stateService.totalTransactions$;
    this.activeTerminals$ = this.stateService.activeTerminals$.pipe(
      map(terminals => terminals.length)
    );
    this.failureRate$ = combineLatest([
      this.stateService.transactions$,
      this.stateService.failedTransactions$
    ]).pipe(
      map(([all, failed]) => {
        if (all.length === 0) return 0;
        return (failed.length / all.length) * 100;
      })
    );
    this.recentTransactions$ = this.stateService.transactions$.pipe(
      map(transactions => transactions.slice(0, 10))
    );
  }

  ngOnInit(): void {
    this.updateCharts();
    this.stateService.transactions$.pipe(takeUntil(this.destroy$)).subscribe(() => {
      this.updateCharts();
    });
    this.stateService.terminals$.pipe(takeUntil(this.destroy$)).subscribe(() => {
      this.updateStatusChart();
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  toggleSimulation(): void {
    if (this.isSimulating) {
      this.simulationService.stopSimulation();
    } else {
      this.simulationService.startSimulation(3000);
    }
    this.isSimulating = !this.isSimulating;
  }

  private updateCharts(): void {
    this.stateService.transactions$.pipe(takeUntil(this.destroy$)).subscribe(transactions => {
      const last24Hours = transactions.filter(t => {
        const time = new Date(t.timestamp).getTime();
        const now = Date.now();
        return (now - time) < 24 * 60 * 60 * 1000;
      });

      const hourlyData = new Array(24).fill(0);
      last24Hours.forEach(t => {
        const hour = new Date(t.timestamp).getHours();
        hourlyData[hour]++;
      });

      this.transactionChartData = {
        labels: Array.from({ length: 24 }, (_, i) => `${i}:00`),
        datasets: [{
          label: 'Transactions (Last 24h)',
          data: hourlyData,
          borderColor: 'rgb(59, 130, 246)',
          backgroundColor: 'rgba(59, 130, 246, 0.1)',
          tension: 0.4
        }]
      };
    });
  }

  private updateStatusChart(): void {
    this.stateService.terminals$.pipe(takeUntil(this.destroy$)).subscribe(terminals => {
      const online = terminals.filter(t => t.status === TerminalStatus.ONLINE).length;
      const offline = terminals.filter(t => t.status === TerminalStatus.OFFLINE).length;
      const maintenance = terminals.filter(t => t.status === TerminalStatus.MAINTENANCE).length;

      this.statusChartData = {
        labels: ['Online', 'Offline', 'Maintenance'],
        datasets: [{
          data: [online, offline, maintenance],
          backgroundColor: ['#10b981', '#ef4444', '#f59e0b']
        }]
      };
    });
  }
}

