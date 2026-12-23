import { Component } from '@angular/core';

@Component({
  standalone: true,
  selector: 'ws-projects-page',
  template: `
    <div class="heading"><div><p class="eyebrow">WORKSPACE</p><h1>Projects</h1><p>Plan, track and deliver great work together.</p></div><button type="button">＋ New project</button></div>
    <div class="toolbar"><div class="search">⌕ <input aria-label="Search projects" placeholder="Search projects"></div><div class="filters"><button type="button">All projects⌄</button><button type="button">Status⌄</button></div></div>
    <div class="table-wrap"><table><thead><tr><th>PROJECT</th><th>STATUS</th><th>PROGRESS</th><th>TEAM</th><th>DUE DATE</th></tr></thead><tbody>
      @for (project of projects; track project.name) {
        <tr><td><div class="name"><span [class]="project.tone">{{ project.symbol }}</span><div><strong>{{ project.name }}</strong><small>{{ project.category }}</small></div></div></td><td><i [class]="project.statusTone"></i>{{ project.status }}</td><td><div class="progress"><span><b [style.width.%]="project.progress"></b></span><small>{{ project.progress }}%</small></div></td><td><div class="avatars"><span>AK</span><span>JD</span><span>SM</span></div></td><td>{{ project.due }}</td></tr>
      }
    </tbody></table></div>
  `,
  styles: [`
    :host{display:block}.heading{display:flex;justify-content:space-between;align-items:flex-end;margin-bottom:25px;gap:15px}.eyebrow{font-size:9px;letter-spacing:1.2px;color:#9aa4b5;font-weight:750;margin:0 0 8px}h1{font-size:26px;color:#26334b;margin:0;letter-spacing:-.7px}.heading p:last-child{font-size:11px;color:#929daf;margin:7px 0 0}.heading button{border:0;background:#5869e8;color:white;border-radius:8px;padding:11px 15px;font-size:10px;font-weight:700}.toolbar{display:flex;justify-content:space-between;gap:12px;margin-bottom:15px}.search{background:white;border:1px solid #e8ecf2;border-radius:8px;padding:0 11px;display:flex;align-items:center;gap:8px;color:#9ba5b4;width:260px}.search input{border:0;outline:0;padding:10px 0;width:100%;font:inherit;font-size:10px}.filters{display:flex;gap:8px}.filters button{border:1px solid #e8ecf2;background:white;border-radius:8px;padding:0 12px;color:#68758b;font-size:10px}.table-wrap{background:white;border:1px solid #e9edf3;border-radius:11px;overflow:auto}table{width:100%;border-collapse:collapse;min-width:680px}th{text-align:left;padding:14px 17px;background:#fafbfc;color:#9aa4b3;font-size:8px;letter-spacing:.8px;font-weight:750}td{padding:16px 17px;border-top:1px solid #f0f2f6;color:#68758b;font-size:10px}.name{display:flex;align-items:center;gap:10px}.name>span{width:33px;height:33px;border-radius:9px;display:grid;place-items:center}.purple{background:#f1edff;color:#8764d5}.blue{background:#eaf2ff;color:#5489db}.orange{background:#fff3e8;color:#df9a4d}.green{background:#e8f8f0;color:#3aaf7c}.name div{display:flex;flex-direction:column;gap:4px}.name strong{font-size:10px;color:#35415a}.name small{font-size:9px;color:#a0a9b7}td i{display:inline-block;width:6px;height:6px;border-radius:50%;margin-right:7px}.active{background:#54b78a}.review{background:#e6ae55}.planning{background:#9b85d5}.progress{display:flex;align-items:center;gap:8px}.progress>span{width:75px;height:5px;background:#eef1f5;border-radius:5px;overflow:hidden}.progress b{display:block;height:100%;background:#6878e9;border-radius:5px}.progress small{font-size:9px}.avatars{display:flex;padding-left:5px}.avatars span{width:23px;height:23px;margin-left:-5px;border:2px solid white;border-radius:50%;display:grid;place-items:center;background:#e9eaff;color:#6975c8;font-size:7px;font-weight:700}.avatars span:nth-child(2){background:#e7f5ef;color:#4c9c7a}.avatars span:nth-child(3){background:#fff0e7;color:#c28b5c}@media(max-width:600px){.heading{align-items:flex-start;flex-direction:column}.toolbar{flex-direction:column}.search{width:auto;height:37px}.filters button{height:35px}}
  `]
})
export class ProjectsPageComponent {
  readonly projects = [
    { name:'Website redesign',category:'Design · 8 members',status:'In progress',statusTone:'active',progress:72,due:'Jan 12, 2027',tone:'purple',symbol:'✳' },
    { name:'Mobile application',category:'Development · 6 members',status:'In progress',statusTone:'active',progress:48,due:'Jan 18, 2027',tone:'blue',symbol:'▣' },
    { name:'Q1 marketing campaign',category:'Marketing · 4 members',status:'In review',statusTone:'review',progress:90,due:'Jan 08, 2027',tone:'orange',symbol:'◈' },
    { name:'Customer portal',category:'Product · 5 members',status:'Planning',statusTone:'planning',progress:24,due:'Feb 02, 2027',tone:'green',symbol:'⌘' },
    { name:'Internal knowledge base',category:'Operations · 3 members',status:'In progress',statusTone:'active',progress:61,due:'Feb 14, 2027',tone:'purple',symbol:'▤' }
  ];
}