import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { StateService } from '../../services/state.service';
import { UserRole } from '../../../models/user.model';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule, FormsModule, MatCardModule, MatFormFieldModule, MatSelectModule, MatButtonModule],
  templateUrl: './settings.component.html',
  styleUrl: './settings.component.css'
})
export class SettingsComponent {
  currentRole$: Observable<UserRole>;
  selectedRole: UserRole = UserRole.ADMIN;
  roles = [
    { value: UserRole.ADMIN, label: 'Admin' },
    { value: UserRole.VIEWER, label: 'Viewer' }
  ];

  constructor(private stateService: StateService) {
    this.currentRole$ = this.stateService.userRole$;
    this.currentRole$.subscribe(role => {
      this.selectedRole = role;
    });
  }

  onRoleChange(): void {
    this.stateService.setUserRole(this.selectedRole);
  }
}

