import { Component, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'ws-root',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    <a class="skip-link" href="#main-content">Skip to main content</a>
    <div class="app-shell" [attr.data-theme]="theme()">
      <aside class="sidebar" aria-label="Workspace navigation">
        <a class="brand" routerLink="/dashboard" aria-label="WorkSphere home"><span class="brand-mark">W</span><span class="brand-name">worksphere<span>.</span></span></a>
        <div class="workspace-switcher" aria-label="Current workspace">
          <span class="workspace-avatar">A</span><span class="workspace-copy"><strong>Acme Studio</strong><small>Demo workspace</small></span><span class="chevron">⌄</span>
        </div>
        <p class="nav-label">YOUR WORKSPACE</p>
        <nav class="primary-nav" aria-label="Workspace">
          <a routerLink="/dashboard" routerLinkActive="active" ariaCurrentWhenActive="page" title="Overview"><span class="nav-icon">⌂</span><span>Overview</span></a>
          <a routerLink="/projects" routerLinkActive="active" ariaCurrentWhenActive="page" title="Projects"><span class="nav-icon">▦</span><span>Projects</span></a>
          <a routerLink="/tasks" routerLinkActive="active" ariaCurrentWhenActive="page" title="My tasks"><span class="nav-icon">☷</span><span>My tasks</span></a>
        </nav>
        <p class="nav-label group-label">PEOPLE &amp; INSIGHTS</p>
        <nav class="primary-nav" aria-label="People and insights">
          <a routerLink="/team" routerLinkActive="active" ariaCurrentWhenActive="page" title="Team"><span class="nav-icon">♧</span><span>Team</span></a>
          <a routerLink="/reports" routerLinkActive="active" ariaCurrentWhenActive="page" title="Reports"><span class="nav-icon">▤</span><span>Reports</span></a>
        </nav>
        <p class="nav-label group-label">ADMINISTRATION</p>
        <nav class="primary-nav" aria-label="Administration">
          <a routerLink="/settings" routerLinkActive="active" ariaCurrentWhenActive="page" title="Settings"><span class="nav-icon">⚙</span><span>Settings</span></a>
        </nav>
        <div class="sidebar-bottom">
          <div class="help-card"><span class="help-icon">✦</span><strong>Explore WorkSphere</strong><p>See how projects, people and delivery fit together in this interactive demo.</p><a href="https://github.com/amit020892/WorkSphere/tree/main/docs" target="_blank" rel="noopener">Product documentation <span>↗</span></a></div>
          <div class="user-profile"><span class="user-avatar">AK</span><span class="user-copy"><strong>Amit Kumar</strong><small>Workspace admin · Demo</small></span></div>
        </div>
      </aside>
      <main class="main-area" id="main-content">
        <header class="topbar"><div class="breadcrumb"><span>Acme Studio</span><span class="slash">/</span><strong>Workspace</strong><span class="demo-chip"><i></i> INTERACTIVE DEMO</span></div><div class="topbar-actions"><span class="topbar-note">Sample workspace · Changes are temporary</span><button class="theme-switch" type="button" (click)="cycleTheme()" aria-label="Change workspace colour theme"><span class="theme-switch-dot"></span><span>{{ themeLabel() }}</span><span class="theme-switch-arrows">↻</span></button><span class="topbar-divider"></span><span class="topbar-user"><span class="user-avatar small">AK</span><span>Amit Kumar</span></span></div></header>
        <section class="page-content"><router-outlet /></section>
      </main>
    </div>
  `,
  styleUrl: './app.component.scss'
})
export class AppComponent {
  readonly theme = signal<'aurora' | 'ocean' | 'sunset'>('aurora');

  themeLabel(): string {
    return { aurora: 'Aurora', ocean: 'Ocean', sunset: 'Sunset' }[this.theme()];
  }

  cycleTheme(): void {
    const next = { aurora: 'ocean', ocean: 'sunset', sunset: 'aurora' } as const;
    this.theme.set(next[this.theme()]);
  }
}
