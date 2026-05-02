import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/http/api.service';
import { Account, AccountRequest, AccountType } from '../../core/models/account.model';
import { Customer } from '../../core/models/customer.model';

@Component({
  selector: 'app-accounts-page',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './accounts-page.component.html',
  styleUrl: './accounts-page.component.css',
})
export class AccountsPageComponent {
  private readonly api = inject(ApiService);

  readonly accounts = signal<Account[]>([]);
  readonly customers = signal<Customer[]>([]);
  readonly search = signal('');
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly showForm = signal(false);

  readonly form = signal<AccountRequest>({
    number: '',
    type: 'SAVINGS',
    initialBalance: 0,
    customerId: 0,
    active: true,
  });

  readonly filteredAccounts = computed(() => {
    const term = this.search().trim().toLowerCase();

    if (!term) {
      return this.accounts();
    }

    return this.accounts().filter(account =>
      account.number.toLowerCase().includes(term) ||
      account.type.toLowerCase().includes(term) ||
      account.customerName.toLowerCase().includes(term),
    );
  });

  constructor() {
    this.loadAccounts();
    this.loadCustomers();
  }

  loadAccounts() {
    this.loading.set(true);
    this.error.set(null);

    this.api.getAccounts().subscribe({
      next: accounts => {
        this.accounts.set(accounts);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('No se pudieron cargar las cuentas.');
        this.loading.set(false);
      },
    });
  }

  loadCustomers() {
    this.api.getCustomers().subscribe({
      next: customers => this.customers.set(customers.filter(customer => customer.active)),
      error: () => this.error.set('No se pudieron cargar los clientes.'),
    });
  }

  openCreateForm() {
    this.form.set({
      number: '',
      type: 'SAVINGS',
      initialBalance: 0,
      customerId: this.customers()[0]?.id ?? 0,
      active: true,
    });

    this.showForm.set(true);
  }

  closeForm() {
    this.showForm.set(false);
  }

  saveAccount() {
    const body = this.form();

    if (!body.customerId) {
      this.error.set('Selecciona un cliente para crear la cuenta.');
      return;
    }

    this.api.createAccount(body).subscribe({
      next: () => {
        this.closeForm();
        this.loadAccounts();
      },
      error: () => this.error.set('No se pudo crear la cuenta.'),
    });
  }

  updateForm<K extends keyof AccountRequest>(key: K, value: AccountRequest[K]) {
    this.form.update(current => ({
      ...current,
      [key]: value,
    }));
  }

  updateType(value: string) {
    this.updateForm('type', value as AccountType);
  }
}
