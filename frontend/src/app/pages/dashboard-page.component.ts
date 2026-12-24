import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  standalone: true,
  selector: 'ws-dashboard-page',
  imports: [RouterLink],
  template: `
    <div class="page-heading">
      <div><p class="eyebrow">THURSDAY, 24 DECEMBER 2026 <span class="live-dot"></span> DEMO WORKSPACE</p><h1>Good morning, Amit <span>✦</span></h1><p class="subtitle">Your workspace at a glance. Here’s what your team is working on.</p></div>
      <a class="primary-button" routerLink="/projects"><span>＋</span> Create project</a>
    </div>

    <div class="stats-grid">
      <article class="stat-card"><div class="stat-top"><span class="stat-label">Projects</span><span class="stat-icon purple">▦</span></div><div class="stat-value">4</div><div class="stat-foot">Across this demo workspace</div></article>
      <article class="stat-card"><div class="stat-top"><span class="stat-label">Tasks in progress</span><span class="stat-icon blue">☷</span></div><div class="stat-value">2</div><div class="stat-foot">Work currently moving forward</div></article>
      <article class="stat-card"><div class="stat-top"><span class="stat-label">Completed tasks</span><span class="stat-icon green">✓</span></div><div class="stat-value">1</div><div class="stat-foot">Completed in the sample task list</div></article>
      <article class="stat-card"><div class="stat-top"><span class="stat-label">People</span><span class="stat-icon orange">♧</span></div><div class="stat-value">5</div><div class="stat-foot">3 active · 1 invited · 1 suspended</div></article>
    </div>

    <div class="hierarchy-callout">
      <div class="hierarchy-copy"><span class="hierarchy-icon">⌘</span><div><strong>Explore the work hierarchy</strong><p>Follow delivery from project and epic through feature, backlog item, task and subtask.</p></div></div>
      <a routerLink="/projects">Explore projects <span>→</span></a>
    </div>

    <div class="content-grid">
      <section class="panel projects-panel">
        <div class="panel-heading"><div><h2>Project portfolio</h2><p>Progress and delivery status across your sample projects.</p></div><a routerLink="/projects">All projects <span>→</span></a></div>
        <div class="project-list">
          @for (project of projects; track project.name) {
            <div class="project-row"><span class="project-symbol" [class]="project.tone">{{ project.symbol }}</span><div class="project-info"><strong>{{ project.name }}</strong><small>{{ project.category }}</small></div><div class="progress-area"><div class="progress-meta"><span>{{ project.progress }}% complete</span><b>{{ project.due }}</b></div><div class="progress-track"><span [style.width.%]="project.progress" [class]="project.tone"></span></div></div><span class="project-status" [class]="project.statusTone">{{ project.status }}</span></div>
          }
        </div>
      </section>

      <section class="panel activity-panel">
        <div class="panel-heading"><div><h2>My priorities</h2><p>A quick look at assigned work.</p></div><a routerLink="/tasks">All tasks <span>→</span></a></div>
        <div class="task-list">
          @for (task of tasks; track task.title) {
            <div class="task-row"><button class="task-check" type="button" [class.done]="task.done" [attr.aria-pressed]="task.done" [attr.aria-label]="task.done ? 'Mark task incomplete' : 'Mark task complete'" (click)="toggleTask(task)"></button><div class="task-info"><strong [class.completed]="task.done">{{ task.title }}</strong><small>{{ task.project }}</small></div><span class="priority" [class]="task.priorityTone">{{ task.priority }}</span></div>
          }
        </div>
        <div class="activity-footer">5 sample tasks are tracked in this workspace. <a routerLink="/tasks">Review task list</a></div>
      </section>
    </div>
    <div class="demo-note"><span>✦</span><div><strong>You're exploring a demonstration workspace</strong><p>Try creating a project, changing task status, inviting a teammate or switching the project hierarchy view. Changes are temporary and reset when the app reloads.</p></div></div>
  `,
  styles: [`
    :host{display:block}.page-heading{display:flex;align-items:flex-end;justify-content:space-between;gap:20px;margin-bottom:23px}
    .eyebrow{display:flex;align-items:center;gap:8px;color:#929daf;font-size:9px;font-weight:800;letter-spacing:1.1px;margin:0 0 9px}.live-dot{width:6px;height:6px;border-radius:50%;background:#41b883;box-shadow:0 0 0 3px #41b88320}
    h1{margin:0;color:#202d45;font-size:28px;letter-spacing:-.8px;font-weight:750}h1 span{color:#e5a94d;font-size:20px}.subtitle{color:#8994a7;font-size:12px;margin:8px 0 0}
    .primary-button{display:inline-block;text-decoration:none;border-radius:9px;padding:11px 16px;background:linear-gradient(110deg,#6558d9,#7b70eb);color:#fff;font-size:11px;font-weight:750;box-shadow:0 7px 16px #6558d933}.primary-button span{font-size:15px;margin-right:5px}
    .stats-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:13px;margin-bottom:17px}.stat-card,.panel{background:#fff;border:1px solid #e9edf3;border-radius:13px;box-shadow:0 4px 15px #25365a06}
    .stat-card{padding:15px 17px 13px}.stat-top{display:flex;align-items:center;justify-content:space-between}.stat-label{color:#8994a7;font-size:10px;font-weight:650}.stat-icon{width:31px;height:31px;display:grid;place-items:center;border-radius:9px;font-size:15px}.purple{background:#f1edff;color:#8764d5}.blue{background:#eaf2ff;color:#5489db}.green{background:#e8f8f0;color:#3aaf7c}.orange{background:#fff3e8;color:#df9a4d}
    .stat-value{color:#25334c;font-size:27px;font-weight:800;letter-spacing:-.7px;margin:9px 0 5px}.stat-foot{font-size:9px;color:#a0a9b7}
    .hierarchy-callout{display:flex;justify-content:space-between;align-items:center;gap:18px;background:linear-gradient(105deg,#eeebff,#fff 78%);border:1px solid #e3defb;border-radius:13px;padding:15px 18px;margin:0 0 17px}.hierarchy-copy{display:flex;align-items:center;gap:12px}.hierarchy-icon{width:38px;height:38px;display:grid;place-items:center;border-radius:11px;background:#e4dfff;color:#6558d9;font-size:20px}.hierarchy-copy strong{font-size:12px;color:#30334f}.hierarchy-copy p{font-size:10px;color:#7e8099;margin:4px 0 0}.hierarchy-callout>a{color:#6558d9;text-decoration:none;font-size:10px;font-weight:800;white-space:nowrap}.hierarchy-callout>a span{margin-left:5px}
    .content-grid{display:grid;grid-template-columns:minmax(0,1.4fr) minmax(290px,1fr);gap:16px;align-items:start}.panel{padding:17px 18px 13px;min-width:0}.panel-heading{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;margin-bottom:12px}.panel-heading h2{color:#27354d;font-size:13px;margin:0;font-weight:800}.panel-heading p{color:#9aa4b3;font-size:10px;margin:5px 0 0}.panel-heading a{color:#596be3;text-decoration:none;font-size:10px;font-weight:750;white-space:nowrap}.panel-heading a span{margin-left:4px}
    .project-row{display:flex;align-items:center;gap:10px;padding:11px 0;border-top:1px solid #f0f2f6}.project-symbol{width:32px;height:32px;flex:0 0 auto;border-radius:9px;display:grid;place-items:center;font-size:14px}.project-info{min-width:100px;display:flex;flex-direction:column;gap:4px;flex:1}.project-info strong,.task-info strong{color:#35415a;font-size:10px;font-weight:750}.project-info small,.task-info small{color:#a0a9b7;font-size:9px}.progress-area{width:116px;flex:0 0 116px}.progress-meta{display:flex;justify-content:space-between;gap:5px;font-size:8px;color:#98a2b2;margin-bottom:5px}.progress-meta b{color:#69758a;font-weight:650}.progress-track{height:5px;border-radius:6px;background:#f0f2f7;overflow:hidden}.progress-track span{display:block;height:100%;border-radius:6px}.project-status{font-size:8px;font-weight:750;padding:5px 7px;border-radius:5px;white-space:nowrap}.project-status.active{color:#498bce;background:#edf5ff}.project-status.review{color:#a57c37;background:#fff7e8}.project-status.planning{color:#8b79c4;background:#f3efff}
    .task-row{display:flex;align-items:center;gap:9px;padding:11px 0;border-top:1px solid #f0f2f6}.task-check{appearance:none;box-sizing:border-box;cursor:pointer;background:#fff;padding:0;width:18px;height:18px;border:1.7px solid #c8cfdd;border-radius:6px;display:inline-grid;place-items:center;flex:0 0 18px;position:relative}.task-check:hover{border-color:#6558d9;box-shadow:0 0 0 3px #6558d91a}.task-check:focus-visible{outline:3px solid #6558d944;outline-offset:2px}.task-check.done{background:#35a879;border-color:#35a879}.task-check.done:after{content:"";width:8px;height:4px;border-left:2px solid #fff;border-bottom:2px solid #fff;transform:rotate(-45deg);margin-top:-2px}.task-info{display:flex;flex-direction:column;gap:4px;min-width:0;flex:1}.task-info strong{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.task-info strong.completed{color:#a6aebc;text-decoration:line-through}.priority{font-size:8px;font-weight:750;padding:5px 7px;border-radius:5px}.priority.high{background:#fff0ed;color:#dc806e}.priority.medium{background:#fff7e9;color:#c39243}.priority.low{background:#edf7f1;color:#52a77d}
    .activity-footer{border-top:1px solid #f0f2f6;padding:12px 0 2px;color:#9aa4b3;font-size:9px}.activity-footer a{color:#596be3;text-decoration:none;font-weight:750;margin-left:3px}.demo-note{display:flex;gap:11px;align-items:flex-start;margin-top:15px;padding:12px 14px;border:1px solid #e9e7f7;border-radius:11px;background:#fbfaff}.demo-note>span{color:#8b7de4;font-size:15px}.demo-note strong{font-size:10px;color:#53506e}.demo-note p{font-size:9px;line-height:1.5;color:#9391a9;margin:4px 0 0}
    @media(max-width:1050px){.stats-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.content-grid{grid-template-columns:1fr}}
    @media(max-width:600px){.page-heading{align-items:flex-start;flex-direction:column}.hierarchy-callout{align-items:flex-start;flex-direction:column}.stats-grid{gap:9px}.stat-card{padding:13px}.project-row{flex-wrap:wrap}.progress-area{order:4;width:calc(100% - 43px);flex:1 1 auto;margin-left:42px}.project-status{margin-left:auto}}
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
