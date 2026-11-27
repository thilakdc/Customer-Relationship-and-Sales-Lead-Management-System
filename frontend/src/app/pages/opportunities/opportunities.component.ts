import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { combineLatest } from 'rxjs';
import { ApiService } from '../../core/api.service';
import { Lead, Opportunity, OpportunityStage } from '../../core/models';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog/confirm-dialog.component';
import { LoadingSpinnerComponent } from '../../shared/loading-spinner/loading-spinner.component';
import { ScrollRevealDirective } from '../../shared/scroll-reveal.directive';
import { StatusBadgeComponent } from '../../shared/status-badge/status-badge.component';

type PipelineView = 'board' | 'list';

@Component({
  selector: 'app-opportunities',
  standalone: true,
  imports: [CommonModule, CurrencyPipe, DatePipe, FormsModule, StatusBadgeComponent, ConfirmDialogComponent, LoadingSpinnerComponent, ScrollRevealDirective],
  templateUrl: './opportunities.component.html'
})
export class OpportunitiesComponent implements OnInit {
  opportunities: Opportunity[] = [];
  leads: Lead[] = [];
  view: PipelineView = 'board';
  stageFilter: OpportunityStage | 'ALL' = 'ALL';
  closeFrom = '';
  closeTo = '';
  deleteId: number | null = null;
  readonly stages: OpportunityStage[] = ['PROSPECTING', 'PROPOSAL', 'NEGOTIATION', 'CLOSED_WON', 'CLOSED_LOST'];

  constructor(readonly api: ApiService) {}

  ngOnInit(): void {
    this.reload();
  }

  get filteredOpportunities(): Opportunity[] {
    return this.opportunities.filter(opportunity =>
      (this.stageFilter === 'ALL' || opportunity.stage === this.stageFilter)
      && (!this.closeFrom || opportunity.expectedCloseDate >= this.closeFrom)
      && (!this.closeTo || opportunity.expectedCloseDate <= this.closeTo)
    ).sort((a, b) => a.expectedCloseDate.localeCompare(b.expectedCloseDate));
  }

  get openValue(): number {
    return this.filteredOpportunities
      .filter(item => item.stage !== 'CLOSED_WON' && item.stage !== 'CLOSED_LOST')
      .reduce((sum, item) => sum + Number(item.estimatedValue), 0);
  }

  get wonValue(): number {
    return this.opportunities
      .filter(item => item.stage === 'CLOSED_WON')
      .reduce((sum, item) => sum + Number(item.estimatedValue), 0);
  }

  byStage(stage: OpportunityStage): Opportunity[] {
    return this.filteredOpportunities.filter(item => item.stage === stage);
  }

  stageTotal(stage: OpportunityStage): number {
    return this.byStage(stage).reduce((sum, item) => sum + Number(item.estimatedValue), 0);
  }

  leadLabel(leadId: number): string {
    const lead = this.leads.find(item => item.leadId === leadId);
    return lead ? `${lead.leadSource} · ${lead.assignedTo}` : `Lead #${leadId}`;
  }

  changeStage(opportunity: Opportunity, event: Event): void {
    const stage = (event.target as HTMLSelectElement).value as OpportunityStage;
    if (!opportunity.opportunityId || stage === opportunity.stage) return;
    const body = { ...opportunity, stage };
    this.api.updateOpportunity(opportunity.opportunityId, body).subscribe({
      next: updated => {
        this.opportunities = this.opportunities.map(item =>
          item.opportunityId === updated.opportunityId ? updated : item
        );
      },
      error: () => undefined
    });
  }

  askDelete(opportunity: Opportunity): void {
    this.deleteId = opportunity.opportunityId;
  }

  confirmDelete(): void {
    if (this.deleteId === null) return;
    this.api.deleteOpportunity(this.deleteId).subscribe({
      next: () => {
        this.deleteId = null;
        this.reload();
      },
      error: () => this.deleteId = null
    });
  }

  reload(): void {
    combineLatest([this.api.getOpportunities(), this.api.getLeads()]).subscribe({
      next: ([opportunities, leads]) => {
        this.opportunities = opportunities;
        this.leads = leads;
      },
      error: () => undefined
    });
  }
}
