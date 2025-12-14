import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatBadgeModule } from '@angular/material/badge';
import { StateService } from '../../services/state.service';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Alert } from '../../../models/alert.model';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterModule, MatToolbarModule, MatIconModule, MatButtonModule, MatBadgeModule],
  templateUrl: './header.component.html',
  styleUrl: './header.component.css'
})
export class HeaderComponent {
  unreadAlertsCount$: Observable<number>;

  constructor(private stateService: StateService) {
    this.unreadAlertsCount$ = this.stateService.unreadAlerts$.pipe(
      map(alerts => alerts.length)
    );
  }
}

