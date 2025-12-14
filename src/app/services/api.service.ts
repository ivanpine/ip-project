import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Terminal } from '../../models/terminal.model';
import { Transaction } from '../../models/transaction.model';
import { Alert } from '../../models/alert.model';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private apiUrl = 'http://localhost:3000';

  constructor(private http: HttpClient) {}

  // Terminal endpoints
  getTerminals(): Observable<Terminal[]> {
    return this.http.get<Terminal[]>(`${this.apiUrl}/terminals`);
  }

  getTerminal(id: string): Observable<Terminal> {
    return this.http.get<Terminal>(`${this.apiUrl}/terminals/${id}`);
  }

  createTerminal(terminal: Omit<Terminal, 'id' | 'createdAt'>): Observable<Terminal> {
    return this.http.post<Terminal>(`${this.apiUrl}/terminals`, terminal);
  }

  updateTerminal(id: string, terminal: Partial<Terminal>): Observable<Terminal> {
    return this.http.patch<Terminal>(`${this.apiUrl}/terminals/${id}`, terminal);
  }

  deleteTerminal(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/terminals/${id}`);
  }

  // Transaction endpoints
  getTransactions(): Observable<Transaction[]> {
    return this.http.get<Transaction[]>(`${this.apiUrl}/transactions`);
  }

  getTransaction(id: string): Observable<Transaction> {
    return this.http.get<Transaction>(`${this.apiUrl}/transactions/${id}`);
  }

  createTransaction(transaction: Omit<Transaction, 'id'>): Observable<Transaction> {
    return this.http.post<Transaction>(`${this.apiUrl}/transactions`, transaction);
  }

  // Alert endpoints
  getAlerts(): Observable<Alert[]> {
    return this.http.get<Alert[]>(`${this.apiUrl}/alerts`);
  }

  updateAlert(id: string, alert: Partial<Alert>): Observable<Alert> {
    return this.http.patch<Alert>(`${this.apiUrl}/alerts/${id}`, alert);
  }

  markAlertAsRead(id: string): Observable<Alert> {
    return this.updateAlert(id, { read: true });
  }
}

