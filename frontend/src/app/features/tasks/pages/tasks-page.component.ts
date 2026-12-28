import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DEMO_TASKS } from '../../../core/demo/demo-workspace.data';

type TaskStatus = 'To do' | 'In progress' | 'Completed';
type TaskPriority = 'Low' | 'Medium' | 'High';

@Component({
  standalone: true,
  selector: 'ws-tasks-page',
  imports: [FormsModule],
  template: `
    <section class="page-heading">
      <div><p class="eyebrow">WORKSPACE / TASKS</p><h1>Task overview</h1><p class="subtitle">Plan, track and move your team's work forward.</p></div>
      <button class="primary" type="button" (click)="showForm = !showForm">{{ showForm ? 'Close' : '＋ Create task' }}</button>
    </section>

    @if (showForm) {
      <form class="create-panel" (submit)="addTask($event)">
        <label>Task title<input name="title" [(ngModel)]="newTitle" required maxlength="120" placeholder="What needs to be done?"></label>
        <label>Project<input name="project" [(ngModel)]="newProject" required maxlength="80" placeholder="Project name"></label>
        <label>Priority<select name="priority" [(ngModel)]="newPriority"><option>Low</option><option>Medium</option><option>High</option></select></label>
        <label>Due date<input type="date" name="due" [(ngModel)]="newDue" required></label>
        <button class="primary" type="submit">Add task</button>
      </form>
    }
    @if (notice) { <p class="notice" role="status" aria-live="polite">{{ notice }}</p> }

    <section class="overview" aria-label="Task summary">
      <article class="metric"><span>All tasks</span><strong>{{ filteredTasks.length }}</strong><small>In this demo workspace</small></article>
      <article class="metric"><span>High priority</span><strong>{{ priorityCount('High') }}</strong><small>Needs attention</small></article>
      <article class="metric"><span>In progress</span><strong>{{ count('In progress') }}</strong><small>Currently active</small></article>
      <article class="metric"><span>Completed</span><strong>{{ count('Completed') }}</strong><small>{{ completionRate }}% of tasks</small></article>
    </section>

    <section class="board-shell">
      <div class="board-toolbar">
        <label class="search"><span aria-hidden="true">⌕</span><input aria-label="Search tasks and projects" [(ngModel)]="query" [ngModelOptions]="{standalone:true}" placeholder="Search tasks or projects"></label>
        <label class="filter"><span class="sr-only">Priority filter</span><select aria-label="Filter by priority" [(ngModel)]="priorityFilter" [ngModelOptions]="{standalone:true}"><option value="All">All priorities</option><option>High</option><option>Medium</option><option>Low</option></select></label>
        <span class="result-count">{{ filteredTasks.length }} tasks</span>
      </div>
      <div class="board" aria-label="Task board">
        @for (status of statuses; track status) {
          <section class="column" [attr.aria-label]="status + ' tasks'">
            <header class="column-heading">
              <span class="status-dot" [class]="statusTone(status)"></span>
              <h2>{{ status }}</h2><span class="count">{{ tasksFor(status).length }}</span>
              <button class="add-quick" type="button" [attr.aria-label]="'Create task in ' + status" (click)="openCreate(status)">＋</button>
            </header>
            <div class="cards">
              @for (task of tasksFor(status); track task.title) {
                <article class="task-card">
                  <div class="card-top"><span class="project">{{ task.project }}</span><span class="priority" [class]="task.priority.toLowerCase()">{{ task.priority }}</span></div>
                  <h3>{{ task.title }}</h3>
                  <div class="card-meta"><span>◷ {{ task.due }}</span><span>{{ task.status }}</span></div>
                  <div class="card-actions">
                    <label>Move to <select [ngModel]="task.status" (ngModelChange)="setStatus(task, $event)" [name]="'status-' + task.title" [attr.aria-label]="'Change status for ' + task.title"><option>To do</option><option>In progress</option><option>Completed</option></select></label>
                    <button type="button" class="complete" (click)="toggle(task)" [attr.aria-label]="task.status === 'Completed' ? 'Reopen ' + task.title : 'Complete ' + task.title">{{ task.status === 'Completed' ? 'Reopen' : '✓ Complete' }}</button>
                  </div>
                </article>
              } @empty {
                <div class="empty"><span aria-hidden="true">✦</span><strong>No tasks here</strong><p>{{ query || priorityFilter !== 'All' ? 'Try changing your search or filters.' : 'Tasks will appear here as work moves through the board.' }}</p></div>
              }
            </div>
          </section>
        }
      </div>
    </section>
    <p class="demo-note">Demo workspace · Changes are held in memory and reset when the app reloads. Server persistence and permission enforcement are not yet connected.</p>
  `,
  styles: [`
    :host{display:block;color:#26334b;min-width:0}.page-heading{display:flex;justify-content:space-between;align-items:flex-end;gap:16px;margin-bottom:20px}.eyebrow{font-size:10px;letter-spacing:1px;color:#98a2b2;font-weight:800;margin:0 0 7px}h1{font-size:27px;letter-spacing:-.6px;margin:0;color:#202d45}.subtitle{font-size:12px;color:#929daf;margin:7px 0 0}.primary{border:0;background:#087fe5;color:white;border-radius:8px;padding:10px 14px;font-size:12px;font-weight:750;cursor:pointer}.primary:focus-visible,.add-quick:focus-visible,.complete:focus-visible{outline:3px solid #087fe555;outline-offset:2px}
    .create-panel{display:grid;grid-template-columns:2fr 1.3fr 1fr 1fr auto;align-items:end;gap:10px;background:white;border:1px solid #e8edf3;border-radius:11px;padding:14px;margin-bottom:14px}.create-panel label{display:grid;gap:5px;font-size:11px;color:#6d788a}.create-panel input,.create-panel select,.filter select,.card-actions select{min-width:0;border:1px solid #e1e6ee;border-radius:7px;background:#fff;padding:9px;color:#44516a;font:inherit}.notice{background:#eef8f2;color:#33875f;padding:9px 12px;border-radius:8px;font-size:12px}
    .overview{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-bottom:15px}.metric{background:#fff;border:1px solid #e9edf3;border-radius:10px;padding:13px 15px;display:grid;gap:5px}.metric span,.metric small{font-size:10px;color:#8d98a9}.metric strong{font-size:24px;color:#202d45}.board-shell{background:#fff;border:1px solid #e9edf3;border-radius:12px;padding:13px;box-shadow:0 4px 16px #25365a06}.board-toolbar{display:flex;align-items:center;gap:9px;margin-bottom:13px}.search{display:flex;align-items:center;gap:7px;border:1px solid #e1e6ee;border-radius:8px;padding:0 10px;max-width:340px;flex:1;color:#8994a7}.search input{border:0;outline:0;box-shadow:none!important;min-width:0;width:100%;padding:9px 0;font:inherit;color:#44516a}.search input:focus-visible{outline:0}.filter select{font-size:11px}.result-count{margin-left:auto;color:#929daf;font-size:10px}
    .board{display:grid;grid-template-columns:repeat(3,minmax(240px,1fr));gap:12px;overflow-x:auto;align-items:start}.column{background:#f8fafc;border:1px solid #edf0f5;border-radius:9px;min-width:0;padding:9px}.column-heading{display:flex;align-items:center;gap:8px;padding:3px 2px 10px}.column-heading h2{font-size:12px;margin:0;color:#35415a}.status-dot{width:8px;height:8px;border-radius:50%;background:#a6afbd}.status-dot.progress{background:#1687e8}.status-dot.completed{background:#2eae83}.count{font-size:10px;color:#929daf}.add-quick{margin-left:auto;border:1px solid #e4e9f0;background:white;color:#637086;border-radius:6px;width:27px;height:27px;font-size:17px;cursor:pointer}.cards{display:grid;gap:8px}.task-card{background:white;border:1px solid #e8edf3;border-radius:8px;padding:11px;box-shadow:0 2px 6px #25365a05}.card-top{display:flex;align-items:center;justify-content:space-between;gap:7px}.project{font-size:9px;color:#8793a5;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.priority{font-size:9px;font-weight:750;padding:4px 6px;border-radius:5px;white-space:nowrap}.priority.high{color:#d66e66;background:#fff0ee}.priority.medium{color:#b88635;background:#fff7e8}.priority.low{color:#38976f;background:#edf8f2}.task-card h3{font-size:12px;line-height:1.45;color:#2f3c53;margin:10px 0 12px}.card-meta{display:flex;justify-content:space-between;gap:6px;color:#99a3b1;font-size:9px;padding-bottom:10px;border-bottom:1px solid #f0f2f6}.card-actions{display:flex;align-items:center;justify-content:space-between;gap:7px;padding-top:9px}.card-actions label{font-size:9px;color:#929daf;display:flex;align-items:center;gap:5px}.card-actions select{padding:5px;font-size:9px;max-width:115px}.complete{border:0;background:transparent;color:#087fe5;font-size:9px;font-weight:750;cursor:pointer}.empty{display:grid;justify-items:center;text-align:center;gap:5px;padding:24px 12px;color:#99a3b1}.empty strong{font-size:11px;color:#637086}.empty p{font-size:10px;margin:0;line-height:1.4}.demo-note{font-size:10px;color:#929daf;margin:10px 2px}.sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
    @media(max-width:900px){.create-panel{grid-template-columns:repeat(2,minmax(0,1fr))}.board{grid-template-columns:repeat(3,minmax(260px,1fr))}}@media(max-width:620px){.page-heading{align-items:flex-start;flex-direction:column}.overview{grid-template-columns:repeat(2,minmax(0,1fr))}.create-panel{grid-template-columns:1fr}.board{grid-template-columns:repeat(3,minmax(250px,1fr))}.board-shell{padding:9px}.board-toolbar{flex-wrap:wrap}.search{max-width:none;flex-basis:100%}}
  `]
})
export class TasksPageComponent {
  readonly statuses: TaskStatus[] = ['To do', 'In progress', 'Completed'];
  tasks = DEMO_TASKS.map(task => ({ ...task }));
  query = '';
  priorityFilter: 'All' | TaskPriority = 'All';
  showForm = false;
  notice = '';
  newTitle = '';
  newProject = '';
  newPriority: TaskPriority = 'Medium';
  newDue = '';
  newStatus: TaskStatus = 'To do';

