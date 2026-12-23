import { Routes } from '@angular/router';
import { DashboardPageComponent } from './pages/dashboard-page.component';
import { ProjectsPageComponent } from './pages/projects-page.component';
import { TasksPageComponent } from './pages/tasks-page.component';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
  { path: 'dashboard', component: DashboardPageComponent, title: 'Overview · WorkSphere' },
  { path: 'projects', component: ProjectsPageComponent, title: 'Projects · WorkSphere' },
  { path: 'tasks', component: TasksPageComponent, title: 'Tasks · WorkSphere' },
  { path: '**', redirectTo: 'dashboard' }
];