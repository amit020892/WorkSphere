import { Routes } from '@angular/router';
import { DashboardPageComponent } from './pages/dashboard-page.component';
import { ProjectsPageComponent } from './pages/projects-page.component';
import { TasksPageComponent } from './pages/tasks-page.component';
import { TeamPageComponent } from './pages/team-page.component';
import { ReportsPageComponent } from './pages/reports-page.component';
import { SettingsPageComponent } from './pages/settings-page.component';
import { WorkItemsPageComponent } from './pages/work-items-page.component';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
  { path: 'dashboard', component: DashboardPageComponent, title: 'Overview · WorkSphere' },
  { path: 'projects', component: ProjectsPageComponent, title: 'Projects · WorkSphere' },
  { path: 'tasks', component: TasksPageComponent, title: 'Tasks · WorkSphere' },
  { path: 'work-items', component: WorkItemsPageComponent, title: 'Work Items · WorkSphere' },
  { path: 'team', component: TeamPageComponent, title: 'Team · WorkSphere' },
  { path: 'reports', component: ReportsPageComponent, title: 'Reports · WorkSphere' },
  { path: 'settings', component: SettingsPageComponent, title: 'Settings · WorkSphere' },
  { path: '**', redirectTo: 'dashboard' }
];
