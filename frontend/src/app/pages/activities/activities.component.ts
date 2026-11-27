import { CommonModule, DatePipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { combineLatest } from 'rxjs';
import { ApiService } from '../../core/api.service';
import { Activity, ActivityType, Lead } from '../../core/models';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog/confirm-dialog.component';
import { LoadingSpinnerComponent } from '../../shared/loading-spinner/loading-spinner.component';
import { ScrollRevealDirective } from '../../shared/scroll-reveal.directive';
import { StatusBadgeComponent } from '../../shared/status-badge/status-badge.component';

type ActivityFilter = 'ALL' | 'OVERDUE' | 'TODAY' | 'UPCOMING' | 'COMPLETED';

@Component({
  selector: 'app-activities',
  standalone: true,
  imports: [CommonModule, DatePipe, FormsModule, ReactiveFormsModule, StatusBadgeComponent, ConfirmDialogComponent, LoadingSpinnerComponent, ScrollRevealDirective],
  templateUrl: './activities.component.html'
})
export class ActivitiesComponent implements OnInit {
  activities: Activity[] = [];
  leads: Lead[] = [];
  filter: ActivityFilter = 'ALL';
  showForm = false;
  deleteActivityId: number | null = null;
  readonly types: ActivityType[] = ['CALL', 'MEETING', 'FOLLOW_UP', 'EMAIL_LOG'];

  readonly activityForm = this.fb.nonNullable.group({
    leadId: [0, [Validators.required, Validators.min(1)]],
    activityType: ['CALL' as ActivityType, Validators.required],
    subject: ['', Validators.required],
    dueDate: [this.nextHourLocal(), Validators.required],
    outcome: ['Pending'],
    notes: ['']
  });

  constructor(private readonly fb: FormBuilder, readonly api: ApiService) {}

  ngOnInit(): void {
    this.reload();
  }

  get filteredActivities(): Activity[] {
    return [...this.activities]
      .filter(activity => {
        const bucket = this.bucket(activity);
        return this.filter === 'ALL' || bucket === this.filter;
      })
      .sort((a, b) => b.dueDate.localeCompare(a.dueDate));
  }

  get overdueCount(): number {
    return this.activities.filter(activity => this.bucket(activity) === 'OVERDUE').length;
  }

  get dueTodayCount(): number {
    return this.activities.filter(activity => this.bucket(activity) === 'TODAY').length;
  }

  get completedCount(): number {
    return this.activities.filter(activity => !!activity.completedDate).length;
  }

  reload(): void {
    combineLatest([this.api.getActivities(), this.api.getLeads()]).subscribe({
      next: ([activities, leads]) => {
        this.activities = activities;
        this.leads = leads;
      },
      error: () => undefined
    });
  }

  leadLabel(id: number): string {
    const lead = this.leads.find(item => item.leadId === id);
    return lead ? `${lead.leadSource} · ${lead.assignedTo}` : `Lead #${id}`;
  }

  bucket(activity: Activity): ActivityFilter {
    if (activity.completedDate) return 'COMPLETED';
    const due = new Date(activity.dueDate);
    if (due.getTime() < Date.now()) return 'OVERDUE';
    if (due.toDateString() === new Date().toDateString()) return 'TODAY';
    return 'UPCOMING';
  }

  activityClass(activity: Activity): string {
    const bucket = this.bucket(activity);
    return bucket === 'OVERDUE' ? 'due-overdue'
      : bucket === 'TODAY' ? 'due-today'
        : bucket === 'COMPLETED' ? 'due-completed' : '';
  }

  openCreateForm(): void {
    this.activityForm.reset({
      leadId: 0,
      activityType: 'CALL',
      subject: '',
      dueDate: this.nextHourLocal(),
      outcome: 'Pending',
      notes: ''
    });
    this.showForm = true;
  }

  saveActivity(): void {
    if (this.activityForm.invalid) {
      this.activityForm.markAllAsTouched();
      return;
    }
    const value = this.activityForm.getRawValue();
    const data: Activity = {
      activityId: null,
      leadId: Number(value.leadId),
      activityType: value.activityType,
      subject: value.subject.trim(),
      dueDate: value.dueDate,
      completedDate: null,
      outcome: value.outcome.trim() || 'Pending',
      notes: value.notes.trim() || null
    };
    this.api.createActivity(data).subscribe({
      next: () => {
        this.showForm = false;
        this.reload();
      },
      error: () => undefined
    });
  }

  markCompleted(activity: Activity): void {
    if (activity.activityId === null || activity.completedDate) return;
    const data: Activity = {
      ...activity,
      completedDate: this.nowLocalDateTime(),
      outcome: 'Completed'
    };
    this.api.updateActivity(activity.activityId, data).subscribe({
      next: updated => {
        this.activities = this.activities.map(item => item.activityId === updated.activityId ? updated : item);
      },
      error: () => undefined
    });
  }

  askDelete(activity: Activity): void {
    this.deleteActivityId = activity.activityId;
  }

  confirmDelete(): void {
    if (this.deleteActivityId === null) return;
    this.api.deleteActivity(this.deleteActivityId).subscribe({
      next: () => {
        this.deleteActivityId = null;
        this.reload();
      },
      error: () => this.deleteActivityId = null
    });
  }

  private nextHourLocal(): string {
    const date = new Date();
    date.setHours(date.getHours() + 1, 0, 0, 0);
    return this.formatLocalDateTime(date);
  }

  private nowLocalDateTime(): string {
    return this.formatLocalDateTime(new Date());
  }

  private formatLocalDateTime(date: Date): string {
    const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
    return localDate.toISOString().slice(0, 19);
  }
}
