import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { StateService } from '../../services/state.service';
import { Alert, AlertSeverity } from '../../../models/alert.model';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Component({
  selector: 'app-alerts',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatButtonModule, MatIconModule, MatChipsModule],
  templateUrl: './alerts.component.html',
  styleUrl: './alerts.component.css'
})
export class AlertsComponent implements OnInit {
  alerts$: Observable<Alert[]>;
  unreadAlerts$: Observable<Alert[]>;
  readAlerts$: Observable<Alert[]>;

  constructor(private stateService: StateService) {
    this.alerts$ = this.stateService.alerts$;
    this.unreadAlerts$ = this.stateService.unreadAlerts$;
    this.readAlerts$ = this.stateService.alerts$.pipe(
      map(alerts => alerts.filter(a => a.read))
    );
  }

  ngOnInit(): void {}

  markAsRead(id: string): void {
    this.stateService.markAlertAsRead(id);
  }

  markAllAsRead(): void {
    this.unreadAlerts$.subscribe(alerts => {
      alerts.forEach(alert => this.markAsRead(alert.id));
    }).unsubscribe();
  }

  getSeverityColor(severity: AlertSeverity): string {
    switch (severity) {
      case AlertSeverity.CRITICAL:
        return 'bg-red-600';
      case AlertSeverity.HIGH:
        return 'bg-orange-600';
      case AlertSeverity.MEDIUM:
        return 'bg-yellow-600';
      case AlertSeverity.LOW:
        return 'bg-blue-600';
      default:
        return 'bg-gray-600';
    }
  }

  getAlertIcon(type: string): string {
    switch (type) {
      case 'terminal_offline':
        return 'devices';
      case 'transaction_failed':
        return 'error';
      case 'maintenance_required':
        return 'build';
      case 'system_error':
        return 'warning';
      default:
        return 'info';
    }
  }
}

