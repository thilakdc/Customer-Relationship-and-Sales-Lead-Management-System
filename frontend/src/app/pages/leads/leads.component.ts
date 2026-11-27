import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { EMPTY, combineLatest, switchMap } from 'rxjs';
import { ApiService } from '../../core/api.service';
import { Company, Contact, Lead, LeadRating, LeadStatus, Opportunity } from '../../core/models';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog/confirm-dialog.component';
import { LoadingSpinnerComponent } from '../../shared/loading-spinner/loading-spinner.component';
import { ScrollRevealDirective } from '../../shared/scroll-reveal.directive';
import { StatusBadgeComponent } from '../../shared/status-badge/status-badge.component';

@Component({
  selector: 'app-leads',
  standalone: true,
  imports: [CommonModule, CurrencyPipe, DatePipe, FormsModule, ReactiveFormsModule, StatusBadgeComponent, ConfirmDialogComponent, LoadingSpinnerComponent, ScrollRevealDirective],
  templateUrl: './leads.component.html'
})
export class LeadsComponent implements OnInit {
  companies: Company[] = [];
  contacts: Contact[] = [];
  leads: Lead[] = [];
  opportunities: Opportunity[] = [];
  selectedLead: Lead | null = null;
  statusFilter: LeadStatus | 'ALL' = 'ALL';
  ratingFilter: LeadRating | 'ALL' = 'ALL';
  assigneeFilter = '';
  showLeadForm = false;
  showOpportunityForm = false;
  editingLead: Lead | null = null;
  deleteLeadId: number | null = null;

  readonly statuses: LeadStatus[] = ['NEW', 'CONTACTED', 'QUALIFIED', 'DISQUALIFIED', 'CONVERTED'];
  readonly ratings: LeadRating[] = ['HOT', 'WARM', 'COLD'];
  readonly leadForm = this.fb.nonNullable.group({
    leadSource: ['', Validators.required],
    companyName: ['', Validators.required],
    companyId: [0, [Validators.required, Validators.min(1)]],
    companyIndustry: [''],
    companyCity: [''],
    companyPhone: [''],
    contactId: [0],
    assignedTo: ['', Validators.required],
    createdDate: [new Date().toISOString().slice(0, 10), Validators.required],
    status: ['NEW' as LeadStatus, Validators.required],
    rating: [''],
    notes: ['']
  });
  readonly opportunityForm = this.fb.nonNullable.group({
    opportunityName: ['', Validators.required],
    estimatedValue: [0, [Validators.required, Validators.min(0.01)]],
    expectedCloseDate: ['', Validators.required],
    probability: [20, [Validators.min(0), Validators.max(100)]]
  });

  constructor(private readonly fb: FormBuilder, readonly api: ApiService) {}

  ngOnInit(): void {
    this.reload();
  }

  get filteredLeads(): Lead[] {
    const assignee = this.assigneeFilter.trim().toLowerCase();
    return this.leads.filter(lead =>
      (this.statusFilter === 'ALL' || lead.status === this.statusFilter)
      && (this.ratingFilter === 'ALL' || lead.rating === this.ratingFilter)
      && (!assignee || lead.assignedTo.toLowerCase().includes(assignee))
    );
  }

  get companyContacts(): Contact[] {
    const companyId = Number(this.leadForm.controls.companyId.value);
    return this.contacts.filter(contact => contact.companyId === companyId);
  }

  get creatingNewCompany(): boolean {
    return this.leadForm.controls.companyName.value.trim().length > 0
      && this.leadForm.controls.companyId.value === 0;
  }

  get selectedOpportunities(): Opportunity[] {
    return this.selectedLead
      ? this.opportunities.filter(opportunity => opportunity.leadId === this.selectedLead?.leadId)
      : [];
  }

  get selectedCanConvert(): boolean {
    return this.selectedLead?.status === 'QUALIFIED' || this.selectedLead?.status === 'CONVERTED';
  }

  reload(): void {
    combineLatest([
      this.api.getCompanies(),
      this.api.getContacts(),
      this.api.getLeads(),
      this.api.getOpportunities()
    ]).subscribe({
      next: ([companies, contacts, leads, opportunities]) => {
        this.companies = companies;
        this.contacts = contacts;
        this.leads = leads;
        this.opportunities = opportunities;
        if (this.selectedLead?.leadId) {
          this.selectedLead = leads.find(lead => lead.leadId === this.selectedLead?.leadId) ?? null;
        }
      },
      error: () => undefined
    });
  }

  companyName(id: number): string {
    return this.companies.find(company => company.companyId === id)?.companyName ?? `Company #${id}`;
  }

  contactName(id: number | null): string {
    if (id === null) return 'No contact linked';
    const contact = this.contacts.find(item => item.contactId === id);
    return contact ? `${contact.firstName} ${contact.lastName}` : `Contact #${id}`;
  }

  openLeadForm(lead?: Lead): void {
    this.editingLead = lead ?? null;
    this.leadForm.reset({
      leadSource: lead?.leadSource ?? '',
      companyName: lead ? this.companyName(lead.companyId) : '',
      companyId: lead?.companyId ?? 0,
      companyIndustry: '',
      companyCity: '',
      companyPhone: '',
      contactId: lead?.contactId ?? 0,
      assignedTo: lead?.assignedTo ?? '',
      createdDate: lead?.createdDate ?? new Date().toISOString().slice(0, 10),
      status: lead?.status ?? 'NEW',
      rating: lead?.rating ?? '',
      notes: lead?.notes ?? ''
    });
    this.updateCompanyValidators();
    this.showLeadForm = true;
  }

