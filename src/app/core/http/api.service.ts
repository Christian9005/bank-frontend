import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Account, AccountRequest } from '../models/account.model';
import { Customer, CustomerRequest } from '../models/customer.model';
import { Movement, MovementRequest } from '../models/movement.model';
import {StatementDocumentResponse, StatementResponse} from '../models/report.model';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = 'http://localhost:8080/api/v1';

  getCustomers() {
    return this.http.get<Customer[]>(`${this.baseUrl}/customers`);
  }

  createCustomer(body: CustomerRequest) {
    return this.http.post<Customer>(`${this.baseUrl}/customers`, body);
  }

  updateCustomer(id: number, body: CustomerRequest) {
    return this.http.put<Customer>(`${this.baseUrl}/customers/${id}`, body);
  }

  deleteCustomer(id: number) {
    return this.http.delete<void>(`${this.baseUrl}/customers/${id}`);
  }

  getAccounts() {
    return this.http.get<Account[]>(`${this.baseUrl}/accounts`);
  }

  createAccount(body: AccountRequest) {
    return this.http.post<Account>(`${this.baseUrl}/accounts`, body);
  }

  getMovements() {
    return this.http.get<Movement[]>(`${this.baseUrl}/movements`);
  }

  createMovement(body: MovementRequest) {
    const headers = new HttpHeaders({
      'Idempotency-Key': crypto.randomUUID(),
    });

    return this.http.post<Movement>(`${this.baseUrl}/movements`, body, { headers });
  }

  getReport(clientId: number, startDate: string, endDate: string) {
    return this.http.get<StatementResponse>(`${this.baseUrl}/reports/${clientId}`, {
      params: { startDate, endDate },
    });
  }

  getReportPdf(clientId: number, startDate: string, endDate: string) {
    return this.http.get<StatementDocumentResponse>(`${this.baseUrl}/reports/${clientId}/pdf`, {
      params: { startDate, endDate },
    });
  }

}
