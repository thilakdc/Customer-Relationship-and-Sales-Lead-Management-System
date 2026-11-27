import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { combineLatest } from 'rxjs';
import { ApiService } from '../../core/api.service';
import { Company, CompanyStatus, Contact } from '../../core/models';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog/confirm-dialog.component';
import { LoadingSpinnerComponent } from '../../shared/loading-spinner/loading-spinner.component';
import { ScrollRevealDirective } from '../../shared/scroll-reveal.directive';
import { StatusBadgeComponent } from '../../shared/status-badge/status-badge.component';

type DirectoryTab = 'companies' | 'contacts';
type DeleteTarget = { type: DirectoryTab; id: number; label: string } | null;

@Component({
  selector: 'app-directory',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, StatusBadgeComponent, ConfirmDialogComponent, LoadingSpinnerComponent, ScrollRevealDirective],
  templateUrl: './directory.component.html'
})
export class DirectoryComponent implements OnInit {
  companies: Company[] = [];
  contacts: Contact[] = [];
  tab: DirectoryTab = 'companies';
  companyQuery = '';
  contactQuery = '';
  showCompanyForm = false;
  showContactForm = false;
  editingCompany: Company | null = null;
  editingContact: Contact | null = null;
  deleteTarget: DeleteTarget = null;

  readonly companyForm = this.fb.nonNullable.group({
    companyName: ['', Validators.required],
    industry: ['', Validators.required],
    website: ['', Validators.pattern(/^https?:\/\/[^\s.]+\.[^\s]+$/i)],
    city: ['', Validators.required],
    phone: ['', [Validators.required, Validators.pattern(/^\d{10,15}$/)]],
    status: ['ACTIVE' as CompanyStatus, Validators.required]
  });

  readonly contactForm = this.fb.nonNullable.group({
    companyId: [0, [Validators.required, Validators.min(1)]],
    firstName: ['', Validators.required],
    lastName: ['', Validators.required],
    designation: [''],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', Validators.required]
  });

  constructor(private readonly fb: FormBuilder, readonly api: ApiService) {}

  ngOnInit(): void {
    this.reload();
  }

  get filteredCompanies(): Company[] {
    const query = this.companyQuery.trim().toLowerCase();
    return this.companies.filter(company =>
      [company.companyName, company.industry, company.city, company.phone].some(value => value.toLowerCase().includes(query))
    );
  }

  get filteredContacts(): Contact[] {
    const query = this.contactQuery.trim().toLowerCase();
    return this.contacts.filter(contact =>
      [contact.firstName, contact.lastName, contact.designation ?? '', contact.email, this.companyName(contact.companyId)]
        .some(value => value.toLowerCase().includes(query))
    );
  }

  reload(): void {
    combineLatest([this.api.getCompanies(), this.api.getContacts()]).subscribe({
      next: ([companies, contacts]) => {
        this.companies = companies;
        this.contacts = contacts;
      },
      error: () => undefined
    });
  }

  companyName(id: number): string {
    return this.companies.find(company => company.companyId === id)?.companyName ?? `Company #${id}`;
  }

  setQuery(type: DirectoryTab, event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    if (type === 'companies') this.companyQuery = value;
    else this.contactQuery = value;
  }

  openCompany(company?: Company): void {
    this.editingCompany = company ?? null;
    this.companyForm.reset({
      companyName: company?.companyName ?? '',
      industry: company?.industry ?? '',
      website: company?.website ?? '',
      city: company?.city ?? '',
      phone: company?.phone ?? '',
      status: company?.status ?? 'ACTIVE'
    });
    this.showCompanyForm = true;
  }

  saveCompany(): void {
    if (this.companyForm.invalid) {
      this.companyForm.markAllAsTouched();
      return;
    }
    const value = this.companyForm.getRawValue();
    const body: Company = {
      companyId: this.editingCompany?.companyId ?? null,
      companyName: value.companyName.trim(),
      industry: value.industry.trim(),
      website: value.website.trim() || null,
      city: value.city.trim(),
      phone: value.phone,
      status: value.status
    };
    const request = this.editingCompany?.companyId
      ? this.api.updateCompany(this.editingCompany.companyId, body)
      : this.api.createCompany(body);
    request.subscribe({
      next: () => {
        this.showCompanyForm = false;
        this.reload();
      },
      error: () => undefined
    });
  }

  openContact(contact?: Contact): void {
    this.editingContact = contact ?? null;
    this.contactForm.reset({
      companyId: contact?.companyId ?? 0,
      firstName: contact?.firstName ?? '',
      lastName: contact?.lastName ?? '',
      designation: contact?.designation ?? '',
      email: contact?.email ?? '',
      phone: contact?.phone ?? ''
    });
    this.showContactForm = true;
  }

  saveContact(): void {
    if (this.contactForm.invalid) {
      this.contactForm.markAllAsTouched();
      return;
    }
    const value = this.contactForm.getRawValue();
    const body: Contact = {
      contactId: this.editingContact?.contactId ?? null,
      companyId: Number(value.companyId),
      firstName: value.firstName.trim(),
      lastName: value.lastName.trim(),
      designation: value.designation.trim() || null,
      email: value.email.trim(),
      phone: value.phone.trim()
    };
    const request = this.editingContact?.contactId
      ? this.api.updateContact(this.editingContact.contactId, body)
      : this.api.createContact(body);
    request.subscribe({
      next: () => {
        this.showContactForm = false;
        this.reload();
      },
      error: () => undefined
    });
  }

  askDelete(target: Exclude<DeleteTarget, null>): void {
    this.deleteTarget = target;
  }

  confirmDelete(): void {
    if (!this.deleteTarget) return;
    const target = this.deleteTarget;
    const request = target.type === 'companies'
      ? this.api.deleteCompany(target.id)
      : this.api.deleteContact(target.id);
    request.subscribe({
      next: () => {
        this.deleteTarget = null;
        this.reload();
      },
      error: () => {
        this.deleteTarget = null;
      }
    });
  }

  invalid(form: 'company' | 'contact', field: string): boolean {
    if (form === 'company') {
      const control = this.companyForm.get(field);
      return !!control && control.invalid && control.touched;
    }
    const control = this.contactForm.get(field);
    return !!control && control.invalid && control.touched;
  }
}
