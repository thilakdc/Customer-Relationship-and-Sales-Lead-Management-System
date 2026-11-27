export type CompanyStatus = 'ACTIVE' | 'INACTIVE';
export type LeadStatus = 'NEW' | 'CONTACTED' | 'QUALIFIED' | 'DISQUALIFIED' | 'CONVERTED';
export type LeadRating = 'HOT' | 'WARM' | 'COLD';
export type ActivityType = 'CALL' | 'MEETING' | 'FOLLOW_UP' | 'EMAIL_LOG';
export type OpportunityStage =
  | 'PROSPECTING'
  | 'PROPOSAL'
  | 'NEGOTIATION'
  | 'CLOSED_WON'
  | 'CLOSED_LOST';

export interface Company {
  companyId: number | null;
  companyName: string;
  industry: string;
  website: string | null;
  city: string;
  phone: string;
  status: CompanyStatus;
}

export interface Contact {
  contactId: number | null;
  companyId: number;
  firstName: string;
  lastName: string;
  designation: string | null;
  email: string;
  phone: string;
}

export interface Lead {
  leadId: number | null;
  leadSource: string;
  companyId: number;
  contactId: number | null;
  assignedTo: string;
  createdDate: string;
  status: LeadStatus;
  rating: LeadRating | null;
  notes: string | null;
}

export interface Activity {
  activityId: number | null;
  leadId: number;
  activityType: ActivityType;
  subject: string;
  dueDate: string;
  completedDate: string | null;
  outcome: string | null;
  notes: string | null;
}

export interface Opportunity {
  opportunityId: number | null;
  leadId: number;
  opportunityName: string;
  estimatedValue: number;
  expectedCloseDate: string;
  stage: OpportunityStage;
  probability: number | null;
}

export interface ApiErrorResponse {
  timestamp?: string;
  status?: number;
  error?: string;
  message?: string;
  fieldErrors?: Record<string, string>;
}
