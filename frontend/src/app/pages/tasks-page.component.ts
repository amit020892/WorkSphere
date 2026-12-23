import { Component } from '@angular/core';

@Component({
  standalone: true,
  selector: 'ws-tasks-page',
  template: `
    <div class="heading"><div><p class="eyebrow">WORKSPACE</p><h1>My tasks</h1><p>Everything you need to move forward, in one place.</p></div><button type="button">＋ Add task</button></div>
    <div class="summary"><div><strong>12</strong><span>All tasks</span></div><div><strong>5</strong><span>In progress</span></div><div><strong>3</strong><span>Due today</span></div><div><strong>4</strong><span>Completed</span></div></div>
    <div class="table-wrap"><table><thead><tr><th>TASK</th><th>PROJECT</th><th>PRIORITY</th><th>DUE DATE</th><th>STATUS</th></tr></thead><tbody>
      @for (task of tasks; track task.title) {
        <tr><td><span class="check" [class.done]="task.done">{{ task.done ? '✓' : '' }}</span><strong [class.done-text]="task.done">{{ task.title }}</strong></td><td>{{ task.project }}</td><td><span class="priority" [class]="task.priorityTone">{{ task.priority }}</span></td><td>{{ task.due }}</td><td><span class="status" [class]="task.statusTone">{{ task.status }}</span></td></tr>
      }
    </tbody></table></div>
  `,
  styles: [`
    :host{display:block}.heading{display:flex;justify-content:space-between;align-items:flex-end;margin-bottom:24px;gap:15px}.eyebrow{font-size:9px;letter-spacing:1.2px;color:#9aa4b5;font-weight:750;margin:0 0 8px}h1{font-size:26px;color:#26334b;margin:0;letter-spacing:-.7px}.heading p:last-child{font-size:11px;color:#929daf;margin:7px 0 0}.heading button{border:0;background:#5869e8;color:white;border-radius:8px;padding:11px 15px;font-size:10px;font-weight:700}.summary{display:grid;grid-template-columns:repeat(4,1fr);gap:13px;margin-bottom:18px}.summary div{background:white;border:1px solid #e9edf3;border-radius:10px;padding:15px;display:flex;flex-direction:column;gap:5px}.summary strong{font-size:21px;color:#2c3952}.summary span{font-size:9px;color:#98a2b2}.table-wrap{background:white;border:1px solid #e9edf3;border-radius:11px;overflow:auto}table{width:100%;border-collapse:collapse;min-width:720px}th{text-align:left;padding:14px 17px;background:#fafbfc;color:#9aa4b3;font-size:8px;letter-spacing:.8px;font-weight:750}td{padding:15px 17px;border-top:1px solid #f0f2f6;color:#68758b;font-size:10px}td>strong{color:#35415a;font-size:10px;font-weight:650}.check{display:inline-grid;place-items:center;vertical-align:middle;width:15px;height:15px;border:1px solid #d5dbe5;border-radius:5px;margin-right:9px;color:white;font-size:9px}.check.done{background:#51b88a;border-color:#51b88a}.done-text{color:#a6aebc;text-decoration:line-through}.priority,.status{font-size:8px;font-weight:700;padding:5px 7px;border-radius:5px}.high{background:#fff0ed;color:#dc806e}.medium{background:#fff7e9;color:#c39243}.low{background:#edf7f1;color:#52a77d}.todo{background:#f1f3f7;color:#7f8a9e}.progress{background:#edf2ff;color:#6275d9}.completed{background:#eaf7f0;color:#4aa77c}@media(max-width:650px){.heading{align-items:flex-start;flex-direction:column}.summary{grid-template-columns:repeat(2,1fr)}}
  `]
})
export class TasksPageComponent {
  readonly tasks = [
    {title:'Review homepage wireframes',project:'Website redesign',priority:'High',priorityTone:'high',due:'Dec 24, 2026',status:'In progress',statusTone:'progress',done:false},
    {title:'Update API integration notes',project:'Mobile application',priority:'Medium',priorityTone:'medium',due:'Dec 24, 2026',status:'To do',statusTone:'todo',done:false},
    {title:'Share campaign feedback',project:'Q1 marketing campaign',priority:'Low',priorityTone:'low',due:'Dec 23, 2026',status:'Completed',statusTone:'completed',done:true},
    {title:'Prepare sprint planning',project:'Mobile application',priority:'Medium',priorityTone:'medium',due:'Dec 26, 2026',status:'To do',statusTone:'todo',done:false},
    {title:'Validate responsive layouts',project:'Website redesign',priority:'High',priorityTone:'high',due:'Dec 27, 2026',status:'In progress',statusTone:'progress',done:false}
  ];
}