  onCompanyNameInput(): void {
    const companyName = this.leadForm.controls.companyName.value.trim().toLowerCase();
    const company = this.companies.find(item => item.companyName.trim().toLowerCase() === companyName);
    const companyId = company?.companyId ?? 0;
    if (this.leadForm.controls.companyId.value !== companyId) {
      this.leadForm.controls.companyId.setValue(companyId);
      this.leadForm.controls.contactId.setValue(0);
    }
    this.updateCompanyValidators();
  }

  private updateCompanyValidators(): void {
    const companyId = this.leadForm.controls.companyId;
    const industry = this.leadForm.controls.companyIndustry;
    const city = this.leadForm.controls.companyCity;
    const phone = this.leadForm.controls.companyPhone;

    if (this.creatingNewCompany) {
      companyId.clearValidators();
      industry.setValidators(Validators.required);
      city.setValidators(Validators.required);
      phone.setValidators([Validators.required, Validators.pattern(/^\d{10,15}$/)]);
    } else {
      companyId.setValidators([Validators.required, Validators.min(1)]);
      industry.clearValidators();
      city.clearValidators();
      phone.clearValidators();
    }

    companyId.updateValueAndValidity({ emitEvent: false });
    industry.updateValueAndValidity({ emitEvent: false });
    city.updateValueAndValidity({ emitEvent: false });
    phone.updateValueAndValidity({ emitEvent: false });
  }

  saveLead(): void {
    if (this.leadForm.invalid) {
      this.leadForm.markAllAsTouched();
      return;
    }
    const value = this.leadForm.getRawValue();
    const saveForCompany = (companyId: number) => {
      const body: Lead = {
        leadId: this.editingLead?.leadId ?? null,
        leadSource: value.leadSource.trim(),
        companyId,
        contactId: Number(value.contactId) || null,
        assignedTo: value.assignedTo.trim(),
        createdDate: value.createdDate,
        status: value.status,
        rating: value.rating ? value.rating as LeadRating : null,
        notes: value.notes.trim() || null
      };
      return this.editingLead?.leadId
        ? this.api.updateLead(this.editingLead.leadId, body)
        : this.api.createLead(body);
    };

    const request = this.creatingNewCompany
      ? this.api.createCompany({
        companyId: null,
        companyName: value.companyName.trim(),
        industry: value.companyIndustry.trim(),
        website: null,
        city: value.companyCity.trim(),
        phone: value.companyPhone.trim(),
        status: 'ACTIVE'
      }).pipe(switchMap(company => {
        if (company.companyId === null) {
          this.api.errorMessage.set('The company was created, but its ID was not returned. The lead was not saved.');
          return EMPTY;
        }
        this.companies = [...this.companies, company];
        this.leadForm.controls.companyId.setValue(company.companyId);
        this.updateCompanyValidators();
        return saveForCompany(company.companyId);
      }))
      : saveForCompany(Number(value.companyId));

    request.subscribe({
      next: lead => {
        this.showLeadForm = false;
        this.reload();
        this.selectedLead = lead;
      },
      error: (error: unknown) => {
        if (!this.api.errorMessage()) {
          this.api.errorMessage.set(error instanceof Error ? error.message : 'Unable to save the lead.');
        }
      }
    });
  }

  askDelete(lead: Lead): void {
    this.deleteLeadId = lead.leadId;
  }

  confirmDelete(): void {
    if (this.deleteLeadId === null) return;
    this.api.deleteLead(this.deleteLeadId).subscribe({
      next: () => {
        if (this.selectedLead?.leadId === this.deleteLeadId) this.selectedLead = null;
        this.deleteLeadId = null;
        this.reload();
      },
      error: () => this.deleteLeadId = null
    });
  }

  openOpportunityForm(): void {
    this.opportunityForm.reset({
      opportunityName: this.selectedLead ? `${this.companyName(this.selectedLead.companyId)} opportunity` : '',
      estimatedValue: 0,
      expectedCloseDate: '',
      probability: 20
    });
    this.showOpportunityForm = true;
  }

  createOpportunity(): void {
    if (!this.selectedLead || this.opportunityForm.invalid) {
      this.opportunityForm.markAllAsTouched();
      return;
    }
    const value = this.opportunityForm.getRawValue();
    const body: Opportunity = {
      opportunityId: null,
      leadId: this.selectedLead.leadId!,
      opportunityName: value.opportunityName.trim(),
      estimatedValue: Number(value.estimatedValue),
      expectedCloseDate: value.expectedCloseDate,
      stage: 'PROSPECTING',
      probability: Number(value.probability)
    };
    this.api.createOpportunity(body).subscribe({
      next: () => {
        this.showOpportunityForm = false;
        this.reload();
      },
      error: () => undefined
    });
  }

  fieldInvalid(field: string): boolean {
    const control = this.leadForm.get(field);
    return !!control && control.invalid && control.touched;
  }

  opportunityFieldInvalid(field: string): boolean {
    const control = this.opportunityForm.get(field);
    return !!control && control.invalid && control.touched;
  }
}
