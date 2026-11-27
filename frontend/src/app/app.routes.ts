import { Routes } from '@angular/router';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { DirectoryComponent } from './pages/directory/directory.component';
import { LeadsComponent } from './pages/leads/leads.component';
import { ActivitiesComponent } from './pages/activities/activities.component';
import { OpportunitiesComponent } from './pages/opportunities/opportunities.component';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
  { path: 'dashboard', component: DashboardComponent, title: 'Dashboard · Northstar CRM' },
  { path: 'directory', component: DirectoryComponent, title: 'Directory · Northstar CRM' },
  { path: 'leads', component: LeadsComponent, title: 'Leads · Northstar CRM' },
  { path: 'activities', component: ActivitiesComponent, title: 'Activities · Northstar CRM' },
  { path: 'opportunities', component: OpportunitiesComponent, title: 'Opportunities · Northstar CRM' },
  { path: '**', redirectTo: 'dashboard' }
];
