import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DEMO_PROJECTS, DEMO_TASKS, DEMO_MEMBERS } from '../../../core/demo/demo-workspace.data';
import { summarizeTasks, summarizeMembers, summarizePriorities } from '../../../shared/utils/workspace-metrics';

@Component({
  standalone: true,
  selector: 'ws-reports-page',
  imports: [RouterLink],
  template: `
    <div class="heading"><div><p class="eyebrow">WORKSPACE INSIGHTS</p><h1>Reports</h1><p class="sub">A clear view of delivery health, task status and team capacity.</p></div><span class="demo-tag"><i></i> DEMO DATA</span></div>
    <div class="metric-grid">
      <article class="metric"><span class="metric-icon violet">▦</span><div><small>Projects tracked</small><strong>{{ projects.length }}</strong><em>Across the workspace</em></div></article>
      <article class="metric"><span class="metric-icon blue">☷</span><div><small>Tasks tracked</small><strong>{{ taskMetrics.total }}</strong><em>Across {{ projects.length }} projects</em></div></article>
      <article class="metric"><span class="metric-icon green">✓</span><div><small>Tasks completed</small><strong>{{ taskMetrics.completed }}</strong><em>{{ completionRate }}% of sample tasks</em></div></article>
      <article class="metric"><span class="metric-icon orange">♧</span><div><small>Workspace people</small><strong>{{ memberMetrics.total }}</strong><em>{{ memberMetrics.active }} active · {{ memberMetrics.invited }} invited · {{ memberMetrics.suspended }} suspended</em></div></article>
    </div>

    <div class="report-grid">
      <section class="panel delivery">
        <div class="panel-head"><div><h2>Project delivery</h2><p>Completion progress for each sample project.</p></div><span class="panel-icon">↗</span></div>
        @for(project of projects;track project.name){<div class="delivery-row"><div class="delivery-meta"><span class="project-dot" [class]="project.tone"></span><strong>{{project.name}}</strong><b>{{project.progress}}%</b></div><div class="bar"><span [style.width.%]="project.progress" [class]="project.tone"></span></div><small>{{project.status}} · Due {{project.due}}</small></div>}
        <div class="panel-foot">Progress values are illustrative demo values, not calculated from completed work items.</div>
      </section>

      <section class="panel status-panel">
        <div class="panel-head"><div><h2>Task status</h2><p>Distribution across {{ taskMetrics.total }} demo tasks.</p></div><span class="panel-icon">◎</span></div>
        <div class="status-total"><strong>{{ taskMetrics.total }}</strong><span>total tasks</span></div>
        <div class="stacked-bar"><span class="todo" [style.width.%]="taskMetrics.toDo / taskMetrics.total * 100"></span><span class="inprogress" [style.width.%]="taskMetrics.inProgress / taskMetrics.total * 100"></span><span class="completed" [style.width.%]="taskMetrics.completed / taskMetrics.total * 100"></span></div>
        <div class="legend"><div><i class="todo-dot"></i><span>To do</span><b>{{ taskMetrics.toDo }}</b></div><div><i class="progress-dot"></i><span>In progress</span><b>{{ taskMetrics.inProgress }}</b></div><div><i class="complete-dot"></i><span>Completed</span><b>{{ taskMetrics.completed }}</b></div></div>
      </section>

      <section class="panel priority-panel">
        <div class="panel-head"><div><h2>Priority mix</h2><p>Where the team's attention is focused.</p></div><span class="panel-icon">⚑</span></div>
        <div class="priority-row"><span class="priority-label"><i class="high-dot"></i>High priority</span><div class="priority-track"><span class="high-fill" [style.width.%]="priorityMetrics.high / taskMetrics.total * 100"></span></div><b>{{ priorityMetrics.high }}</b></div>
        <div class="priority-row"><span class="priority-label"><i class="medium-dot"></i>Medium priority</span><div class="priority-track"><span class="medium-fill" [style.width.%]="priorityMetrics.medium / taskMetrics.total * 100"></span></div><b>{{ priorityMetrics.medium }}</b></div>
        <div class="priority-row"><span class="priority-label"><i class="low-dot"></i>Low priority</span><div class="priority-track"><span class="low-fill" [style.width.%]="priorityMetrics.low / taskMetrics.total * 100"></span></div><b>{{ priorityMetrics.low }}</b></div>
      </section>

      <section class="panel team-panel">
        <div class="panel-head"><div><h2>Workspace access</h2><p>People by current access state.</p></div><a routerLink="/team">Manage team →</a></div>
        <div class="people-stats"><div><strong>{{ memberMetrics.active }}</strong><span>Active</span></div><div><strong>{{ memberMetrics.invited }}</strong><span>Invited</span></div><div><strong>{{ memberMetrics.suspended }}</strong><span>Suspended</span></div></div>
        <div class="access-bar"><span class="access-active" [style.width.%]="memberMetrics.active / memberMetrics.total * 100"></span><span class="access-invited" [style.width.%]="memberMetrics.invited / memberMetrics.total * 100"></span><span class="access-suspended" [style.width.%]="memberMetrics.suspended / memberMetrics.total * 100"></span></div>
        <p class="access-note">Invite status and access controls are demonstrated in the Team section.</p>
      </section>
    </div>
    <div class="report-note"><span>ⓘ</span><p><strong>About this report</strong> These values are a consistent sample dataset for product demonstration. Live reporting, historical trends, date-range filters and export will be connected when the reporting API is implemented.</p></div>
  `,
  styles: [`
    :host{display:block;color:#26334b}.heading{display:flex;justify-content:space-between;align-items:flex-end;gap:15px;margin-bottom:20px}.eyebrow{font-size:10px;color:#929daf;letter-spacing:1.1px;font-weight:800;margin:0 0 8px}h1{font-size:29px;margin:0;letter-spacing:-.7px}.sub{color:#8994a7;font-size:12px;margin:7px 0 0}.demo-tag{display:flex;align-items:center;gap:6px;background:#f0edff;color:#6256c8;border-radius:20px;padding:6px 9px;font-size:8px;font-weight:800;letter-spacing:.6px}.demo-tag i{width:6px;height:6px;background:#7b6de1;border-radius:50%}
    .metric-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-bottom:15px}.metric{display:flex;align-items:center;gap:12px;background:#fff;border:1px solid #e9edf3;border-radius:12px;padding:14px;box-shadow:0 4px 14px #25365a05}.metric-icon{width:36px;height:36px;flex:none;display:grid;place-items:center;border-radius:10px;font-size:16px}.violet{background:#f1edff;color:#8764d5}.blue{background:#eaf2ff;color:#5489db}.green{background:#e8f8f0;color:#3aaf7c}.orange{background:#fff3e8;color:#df9a4d}.metric div{display:grid;gap:3px;min-width:0}.metric small{font-size:9px;color:#929daf}.metric strong{font-size:23px;line-height:1.1;color:#27354d}.metric em{font-size:8px;color:#a0a9b7;font-style:normal}
    .report-grid{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(280px,1fr);gap:14px;align-items:stretch}.panel{background:#fff;border:1px solid #e9edf3;border-radius:13px;padding:17px;box-shadow:0 4px 15px #25365a05;min-width:0}.panel-head{display:flex;justify-content:space-between;align-items:flex-start;gap:10px;margin-bottom:15px}.panel-head h2{font-size:13px;color:#303d55;margin:0;font-weight:800}.panel-head p{font-size:9px;color:#9aa4b3;margin:5px 0 0}.panel-icon{width:28px;height:28px;border-radius:8px;background:#f2f0ff;color:#7668d9;display:grid;place-items:center;font-size:15px}.panel-head a{font-size:9px;color:#6558d9;text-decoration:none;font-weight:800;white-space:nowrap}
    .delivery-row{padding:10px 0;border-top:1px solid #f0f2f6}.delivery-meta{display:flex;align-items:center;gap:8px}.delivery-meta strong{font-size:10px;color:#4a566c;flex:1}.delivery-meta b{font-size:10px;color:#303d55}.project-dot{width:8px;height:8px;border-radius:50%}.project-dot.purple{background:#9274e8}.project-dot.blue{background:#5d91e1}.project-dot.orange{background:#e1a04e}.project-dot.green{background:#49b58a}.bar{height:6px;background:#f0f2f7;border-radius:10px;overflow:hidden;margin:8px 0 5px}.bar span{height:100%;display:block;border-radius:10px}.bar span.purple{background:#9274e8}.bar span.blue{background:#5d91e1}.bar span.orange{background:#e1a04e}.bar span.green{background:#49b58a}.delivery-row small{font-size:8px;color:#a0a9b7}.panel-foot{font-size:8px;line-height:1.5;color:#a0a9b7;border-top:1px solid #f0f2f6;padding-top:10px;margin-top:5px}
    .status-total{display:flex;align-items:baseline;gap:7px;margin:6px 0 12px}.status-total strong{font-size:28px;color:#2b3850}.status-total span{font-size:9px;color:#9aa4b3}.stacked-bar{height:11px;border-radius:20px;overflow:hidden;display:flex;background:#f1f2f6}.stacked-bar span{height:100%}.todo{background:#a8b2c4}.inprogress{background:#6f70db}.completed{background:#45b889}.legend{display:grid;gap:11px;margin-top:17px}.legend div{display:flex;align-items:center;gap:8px;font-size:10px;color:#7d899d}.legend b{margin-left:auto;color:#35415a}.legend i,.priority-label i{width:8px;height:8px;border-radius:50%}.todo-dot{background:#a8b2c4}.progress-dot{background:#6f70db}.complete-dot{background:#45b889}
    .priority-row{display:grid;grid-template-columns:115px 1fr 16px;align-items:center;gap:9px;margin:16px 0}.priority-label{display:flex;align-items:center;gap:7px;font-size:9px;color:#7d899d;white-space:nowrap}.high-dot{background:#e58b7d}.medium-dot{background:#e2b45e}.low-dot{background:#55b78a}.priority-track{height:7px;border-radius:10px;background:#f1f2f6;overflow:hidden}.priority-track span{display:block;height:100%;border-radius:10px}.high-fill{background:#e58b7d}.medium-fill{background:#e2b45e}.low-fill{background:#55b78a}.priority-row>b{font-size:10px;color:#35415a}
    .people-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.people-stats div{background:#fafbfe;border:1px solid #eff1f6;border-radius:9px;padding:11px 9px;display:flex;flex-direction:column;gap:4px}.people-stats strong{font-size:20px;color:#35415a}.people-stats span{font-size:9px;color:#929daf}.access-bar{display:flex;gap:3px;height:7px;border-radius:10px;overflow:hidden;margin:13px 0 8px}.access-bar span{display:block}.access-active{width:60%;background:#48b487}.access-invited{width:20%;background:#e3b45e}.access-suspended{width:20%;background:#dc887b}.access-note{font-size:8px;color:#a0a9b7;margin:0}.report-note{display:flex;gap:9px;align-items:flex-start;padding:11px 13px;border-radius:10px;background:#f8f9fc;border:1px solid #eceef4;margin-top:14px;color:#8e98a9}.report-note>span{font-size:14px}.report-note p{font-size:9px;line-height:1.55;margin:0}.report-note strong{color:#59657a;margin-right:4px}
    @media(max-width:950px){.metric-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.report-grid{grid-template-columns:1fr 1fr}.delivery{grid-column:1/-1}}
    @media(max-width:600px){.heading{align-items:flex-start;flex-direction:column}.metric-grid{gap:8px}.metric{padding:11px;gap:8px}.metric-icon{width:30px;height:30px}.metric strong{font-size:20px}.report-grid{grid-template-columns:1fr}.delivery{grid-column:auto}.priority-row{grid-template-columns:110px 1fr 16px}}
  `]
})
export class ReportsPageComponent {
  readonly projects = DEMO_PROJECTS.map(project => ({ ...project }));
  readonly taskMetrics = summarizeTasks(DEMO_TASKS);
  readonly memberMetrics = summarizeMembers(DEMO_MEMBERS);
  readonly priorityMetrics = summarizePriorities(DEMO_TASKS);
  get completionRate() { return this.taskMetrics.total ? Math.round(this.taskMetrics.completed / this.taskMetrics.total * 100) : 0; }
}
