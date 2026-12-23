import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  standalone: true,
  selector: 'ws-dashboard-page',
  imports: [RouterLink],
  template: `
    <div class="page-heading">
      <div><p class="eyebrow">WEDNESDAY, 23 DECEMBER 2026</p><h1>Good morning, Amit <span>✦</span></h1><p class="subtitle">Here's what's happening across your workspace today.</p></div>
      <a class="primary-button" routerLink="/projects"><span>＋</span> Create new</a>
    </div>

    <div class="stats-grid">
      <article class="stat-card"><div class="stat-top"><span class="stat-label">Total projects</span><span class="stat-icon purple">▦</span></div><div class="stat-value">24</div><div class="stat-foot"><span class="trend positive">↗ 12.5%</span><span>vs. last month</span></div></article>
      <article class="stat-card"><div class="stat-top"><span class="stat-label">Tasks in progress</span><span class="stat-icon blue">☷</span></div><div class="stat-value">38</div><div class="stat-foot"><span class="trend positive">↗ 8.2%</span><span>vs. last month</span></div></article>
      <article class="stat-card"><div class="stat-top"><span class="stat-label">Completed tasks</span><span class="stat-icon green">✓</span></div><div class="stat-value">126</div><div class="stat-foot"><span class="trend positive">↗ 18.4%</span><span>vs. last month</span></div></article>
      <article class="stat-card"><div class="stat-top"><span class="stat-label">Team members</span><span class="stat-icon orange">♧</span></div><div class="stat-value">16</div><div class="stat-foot"><span class="trend neutral">+2 new</span><span>this month</span></div></article>
    </div>

    <div class="hierarchy-callout">
      <div class="hierarchy-copy"><span class="hierarchy-icon">⌘</span><div><strong>See how work connects</strong><p>Explore the live demo hierarchy: Epic → Feature → Product Backlog Item → Tasks, bugs and subtasks.</p></div></div>
      <a routerLink="/projects">Open Projects <span>→</span></a>
    </div>

    <div class="content-grid">
      <section class="panel projects-panel">
        <div class="panel-heading"><div><h2>Recent projects</h2><p>Keep track of your team's active work.</p></div><a href="/projects">View all <span>→</span></a></div>
        <div class="project-list">
          @for (project of projects; track project.name) {
            <div class="project-row"><span class="project-symbol" [class]="project.tone">{{ project.symbol }}</span><div class="project-info"><strong>{{ project.name }}</strong><small>{{ project.category }}</small></div><div class="progress-area"><div class="progress-meta"><span>{{ project.progress }}% complete</span><b>{{ project.due }}</b></div><div class="progress-track"><span [style.width.%]="project.progress" [class]="project.tone"></span></div></div><span class="project-status" [class]="project.statusTone">{{ project.status }}</span></div>
          }
        </div>
      </section>

      <section class="panel activity-panel">
        <div class="panel-heading"><div><h2>My tasks</h2><p>Your priorities for today.</p></div><a href="/tasks">View all <span>→</span></a></div>
        <div class="task-list">
          @for (task of tasks; track task.title) {
            <div class="task-row"><button class="task-check" type="button" [class.done]="task.done" [attr.aria-pressed]="task.done" [attr.aria-label]="task.done ? 'Mark task incomplete' : 'Mark task complete'" (click)="toggleTask(task)"></button><div class="task-info"><strong [class.completed]="task.done">{{ task.title }}</strong><small>{{ task.project }}</small></div><span class="priority" [class]="task.priorityTone">{{ task.priority }}</span></div>
          }
        </div>
        <div class="activity-footer">You have <strong>4 more tasks</strong> due this week.</div>
      </section>
    </div>
  `,
  styles: [`
    :host { display:block; }
    .page-heading { display:flex; align-items:flex-end; justify-content:space-between; gap:20px; margin-bottom:29px; }
    .eyebrow { color:#9aa4b5; font-size:9px; font-weight:750; letter-spacing:1.25px; margin:0 0 10px; }
    h1 { margin:0; color:#202d45; font-size:27px; letter-spacing:-.8px; font-weight:750; } h1 span { color:#e5a94d; font-size:20px; }
    .subtitle { color:#8994a7; font-size:12px; margin:8px 0 0; }
    .primary-button { display:inline-block; text-decoration:none; border:0; border-radius:8px; padding:11px 16px; background:#5869e8; color:white; font-size:11px; font-weight:700; box-shadow:0 5px 12px #5869e82b; cursor:pointer; }.primary-button span { font-size:15px; margin-right:5px; }
    .stats-grid { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:16px; margin-bottom:22px; }
    .stat-card,.panel { background:#fff; border:1px solid #e9edf3; border-radius:12px; box-shadow:0 3px 12px #25365a05; }
    .stat-card { padding:17px 18px 15px; }.stat-top { display:flex; align-items:center; justify-content:space-between; }.stat-label { color:#8994a7; font-size:10px; font-weight:600; }.stat-icon { width:30px; height:30px; display:grid; place-items:center; border-radius:9px; font-size:15px; }.purple { background:#f1edff; color:#8764d5; }.blue { background:#eaf2ff; color:#5489db; }.green { background:#e8f8f0; color:#3aaf7c; }.orange { background:#fff3e8; color:#df9a4d; }
    .stat-value { color:#25334c; font-size:27px; font-weight:750; letter-spacing:-.7px; margin:12px 0 9px; }.stat-foot { display:flex; gap:7px; align-items:center; font-size:9px; color:#a0a9b7; }.trend { font-weight:750; }.positive { color:#39a77a; }.neutral { color:#6684d8; }
    .hierarchy-callout{display:flex;justify-content:space-between;align-items:center;gap:18px;background:linear-gradient(105deg,#f0edff,#fff);border:1px solid #e4e0fb;border-radius:12px;padding:16px 19px;margin:0 0 20px}.hierarchy-copy{display:flex;align-items:center;gap:13px}.hierarchy-icon{width:38px;height:38px;display:grid;place-items:center;border-radius:10px;background:#e4dfff;color:#6558d9;font-size:20px}.hierarchy-copy strong{font-size:12px;color:#30334f}.hierarchy-copy p{font-size:10px;color:#7e8099;margin:4px 0 0}.hierarchy-callout>a{color:#6558d9;text-decoration:none;font-size:11px;font-weight:750;white-space:nowrap}.hierarchy-callout>a span{margin-left:5px}.content-grid { display:grid; grid-template-columns:minmax(0,1.45fr) minmax(280px,1fr); gap:18px; align-items:start; }.panel { padding:19px 20px 14px; min-width:0; }.panel-heading { display:flex; justify-content:space-between; align-items:flex-start; gap:12px; margin-bottom:16px; }.panel-heading h2 { color:#27354d; font-size:13px; margin:0; font-weight:750; }.panel-heading p { color:#9aa4b3; font-size:10px; margin:5px 0 0; }.panel-heading a { color:#596be3; text-decoration:none; font-size:10px; font-weight:700; white-space:nowrap; }.panel-heading a span { margin-left:5px; }
    .project-row { display:flex; align-items:center; gap:11px; padding:13px 0; border-top:1px solid #f0f2f6; }.project-symbol { width:34px; height:34px; flex:0 0 auto; border-radius:9px; display:grid; place-items:center; font-size:14px; }.project-info { min-width:110px; display:flex; flex-direction:column; gap:4px; flex:1; }.project-info strong,.task-info strong { color:#35415a; font-size:10px; font-weight:700; }.project-info small,.task-info small { color:#a0a9b7; font-size:9px; }.progress-area { width:125px; flex:0 0 125px; }.progress-meta { display:flex; justify-content:space-between; gap:5px; font-size:8px; color:#98a2b2; margin-bottom:6px; }.progress-meta b { color:#69758a; font-weight:600; }.progress-track { height:5px; border-radius:6px; background:#f0f2f7; overflow:hidden; }.progress-track span { display:block; height:100%; border-radius:6px; }.project-status { font-size:8px; font-weight:700; padding:5px 7px; border-radius:5px; white-space:nowrap; }.project-status.active { color:#498bce; background:#edf5ff; }.project-status.review { color:#a57c37; background:#fff7e8; }.project-status.planning { color:#8b79c4; background:#f3efff; }
    .task-row { display:flex; align-items:center; gap:10px; padding:12px 0; border-top:1px solid #f0f2f6; }.task-check{appearance:none;-webkit-appearance:none;box-sizing:border-box;cursor:pointer;background:#fff;padding:0;width:19px;height:19px;border:1.7px solid #c8cfdd;border-radius:6px;display:inline-grid;place-items:center;flex:0 0 19px;transition:background .15s,border-color .15s,box-shadow .15s;position:relative}.task-check:hover{border-color:#6558d9;box-shadow:0 0 0 3px #6558d91a}.task-check:focus-visible{outline:3px solid #6558d944;outline-offset:2px}.task-check.done{background:#35a879;border-color:#35a879}.task-check.done::after{content:"";width:8px;height:4px;border-left:2px solid #fff;border-bottom:2px solid #fff;transform:rotate(-45deg);margin-top:-2px}.task-info { display:flex; flex-direction:column; gap:4px; min-width:0; flex:1; }.task-info strong { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }.task-info strong.completed { color:#a6aebc; text-decoration:line-through; }.priority { font-size:8px; font-weight:700; padding:5px 7px; border-radius:5px; }.priority.high { background:#fff0ed; color:#dc806e; }.priority.medium { background:#fff7e9; color:#c39243; }.priority.low { background:#edf7f1; color:#52a77d; }.activity-footer { border-top:1px solid #f0f2f6; padding:14px 0 2px; color:#9aa4b3; font-size:9px; }.activity-footer strong { color:#596be3; }
    @media(max-width:1050px) { .stats-grid { grid-template-columns:repeat(2,minmax(0,1fr)); }.content-grid { grid-template-columns:1fr; } }
    @media(max-width:600px) { .hierarchy-callout{align-items:flex-start;flex-direction:column}.page-heading { align-items:flex-start; flex-direction:column; }.stats-grid { gap:10px; }.stat-card { padding:14px; }.project-row { flex-wrap:wrap; }.progress-area { order:4; width:calc(100% - 46px); flex:1 1 auto; margin-left:45px; }.project-status { margin-left:auto; } }
  `]
})
export class DashboardPageComponent {
  readonly projects = [
    { name: 'Website redesign', category: 'Design · 8 members', progress: 72, due: 'Jan 12', status: 'In progress', statusTone: 'active', tone: 'purple', symbol: '✳' },
    { name: 'Mobile application', category: 'Development · 6 members', progress: 48, due: 'Jan 18', status: 'In progress', statusTone: 'active', tone: 'blue', symbol: '▣' },
    { name: 'Q1 marketing campaign', category: 'Marketing · 4 members', progress: 90, due: 'Jan 08', status: 'In review', statusTone: 'review', tone: 'orange', symbol: '◈' },
    { name: 'Customer portal', category: 'Product · 5 members', progress: 24, due: 'Feb 02', status: 'Planning', statusTone: 'planning', tone: 'green', symbol: '⌘' }
  ];
  readonly tasks = [
    { title: 'Review homepage wireframes', project: 'Website redesign', priority: 'High', priorityTone: 'high', done: false },
    { title: 'Update API integration notes', project: 'Mobile application', priority: 'Medium', priorityTone: 'medium', done: false },
    { title: 'Share campaign feedback', project: 'Q1 marketing campaign', priority: 'Low', priorityTone: 'low', done: true },
    { title: 'Prepare sprint planning', project: 'Mobile application', priority: 'Medium', priorityTone: 'medium', done: false }
  ];
  toggleTask(task: typeof this.tasks[number]) { task.done = !task.done; }
}