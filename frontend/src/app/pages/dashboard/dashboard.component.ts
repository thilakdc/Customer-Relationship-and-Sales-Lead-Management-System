import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { combineLatest } from 'rxjs';
import { ApiService } from '../../core/api.service';
import { Activity, Company, Lead, LeadStatus, Opportunity } from '../../core/models';
import { LoadingSpinnerComponent } from '../../shared/loading-spinner/loading-spinner.component';
import { ScrollRevealDirective } from '../../shared/scroll-reveal.directive';
import { StatusBadgeComponent } from '../../shared/status-badge/status-badge.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, CurrencyPipe, DatePipe, RouterLink, StatusBadgeComponent, LoadingSpinnerComponent, ScrollRevealDirective],
  templateUrl: './dashboard.component.html'
})
export class DashboardComponent implements OnInit {
  companies: Company[] = [];
  leads: Lead[] = [];
  activities: Activity[] = [];
  opportunities: Opportunity[] = [];
  readonly today = new Date();
  readonly statuses: LeadStatus[] = ['NEW', 'CONTACTED', 'QUALIFIED', 'CONVERTED', 'DISQUALIFIED'];

  constructor(readonly api: ApiService) {}

  ngOnInit(): void {
    combineLatest([
      this.api.getCompanies(),
      this.api.getLeads(),
      this.api.getActivities(),
      this.api.getOpportunities()
    ]).subscribe({
      next: ([companies, leads, activities, opportunities]) => {
        this.companies = companies;
        this.leads = leads;
        this.activities = activities;
        this.opportunities = opportunities;
      },
      error: () => undefined
    });
  }

  get activeLeadCount(): number {
    return this.leads.filter(lead => ['NEW', 'CONTACTED', 'QUALIFIED'].includes(lead.status)).length;
  }

  get overdueActivities(): Activity[] {
    const now = Date.now();
    return this.activities.filter(activity => !activity.completedDate && new Date(activity.dueDate).getTime() < now);
  }

  get openPipelineValue(): number {
    return this.opportunities
      .filter(item => item.stage !== 'CLOSED_WON' && item.stage !== 'CLOSED_LOST')
      .reduce((sum, item) => sum + Number(item.estimatedValue), 0);
  }

  get wonRevenue(): number {
    return this.opportunities
      .filter(item => item.stage === 'CLOSED_WON')
      .reduce((sum, item) => sum + Number(item.estimatedValue), 0);
  }

  get focusActivities(): Activity[] {
    const cutoff = Date.now() + 7 * 24 * 60 * 60 * 1000;
    return this.activities
      .filter(activity => !activity.completedDate && new Date(activity.dueDate).getTime() <= cutoff)
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
      .slice(0, 7);
  }

  countByStatus(status: LeadStatus): number {
    return this.leads.filter(lead => lead.status === status).length;
  }

  statusPercent(status: LeadStatus): number {
    const count = this.countByStatus(status);
    return count ? Math.max(4, count / this.leads.length * 100) : 0;
  }

  dueClass(activity: Activity): string {
    const due = new Date(activity.dueDate);
    if (activity.completedDate) return 'due-completed';
    if (due.getTime() < Date.now()) return 'due-overdue';
    if (due.toDateString() === new Date().toDateString()) return 'due-today';
    return '';
  }
}
