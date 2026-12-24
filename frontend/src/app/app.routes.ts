import {Routes} from '@angular/router';
export const routes:Routes=[
{path:'',pathMatch:'full',redirectTo:'dashboard'},
{path:'dashboard',title:'Overview · WorkSphere',loadComponent:()=>import('./features/dashboard/pages/dashboard-page.component').then(m=>m.DashboardPageComponent)},
{path:'projects',title:'Projects · WorkSphere',loadComponent:()=>import('./features/projects/pages/projects-page.component').then(m=>m.ProjectsPageComponent)},
{path:'tasks',title:'Tasks · WorkSphere',loadComponent:()=>import('./features/tasks/pages/tasks-page.component').then(m=>m.TasksPageComponent)},
{path:'work-items',redirectTo:'projects'},
{path:'team',title:'Team · WorkSphere',loadComponent:()=>import('./features/team/pages/team-page.component').then(m=>m.TeamPageComponent)},
{path:'reports',title:'Reports · WorkSphere',loadComponent:()=>import('./features/reports/pages/reports-page.component').then(m=>m.ReportsPageComponent)},
{path:'settings',title:'Settings · WorkSphere',loadComponent:()=>import('./features/settings/pages/settings-page.component').then(m=>m.SettingsPageComponent)},
{path:'**',redirectTo:'dashboard'}];
