import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/http/api.service';
import { Customer } from '../../core/models/customer.model';
import { StatementResponse } from '../../core/models/report.model';

@Component({
  selector: 'app-reports-page',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './reports-page.component.html',
  styleUrl: './reports-page.component.css',
})
export class ReportsPageComponent {
  private readonly api = inject(ApiService);

  readonly customers = signal<Customer[]>([]);
  readonly report = signal<StatementResponse | null>(null);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  readonly filters = signal({
    customerId: 0,
    startDate: this.today(),
    endDate: this.today(),
  });

  constructor() {
    this.loadCustomers();
  }

  loadCustomers() {
    this.api.getCustomers().subscribe({
      next: customers => {
        const activeCustomers = customers.filter(customer => customer.active);
        this.customers.set(activeCustomers);

        if (activeCustomers.length > 0) {
          this.updateFilter('customerId', activeCustomers[0].id);
        }
      },
      error: () => this.error.set('No se pudieron cargar los clientes.'),
    });
  }

  searchReport() {
    const filters = this.filters();

    if (!filters.customerId) {
      this.error.set('Selecciona un cliente.');
      return;
    }

    this.loading.set(true);
    this.error.set(null);
    this.report.set(null);

    this.api.getReport(filters.customerId, filters.startDate, filters.endDate).subscribe({
      next: report => {
        this.report.set(report);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('No se pudo generar el reporte.');
        this.loading.set(false);
      },
    });
  }

  downloadPdf() {
    const filters = this.filters();

    if (!filters.customerId) {
      this.error.set('Selecciona un cliente.');
      return;
    }

    this.api.getReportPdf(filters.customerId, filters.startDate, filters.endDate).subscribe({
      next: file => {
        const link = document.createElement('a');
        link.href = `data:${file.contentType};base64,${file.base64}`;
        link.download = file.fileName;
        link.click();
      },
      error: () => this.error.set('No se pudo descargar el PDF.'),
    });
  }

  updateFilter(key: 'customerId' | 'startDate' | 'endDate', value: number | string) {
    this.filters.update(current => ({
      ...current,
      [key]: value,
    }));
  }


  formatDate(value: string) {
    return new Date(value).toLocaleString('es-CO', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  private today() {
    return new Date().toISOString().slice(0, 10);
  }
}
