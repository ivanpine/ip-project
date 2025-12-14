import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule, MatListModule, MatIconModule],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.css'
})
export class SidebarComponent {
  menuItems = [
    { path: '/dashboard', icon: 'dashboard', label: 'Dashboard' },
    { path: '/terminals', icon: 'devices', label: 'Terminals' },
    { path: '/transactions', icon: 'receipt', label: 'Transactions' },
    { path: '/alerts', icon: 'notifications', label: 'Alerts' },
    { path: '/settings', icon: 'settings', label: 'Settings' }
  ];
}