  get filteredTasks() {
    const q = this.query.trim().toLowerCase();
    return this.tasks.filter(task =>
      (!q || task.title.toLowerCase().includes(q) || task.project.toLowerCase().includes(q)) &&
      (this.priorityFilter === 'All' || task.priority === this.priorityFilter)
    );
  }
  tasksFor(status: TaskStatus) { return this.filteredTasks.filter(task => task.status === status); }
  count(status: TaskStatus) { return this.filteredTasks.filter(task => task.status === status).length; }
  priorityCount(priority: TaskPriority) { return this.filteredTasks.filter(task => task.priority === priority).length; }
  get completionRate() { return this.filteredTasks.length ? Math.round(this.count('Completed') / this.filteredTasks.length * 100) : 0; }
  statusTone(status: TaskStatus) { return status === 'In progress' ? 'progress' : status === 'Completed' ? 'completed' : 'todo'; }
  setStatus(task: typeof this.tasks[number], status: TaskStatus) { task.status = status; this.notice = 'Task status updated in this demo workspace.'; }
  toggle(task: typeof this.tasks[number]) { this.setStatus(task, task.status === 'Completed' ? 'To do' : 'Completed'); }
  openCreate(status: TaskStatus) { this.newStatus = status; this.showForm = true; this.notice = 'New task will be added to ' + status + '.'; }
  addTask(event: Event) {
    event.preventDefault();
    const title = this.newTitle.trim();
    const project = this.newProject.trim();
    if (!title || !project || !this.newDue) return;
    if (this.tasks.some(task => task.title.toLowerCase() === title.toLowerCase())) { this.notice = 'A task with this title already exists.'; return; }
    this.tasks.unshift({
      title, project, priority: this.newPriority,
      priorityTone: this.newPriority.toLowerCase() as 'low' | 'medium' | 'high',
      due: new Date(this.newDue + 'T00:00:00').toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
      status: this.newStatus
    });
    this.notice = 'Task added to this demo workspace.';
    this.newTitle = ''; this.newProject = ''; this.newPriority = 'Medium'; this.newDue = ''; this.newStatus = 'To do'; this.showForm = false;
  }
}
