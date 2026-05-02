import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/http/api.service';
import { Account } from '../../core/models/account.model';
import { Movement, MovementRequest, MovementType } from '../../core/models/movement.model';

@Component({
  selector: 'app-movements-page',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './movements-page.component.html',
  styleUrl: './movements-page.component.css',
})
export class MovementsPageComponent {
  private readonly api = inject(ApiService);

  readonly movements = signal<Movement[]>([]);
  readonly accounts = signal<Account[]>([]);
  readonly search = signal('');
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly showForm = signal(false);

  readonly form = signal<MovementRequest>({
    accountNumber: '',
    type: 'CREDIT',
    amount: 0,
  });

  readonly filteredMovements = computed(() => {
    const term = this.search().trim().toLowerCase();

    if (!term) {
      return this.movements();
    }

    return this.movements().filter(movement =>
      movement.accountNumber.toLowerCase().includes(term) ||
      movement.type.toLowerCase().includes(term) ||
      movement.amount.toString().includes(term),
    );
  });

  constructor() {
    this.loadMovements();
    this.loadAccounts();
  }

  loadMovements() {
    this.loading.set(true);
    this.error.set(null);

    this.api.getMovements().subscribe({
      next: movements => {
        this.movements.set(movements);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('No se pudieron cargar los movimientos.');
        this.loading.set(false);
      },
    });
  }

  loadAccounts() {
    this.api.getAccounts().subscribe({
      next: accounts => this.accounts.set(accounts.filter(account => account.active)),
      error: () => this.error.set('No se pudieron cargar las cuentas.'),
    });
  }

  openCreateForm() {
    this.form.set({
      accountNumber: this.accounts()[0]?.number ?? '',
      type: 'CREDIT',
      amount: 0,
    });

    this.showForm.set(true);
  }

  closeForm() {
    this.showForm.set(false);
  }

  saveMovement() {
    const body = this.form();

    if (!body.accountNumber) {
      this.error.set('Selecciona una cuenta.');
      return;
    }

    if (body.amount <= 0) {
      this.error.set('El valor debe ser mayor a cero.');
      return;
    }

    this.api.createMovement(body).subscribe({
      next: () => {
        this.closeForm();
        this.loadMovements();
      },
      error: () => this.error.set('No se pudo registrar el movimiento.'),
    });
  }

  updateForm<K extends keyof MovementRequest>(key: K, value: MovementRequest[K]) {
    this.form.update(current => ({
      ...current,
      [key]: value,
    }));
  }

  updateType(value: string) {
    this.updateForm('type', value as MovementType);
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
}
