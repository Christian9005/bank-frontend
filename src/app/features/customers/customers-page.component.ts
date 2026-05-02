import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/http/api.service';
import { Customer, CustomerRequest } from '../../core/models/customer.model';

@Component({
  selector: 'app-customers-page',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './customers-page.component.html',
  styleUrl: './customers-page.component.css',
})
export class CustomersPageComponent {
  private readonly api = inject(ApiService);

  readonly customers = signal<Customer[]>([]);
  readonly search = signal('');
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly showForm = signal(false);
  readonly editingCustomer = signal<Customer | null>(null);

  readonly form = signal<CustomerRequest>({
    name: '',
    gender: '',
    age: 0,
    identification: '',
    address: '',
    phone: '',
    password: '',
    active: true,
  });

  readonly filteredCustomers = computed(() => {
    const term = this.search().trim().toLowerCase();

    if (!term) {
      return this.customers();
    }

    return this.customers().filter(customer =>
      customer.name.toLowerCase().includes(term) ||
      customer.identification.toLowerCase().includes(term) ||
      customer.phone?.toLowerCase().includes(term),
    );
  });

  constructor() {
    this.loadCustomers();
  }

  loadCustomers() {
    this.loading.set(true);
    this.error.set(null);

    this.api.getCustomers().subscribe({
      next: customers => {
        this.customers.set(customers);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('No se pudieron cargar los clientes.');
        this.loading.set(false);
      },
    });
  }

  openCreateForm() {
    this.editingCustomer.set(null);
    this.form.set({
      name: '',
      gender: '',
      age: 0,
      identification: '',
      address: '',
      phone: '',
      password: '',
      active: true,
    });
    this.showForm.set(true);
  }

  openEditForm(customer: Customer) {
    this.editingCustomer.set(customer);
    this.form.set({
      name: customer.name,
      gender: customer.gender ?? '',
      age: customer.age ?? 0,
      identification: customer.identification,
      address: customer.address ?? '',
      phone: customer.phone ?? '',
      password: '',
      active: customer.active,
    });
    this.showForm.set(true);
  }

  closeForm() {
    this.showForm.set(false);
    this.editingCustomer.set(null);
  }

  saveCustomer() {
    const customer = this.editingCustomer();
    const body = this.form();

    if (customer) {
      this.api.updateCustomer(customer.id, body).subscribe({
        next: () => {
          this.closeForm();
          this.loadCustomers();
        },
        error: () => this.error.set('No se pudo actualizar el cliente.'),
      });

      return;
    }

    this.api.createCustomer(body).subscribe({
      next: () => {
        this.closeForm();
        this.loadCustomers();
      },
      error: () => this.error.set('No se pudo crear el cliente.'),
    });
  }

  deleteCustomer(customer: Customer) {
    const confirmed = confirm(`¿Eliminar cliente ${customer.name}?`);

    if (!confirmed) {
      return;
    }

    this.api.deleteCustomer(customer.id).subscribe({
      next: () => this.loadCustomers(),
      error: () => this.error.set('No se pudo eliminar el cliente.'),
    });
  }

  updateForm<K extends keyof CustomerRequest>(key: K, value: CustomerRequest[K]) {
    this.form.update(current => ({
      ...current,
      [key]: value,
    }));
  }
}
