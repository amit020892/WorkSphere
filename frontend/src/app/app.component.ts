import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'ws-root',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    <div class="app-shell">
      <aside class="sidebar">
        <a class="brand" routerLink="/dashboard" aria-label="WorkSphere home">
          <span class="brand-mark">W</span>
          <span class="brand-name">worksphere<span>.</span></span>
        </a>

        <div class="workspace-switcher">
          <span class="workspace-avatar">A</span>
          <span class="workspace-copy"><strong>Acme Studio</strong><small>Workspace</small></span>
          <span class="chevron">⌄</span>
        </div>

        <p class="nav-label">WORKSPACE</p>
        <nav class="primary-nav" aria-label="Main navigation">
          <a routerLink="/dashboard" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">
            <span class="nav-icon">⌂</span><span>Overview</span>
          </a>
          <a routerLink="/projects" routerLinkActive="active">
            <span class="nav-icon">▦</span><span>Projects</span><span class="nav-count">8</span>
          </a>
          <a routerLink="/tasks" routerLinkActive="active">
            <span class="nav-icon">☷</span><span>My tasks</span><span class="nav-count">12</span>
          </a>
          <a href="#" (click)="$event.preventDefault()">
            <span class="nav-icon">♧</span><span>Team</span>
          </a>
        </nav>

        <p class="nav-label second-label">MANAGE</p>
        <nav class="primary-nav" aria-label="Management navigation">
          <a href="#" (click)="$event.preventDefault()"><span class="nav-icon">▤</span><span>Reports</span></a>
          <a href="#" (click)="$event.preventDefault()"><span class="nav-icon">⚙</span><span>Settings</span></a>
        </nav>

        <div class="sidebar-bottom">
          <div class="help-card">
            <span class="help-icon">✦</span>
            <strong>Need a hand?</strong>
            <p>Visit the help center for tips and guidance.</p>
            <a href="#" (click)="$event.preventDefault()">Explore help <span>↗</span></a>
          </div>
          <div class="user-profile">
            <span class="user-avatar">AK</span>
            <span class="user-copy"><strong>Amit Kumar</strong><small>Workspace admin</small></span>
            <span class="more">···</span>
          </div>
        </div>
      </aside>

      <main class="main-area">
        <header class="topbar">
          <div class="breadcrumb"><span>Workspace</span><span class="slash">/</span><strong>Overview</strong><span class="demo-chip">DEMO DATA</span></div>
          <div class="topbar-actions">
            <button class="icon-button" type="button" aria-label="Search">⌕</button>
            <button class="icon-button notification" type="button" aria-label="Notifications">♧<i></i></button>
            <span class="topbar-divider"></span>
            <button class="topbar-user" type="button"><span class="user-avatar small">AK</span><span>Amit</span><span class="chevron">⌄</span></button>
          </div>
        </header>
        <section class="page-content">
          <router-outlet />
        </section>
      </main>
    </div>
  `,
  styleUrl: './app.component.scss'
})
export class AppComponent {}