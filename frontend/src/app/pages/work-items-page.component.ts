import { Component, Input } from '@angular/core';
import { FormsModule } from '@angular/forms';

type ItemType = 'Project' | 'Epic' | 'Feature' | 'PBI' | 'Task' | 'Subtask' | 'Bug' | 'Milestone';
type ItemStatus = 'To do' | 'In progress' | 'In review' | 'Done';
interface WorkItem {
  id: number; parentId: number | null; type: ItemType; title: string;
  status: ItemStatus; priority: 'Low' | 'Medium' | 'High'; assignee: string;
  expanded?: boolean;
}

@Component({
  selector: 'ws-work-items-page',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="work-toolbar">
      <div class="tabs" role="tablist">
        <button type="button" [class.selected]="view === 'tree'" (click)="view='tree'">Hierarchy</button>
        <button type="button" [class.selected]="view === 'board'" (click)="view='board'">Board</button>
        <button type="button" [class.selected]="view === 'import'" (click)="view='import'">Import &amp; templates</button>
      </div>
      <button class="primary" type="button" (click)="openCreateDialog()">+ Add work item</button>
    </div>
    <div class="stats">
      <div><strong>{{scopedItems.length}}</strong><span>Work items</span></div>
      <div><strong>{{count('In progress')}}</strong><span>In progress</span></div>
      <div><strong>{{count('Done')}}</strong><span>Completed</span></div>
      <div><strong>{{projectTitle ? 1 : rootItems.length}}</strong><span>Top-level items</span></div>
    </div>
    @if (notice) { <p class="notice" role="status">{{notice}}</p> }
    @if (showCreate) {
      <div class="modal-backdrop" (click)="showCreate=false"><section class="dialog" role="dialog" aria-modal="true" aria-labelledby="work-dialog-title" (click)="$event.stopPropagation()">
        <div class="dialog-head"><div><h2 id="work-dialog-title">{{newParent ? 'Add child item' : 'Add work item'}}</h2><p>{{newParent ? 'Create a child in the selected parent hierarchy.' : 'Add an item to the project hierarchy.'}}</p></div><button class="dialog-close" type="button" aria-label="Close dialog" (click)="showCreate=false">×</button></div>
        <form class="dialog-form" (submit)="addItem($event)">
          <label>Title<input name="title" [(ngModel)]="newTitle" required placeholder="Describe the work"></label>
          <label>Type<select name="type" [(ngModel)]="newType"><option>Project</option><option>Epic</option><option>Feature</option><option>PBI</option><option>Task</option><option>Subtask</option><option>Bug</option><option>Milestone</option></select><small class="field-help">{{typeHelp(newType)}}</small></label>
          <label>Parent item<select name="parent" [(ngModel)]="newParent"><option value="">Top level</option>@for (item of items; track item.id) { <option [value]="item.id">{{item.type}} · {{item.title}}</option> }</select></label>
          <label>Assignee<input name="assignee" [(ngModel)]="newAssignee" placeholder="Name or email"></label>
          <div class="dialog-actions"><button class="secondary" type="button" (click)="showCreate=false">Cancel</button><button class="primary" type="submit">Create item</button></div>
        </form>
      </section></div>
    }

    @if (view === 'tree') {
      <section class="panel">
        <div class="tree-head"><span>WORK ITEM</span><span>ASSIGNEE</span><span>STATUS</span><span>PRIORITY</span><span>ACTIONS</span></div>
        @for (row of visibleItems; track row.item.id) {
          <div class="tree-row" [class.drop-target]="dropTargetId === row.item.id"
            [style.padding-left.px]="14 + row.depth * 25"
            draggable="true" (dragstart)="startDrag($event, row.item)" (dragover)="allowDrop($event)"
            (dragleave)="dropTargetId=null" (drop)="dropOnItem($event, row.item)">
            <div class="item-name">
              @if (hasChildren(row.item.id)) { <button class="expand" type="button" (click)="row.item.expanded = !row.item.expanded">{{row.item.expanded ? '⌄' : '›'}}</button> }
              @else { <span class="expand-spacer"></span> }
              <span class="type-icon" [class]="typeClass(row.item.type)">{{typeSymbol(row.item.type)}}</span>
              <span><strong>{{row.item.title}}</strong><small>{{row.item.type}} · #{{row.item.id}}</small></span>
            </div>
            <span class="assignee">{{row.item.assignee || 'Unassigned'}}</span>
            <span><span class="status" [class]="statusClass(row.item.status)">{{row.item.status}}</span></span>
            <span class="priority" [class]="row.item.priority.toLowerCase()">{{row.item.priority}}</span>
            <span class="actions"><button type="button" (click)="addChild(row.item)" title="Add child">＋</button><button type="button" (click)="cycleStatus(row.item)" title="Change status">↻</button></span>
          </div>
        }
        <div class="tree-foot">Drag and drop is a local demonstration. Server-side authorization, workflow validation and persistence are required for production.</div>
      </section>
    }

    @if (view === 'board') {
      <section class="board">
        @for (status of statuses; track status) {
          <div class="column" (dragover)="allowDrop($event)" (drop)="dropOnStatus($event, status)">
            <div class="column-title"><span class="status-dot" [class]="statusClass(status)"></span><strong>{{status}}</strong><span>{{itemsForStatus(status).length}}</span></div>
            @for (item of itemsForStatus(status); track item.id) {
              <article class="work-card" draggable="true" (dragstart)="startDrag($event,item)">
                <small>{{item.type}} · #{{item.id}}</small><strong>{{item.title}}</strong>
                <div><span class="priority" [class]="item.priority.toLowerCase()">{{item.priority}}</span><span class="card-assignee">{{item.assignee || 'Unassigned'}}</span></div>
              </article>
            }
            @if (itemsForStatus(status).length === 0) { <p class="empty">Drop items here</p> }
          </div>
        }
      </section>
      <p class="tree-foot">Move cards between columns to change status. Production transitions must be validated by the API.</p>
    }

    @if (view === 'import') {
      <section class="panel import-panel">
        <div class="panel-head"><div><h2>Import work items</h2><p>Start with a structured CSV template. Review the preview before adding records to this demo.</p></div><span class="demo">LOCAL PREVIEW</span></div>
        <div class="upload-area">
          <span class="upload-icon">⇧</span><h3>Upload a CSV template</h3>
          <p>Use the WorkSphere column format to preserve parent-child relationships.</p>
          <input type="file" accept=".csv,text/csv" (change)="onFileSelected($event)" aria-label="Choose a CSV file">
          <button type="button" class="secondary" (click)="downloadTemplate()">Download blank CSV template</button>
        </div>
        @if (importError) { <p class="error">{{importError}}</p> }
        @if (importRows.length) {
          <div class="preview-head"><div><h3>Import preview</h3><p>{{importRows.length}} candidate rows found · {{importErrorCount}} validation issues. Nothing is added until you confirm.</p></div><button type="button" class="primary" [disabled]="importErrorCount > 0" (click)="confirmImport()">Add {{importRows.length}} items to demo</button></div>
          <div class="preview-table"><table><thead><tr><th>TYPE</th><th>TITLE</th><th>PARENT KEY</th><th>STATUS</th><th>PRIORITY</th><th>VALIDATION</th></tr></thead><tbody>
            @for (row of importRows; track $index) { <tr><td>{{row.type}}</td><td>{{row.title}}</td><td>{{row.parentExternalKey || '—'}}</td><td>{{row.status}}</td><td>{{row.priority}}</td><td>{{row.errors.length ? row.errors.join('; ') : 'Ready'}}</td></tr> }
          </tbody></table></div>
        }
        <div class="format-note"><strong>Template columns</strong><p>ExternalKey, ParentExternalKey, Type, Title, Description, Status, Priority, AssigneeEmail, StartDate, DueDate, Estimate, AcceptanceCriteria, Tags.</p></div>
        <p class="tree-foot">This frontend demo reads CSV files in your browser only. It does not upload files to a server, run malware scanning, parse PDF/DOCX/XLSX, call AI, or persist imported records. Those require the backend Documents/Imports capability.</p>
      </section>
    }
  `,
  styles: [`
    :host{display:block;color:#252640}.work-toolbar{display:flex;justify-content:space-between;align-items:center;gap:14px;margin:0 0 10px;padding:0 0 8px;border-bottom:1px solid #e8e9f1}.work-toolbar .tabs{margin:0;flex:1}.work-toolbar .primary{flex:none}.primary{border:0;background:#6558d9;color:#fff;border-radius:8px;padding:11px 15px;font-size:13px;font-weight:700;cursor:pointer}.secondary{border:1px solid #dedcf5;background:#fff;color:#6558d9;border-radius:8px;padding:10px 14px;font-weight:700;cursor:pointer}.stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:9px;margin-bottom:11px}.stats div{background:#fff;border:1px solid #e9eaf3;border-radius:10px;padding:10px 13px;display:flex;flex-direction:column;gap:4px}.stats strong{font-size:22px}.stats span{font-size:11px;color:#85879f}.notice{background:#eef8f2;color:#32875f;padding:10px 13px;border-radius:8px;font-size:12px}.tabs{display:flex;gap:5px;border-bottom:0;margin-bottom:0}.tabs button{border:0;background:none;color:#85879f;padding:12px 15px;font:600 13px inherit;cursor:pointer;border-bottom:2px solid transparent}.tabs button.selected{color:#6558d9;border-color:#6558d9}.modal-backdrop{position:fixed;inset:0;z-index:1000;background:#17203380;display:grid;place-items:center;padding:20px}.dialog{width:min(100%,480px);max-height:90vh;overflow:auto;background:#fff;border-radius:15px;padding:22px;box-shadow:0 22px 70px #11182740}.dialog-head{display:flex;justify-content:space-between;gap:15px;align-items:flex-start;margin-bottom:20px}.dialog-head h2{font-size:19px;margin:0 0 5px;color:#252640}.dialog-head p{font-size:12px;color:#85879f;margin:0}.dialog-close{border:0;background:#f2f3f7;border-radius:8px;width:30px;height:30px;font-size:20px;color:#69758a;cursor:pointer}.dialog-form{display:grid;gap:13px}.dialog-form label{display:grid;gap:6px;color:#747891;font-size:11px;font-weight:650}.dialog-form input,.dialog-form select{width:100%;box-sizing:border-box;border:1px solid #e1e3ed;border-radius:8px;padding:11px;font:inherit;color:#373951;background:#fff}.field-help{font-size:10px;color:#999bb0;font-weight:400;line-height:1.35}.dialog-actions{display:flex;justify-content:flex-end;gap:9px;margin-top:5px}.dialog-actions .secondary{border:1px solid #dedcf5;background:#fff;color:#6558d9;border-radius:8px;padding:10px 14px;font-weight:700;cursor:pointer}.panel{background:#fff;border:1px solid #e9eaf3;border-radius:13px;overflow:hidden;box-shadow:0 5px 20px #25264008}.panel-head{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;padding:17px 18px;border-bottom:1px solid #f0f0f5}.panel-head h2{font-size:16px;margin:0 0 5px}.panel-head p{font-size:11px;color:#85879f;margin:0}.demo{font-size:9px;letter-spacing:.6px;color:#6558d9;background:#f1efff;padding:5px 7px;border-radius:5px;white-space:nowrap}.tree-head,.tree-row{display:grid;grid-template-columns:minmax(180px,2fr) minmax(75px,.8fr) minmax(85px,.8fr) 58px 62px;align-items:center;gap:10px}.tree-head{padding:11px 16px;background:#fafafe;color:#9a9bb0;font-size:9px;letter-spacing:.7px;font-weight:750}.tree-row{min-height:61px;padding-top:6px;padding-right:14px;padding-bottom:6px;border-top:1px solid #f1f1f6;font-size:11px;transition:background .15s}.tree-row[draggable=true]{cursor:grab}.tree-row.drop-target{background:#f0edff;outline:1px dashed #6558d9;outline-offset:-2px}.item-name{display:flex;align-items:center;gap:8px;min-width:0}.item-name>span:last-child{display:flex;flex-direction:column;gap:4px;min-width:0}.item-name strong{font-size:12px;color:#34354f;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.item-name small{font-size:10px;color:#999bb0}.expand{width:20px;height:20px;border:0;border-radius:5px;background:#f3f2fa;color:#6558d9;cursor:pointer}.expand-spacer{width:20px;flex:none}.type-icon{width:25px;height:25px;border-radius:7px;display:grid;place-items:center;font-weight:800;background:#f1efff;color:#6558d9;flex:none}.type-icon.project{background:#eeeaff;color:#6558d9}.type-icon.feature{background:#eaf3ff;color:#4384c8}.type-icon.pbi{background:#eaf8f1;color:#309b70}.type-icon.task,.type-icon.subtask{background:#fff4e8;color:#c18a45}.type-icon.bug{background:#fff0ef;color:#d46d68}.type-icon.milestone{background:#f4edff;color:#8b65c7}.assignee,.card-assignee{color:#777991}.status{font-size:10px;padding:5px 7px;border-radius:5px;background:#f1f1f6;color:#6f7188;white-space:nowrap}.status.progress{background:#edf2ff;color:#5575c7}.status.review{background:#fff5e7;color:#b88337}.status.done{background:#eaf7f0;color:#378e66}.priority{font-size:10px;font-weight:700;padding:4px 6px;border-radius:5px}.priority.high{background:#fff0ed;color:#d87968}.priority.medium{background:#fff7e9;color:#bd9148}.priority.low{background:#edf7f1;color:#4c9d75}.actions{display:flex;gap:4px}.actions button{width:27px;height:26px;border:1px solid #e9e9f1;border-radius:6px;background:white;color:#6558d9;cursor:pointer}.tree-foot{font-size:10px;color:#9698ac;padding:12px 16px;background:#fcfcfe;border-top:1px solid #f0f0f5;line-height:1.5}.board{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;overflow:visible}.column{background:#f0f1f8;border-radius:10px;padding:9px;min-height:180px;min-width:0}.column-title{display:flex;align-items:center;gap:7px;padding:4px 3px 12px;font-size:12px}.column-title>span:last-child{margin-left:auto;color:#8a8ba0}.status-dot{width:7px;height:7px;border-radius:50%;background:#aaa}.status-dot.progress{background:#6383dc}.status-dot.review{background:#d8a24f}.status-dot.done{background:#45a77c}.work-card{background:white;border:1px solid #e5e6ef;border-radius:9px;padding:9px;margin-bottom:8px;display:flex;flex-direction:column;gap:9px;cursor:grab;box-shadow:0 2px 5px #25264008}.work-card>small{font-size:9px;color:#999bb0}.work-card>strong{font-size:12px;line-height:1.4}.work-card>div{display:flex;justify-content:space-between;align-items:center}.empty{font-size:11px;color:#a2a3b5;text-align:center;padding:25px 5px}.upload-area{margin:18px;padding:26px;border:1px dashed #c9c6e9;background:#faf9ff;border-radius:11px;text-align:center}.upload-icon{font-size:28px;color:#6558d9}.upload-area h3{font-size:15px;margin:8px 0}.upload-area p{font-size:11px;color:#85879f;margin:0 0 15px}.upload-area input{display:block;margin:0 auto 13px;max-width:100%;font-size:11px}.preview-head{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:0 18px 12px}.preview-head h3{font-size:14px;margin:0 0 4px}.preview-head p{font-size:10px;color:#85879f;margin:0}.preview-table{overflow:auto;padding:0 18px}.preview-table table{width:100%;border-collapse:collapse;min-width:550px}.preview-table th,.preview-table td{text-align:left;padding:9px;border-bottom:1px solid #eeeef4;font-size:10px}.preview-table th{color:#9294a8;background:#fafafe}.format-note{margin:17px;padding:13px;background:#f8f8fc;border-radius:8px}.format-note strong{font-size:11px}.format-note p{font-size:10px;color:#85879f;line-height:1.6;margin:6px 0 0}.error{margin:0 18px 12px;color:#bf514c;font-size:11px}@media(max-width:980px){.board{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:760px){.heading{align-items:flex-start;flex-direction:column}.stats{grid-template-columns:repeat(2,1fr)}.tree-head{display:none}.tree-row{grid-template-columns:minmax(140px,1.5fr) minmax(70px,.8fr) minmax(70px,.7fr);gap:6px}.tree-row>.priority,.tree-row>.actions{display:none}.board{grid-template-columns:repeat(2,minmax(0,1fr))}.preview-head{align-items:flex-start;flex-direction:column}} 
  `]
})
export class WorkItemsPageComponent {
  @Input() context: 'projects' | 'team' = 'projects';
  private _projectName = '';
  activeProjectId = 1;
  @Input() set projectName(value: string) {
    this._projectName = value || '';
    if (this._projectName) {
      let root = this.items.find(item => item.type === 'Project' && item.title === this._projectName);
      if (!root) { const id = Math.max(0, ...this.items.map(item => item.id)) + 1; root = {id, parentId:null, type:'Project', title:this._projectName, status:'To do', priority:'Medium', assignee:'Unassigned', expanded:true}; this.items.push(root); }
      this.activeProjectId = root.id;
      root.expanded = true;
      this.newParent = String(root.id);
      this.newType = 'Epic';
    }
  }
  get projectTitle(){return this._projectName;}
  get scopedItems(){return this.items.filter(item => item.id === this.activeProjectId || this.isDescendant(item.id, this.activeProjectId));}
  view: 'tree' | 'board' | 'import' = 'tree';
  showCreate = false;
  notice = '';
  newTitle = '';
  newType: ItemType = 'Task';
  newParent = '';
  newAssignee = '';
  draggedId: number | null = null;
  dropTargetId: number | null = null;
  importRows: Array<{externalKey:string;parentExternalKey:string;type:ItemType;title:string;status:ItemStatus;priority:'Low'|'Medium'|'High';assignee:string;errors:string[]}> = [];
  get importErrorCount(){return this.importRows.reduce((total,row)=>total+row.errors.length,0);}
  importError = '';
  readonly statuses: ItemStatus[] = ['To do','In progress','In review','Done'];
  items: WorkItem[] = [
    {id:1,parentId:null,type:'Project',title:'Website redesign',status:'In progress',priority:'High',assignee:'Priya',expanded:true},
    {id:2,parentId:1,type:'Epic',title:'Customer onboarding',status:'In progress',priority:'High',assignee:'Rahul',expanded:true},
    {id:3,parentId:2,type:'PBI',title:'As a user, I can create an account',status:'In review',priority:'High',assignee:'Priya',expanded:true},
    {id:4,parentId:3,type:'Task',title:'Build registration API',status:'In progress',priority:'High',assignee:'Amit'},
    {id:5,parentId:3,type:'Task',title:'Create registration form',status:'To do',priority:'Medium',assignee:'Rahul'},
    {id:6,parentId:3,type:'Bug',title:'Show duplicate email validation',status:'To do',priority:'High',assignee:'Unassigned'},
    {id:7,parentId:1,type:'Milestone',title:'Onboarding beta release',status:'To do',priority:'Medium',assignee:'Priya'},
    {id:8,parentId:null,type:'Project',title:'Mobile application',status:'Done',priority:'Medium',assignee:'Amit',expanded:true},
    {id:9,parentId:8,type:'Epic',title:'Mobile experience',status:'Done',priority:'Low',assignee:'Rahul'}
  ];

  get rootItems(){return this.items.filter(x=>x.parentId===null);}
  get visibleItems():Array<{item:WorkItem;depth:number}>{
    const result:Array<{item:WorkItem;depth:number}>=[];
    const visit=(parentId:number,depth:number)=>this.items.filter(x=>x.parentId===parentId).forEach(item=>{result.push({item,depth});if(item.expanded!==false)visit(item.id,depth+1);});
    if(this.projectTitle){const root=this.items.find(x=>x.id===this.activeProjectId);if(root)result.push({item:root,depth:0});visit(this.activeProjectId,1);}
    else {const visitRoots=(parentId:number|null,depth:number)=>this.items.filter(x=>x.parentId===parentId).forEach(item=>{result.push({item,depth});if(item.expanded!==false)visit(item.id,depth+1);});visitRoots(null,0);}
    return result;
  }
  count(status:ItemStatus){return this.scopedItems.filter(x=>x.status===status).length;}
  hasChildren(id:number){return this.items.some(x=>x.parentId===id);}
  itemsForStatus(status:ItemStatus){return this.scopedItems.filter(x=>x.status===status);}
  typeClass(type:ItemType){return type.toLowerCase();}
  typeHelp(type:ItemType){return ({Project:'The project that contains the complete delivery hierarchy.',Epic:'A major business outcome or initiative within a project.',Feature:'A capability delivered within an epic.',PBI:'A user need or product requirement.',Task:'A piece of implementation work.',Subtask:'A smaller action under a task.',Bug:'A defect linked to delivery work.',Milestone:'A significant project or epic checkpoint.'} as Record<ItemType,string>)[type];}
  isAllowedParent(child:ItemType,parent:ItemType){const allowed:Record<ItemType,ItemType[]>={Project:[],Epic:['Project'],Feature:['Epic'],PBI:['Epic','Feature'],Task:['Epic','Feature','PBI'],Subtask:['Task'],Bug:['Epic','Feature','PBI','Task'],Milestone:['Project','Epic']};return allowed[child].includes(parent);}
  typeSymbol(type:ItemType){return ({Project:'PR',Epic:'E',Feature:'F',PBI:'P',Task:'T',Subtask:'↳',Bug:'!',Milestone:'◆'} as Record<ItemType,string>)[type];}
  statusClass(status:ItemStatus){return status==='In progress'?'progress':status==='In review'?'review':status==='Done'?'done':'';}
  addItem(event:Event){
    event.preventDefault();const title=this.newTitle.trim();if(!title)return;
    const parentId=this.newParent?Number(this.newParent):(this.projectTitle?this.activeProjectId:null);
    if(parentId!==null&&!this.items.some(x=>x.id===parentId)){this.notice='Selected parent no longer exists.';return;}
    if(parentId!==null){const parent=this.items.find(x=>x.id===parentId)!;if(!this.isAllowedParent(this.newType,parent.type)){this.notice=this.newType+' cannot be added under '+parent.type+'. Choose a valid parent type.';return;}}
    const id=Math.max(0,...this.items.map(x=>x.id))+1;
    const effectiveType=this.projectTitle && this.newType==='Project'?'Epic':this.newType;
    this.items.push({id,parentId,type:effectiveType,title,status:'To do',priority:'Medium',assignee:this.newAssignee.trim()||'Unassigned'});
    if(parentId!==null){const parent=this.items.find(x=>x.id===parentId);if(parent)parent.expanded=true;}
    this.newTitle='';this.newParent='';this.newAssignee='';this.showCreate=false;this.notice='Work item added to the local demo hierarchy.';
  }
  openCreateDialog(){this.newTitle='';this.newAssignee='';this.newParent=this.projectTitle?String(this.activeProjectId):'';this.newType=this.projectTitle?'Epic':'Project';this.showCreate=true;}
  addChild(parent:WorkItem){this.newTitle='';this.newAssignee='';this.newParent=String(parent.id);this.newType=parent.type==='Task'?'Subtask':parent.type==='Project'?'Epic':parent.type==='Epic'?'Feature':parent.type==='Feature'?'PBI':'Task';this.showCreate=true;this.notice='';}
  cycleStatus(item:WorkItem){const i=this.statuses.indexOf(item.status);item.status=this.statuses[(i+1)%this.statuses.length];this.notice='Status changed locally to '+item.status+'.';}
  startDrag(event:DragEvent,item:WorkItem){this.draggedId=item.id;if(event.dataTransfer){event.dataTransfer.setData('text/plain',String(item.id));event.dataTransfer.effectAllowed='move';}}
  allowDrop(event:DragEvent){event.preventDefault();if(event.dataTransfer)event.dataTransfer.dropEffect='move';}
  dropOnItem(event:DragEvent,target:WorkItem){
    event.preventDefault();const id=this.draggedId??Number(event.dataTransfer?.getData('text/plain'));const moving=this.items.find(x=>x.id===id);
    if(!moving||moving.id===target.id||this.isDescendant(target.id,moving.id)||!this.isAllowedParent(moving.type,target.type)){this.notice='That move is not allowed. Check the parent type and make sure it does not create a cycle.';this.draggedId=null;this.dropTargetId=null;return;}
    moving.parentId=target.id;target.expanded=true;this.notice='Moved "'+moving.title+'" under "'+target.title+'" in the local demo.';this.draggedId=null;this.dropTargetId=null;
  }
  dropOnStatus(event:DragEvent,status:ItemStatus){
    event.preventDefault();const id=this.draggedId??Number(event.dataTransfer?.getData('text/plain'));const moving=this.items.find(x=>x.id===id);
    if(moving){moving.status=status;this.notice='Moved "'+moving.title+'" to '+status+' in the local demo.';}this.draggedId=null;
  }
  isDescendant(candidateId:number,parentId:number):boolean{
    let current=this.items.find(x=>x.id===candidateId);while(current?.parentId!==null&&current?.parentId!==undefined){if(current.parentId===parentId)return true;current=this.items.find(x=>x.id===current?.parentId);}return false;
  }
  async onFileSelected(event:Event){
    const file=(event.target as HTMLInputElement).files?.[0];this.importRows=[];this.importError='';
    if(!file)return;if(!file.name.toLowerCase().endsWith('.csv')){this.importError='Please select a CSV file. The initial browser preview supports CSV only.';return;}
    if(file.size>2*1024*1024){this.importError='File is larger than the 2 MB demo limit.';return;}
    try{
      const text=await file.text();const lines=text.split(/\r?\n/).filter(x=>x.trim().length>0);if(lines.length<2)throw new Error('The CSV must contain a header and at least one data row.');
      const headers=this.parseCsvLine(lines[0]).map(x=>x.trim().toLowerCase());const titleIndex=headers.indexOf('title');const typeIndex=headers.indexOf('type');
      if(titleIndex<0||typeIndex<0)throw new Error('Required columns are missing. Include at least Type and Title.');
      const get=(cells:string[],name:string,fallback='')=>{const i=headers.indexOf(name.toLowerCase());return i>=0?(cells[i]??fallback).trim():fallback;};
      const validTypes:ItemType[]=['Project','Epic','Feature','PBI','Task','Subtask','Bug','Milestone'];
      const validStatuses:ItemStatus[]=['To do','In progress','In review','Done'];
      const validPriorities=['Low','Medium','High'] as const;
      this.importRows=lines.slice(1).map((line,index)=>{
        const c=this.parseCsvLine(line);
        const rawType=get(c,'type','Task');const rawStatus=get(c,'status','To do');const rawPriority=get(c,'priority','Medium');
        const type=validTypes.includes(rawType as ItemType)?rawType as ItemType:'Task';
        const status=validStatuses.includes(rawStatus as ItemStatus)?rawStatus as ItemStatus:'To do';
        const priority=(validPriorities as readonly string[]).includes(rawPriority)?rawPriority as 'Low'|'Medium'|'High':'Medium';
        const errors:string[]=[];
        const title=get(c,'title');const externalKey=get(c,'externalkey',String(index+1));const parentExternalKey=get(c,'parentexternalkey');
        if(!title)errors.push('Title is required');
        if(!validTypes.includes(rawType as ItemType))errors.push('Unknown work item type');
        if(get(c,'status')&&!validStatuses.includes(rawStatus as ItemStatus))errors.push('Unknown status');
        if(get(c,'priority')&&!(validPriorities as readonly string[]).includes(rawPriority))errors.push('Unknown priority');
        return {externalKey,parentExternalKey,type,title,status,priority,assignee:get(c,'assigneeemail'),errors};
      }).filter(x=>x.title.length>0||x.errors.length>0);
      if(!this.importRows.length)throw new Error('No rows with a Title value were found.');
      const keyCounts=new Map<string,number>();
      for(const row of this.importRows)keyCounts.set(row.externalKey,(keyCounts.get(row.externalKey)||0)+1);
      const keys=new Set(this.importRows.map(row=>row.externalKey));
      for(const row of this.importRows){
        if(!row.externalKey)row.errors.push('ExternalKey is required');
        if((keyCounts.get(row.externalKey)||0)>1)row.errors.push('ExternalKey must be unique');
        if(row.parentExternalKey&&!keys.has(row.parentExternalKey))row.errors.push('ParentExternalKey does not match an imported row');
        if(row.parentExternalKey===row.externalKey)row.errors.push('An item cannot be its own parent');
        const parent=this.importRows.find(candidate=>candidate.externalKey===row.parentExternalKey);
        if(parent&&!this.isAllowedParent(row.type,parent.type))row.errors.push(parent.type+' cannot be the parent of '+row.type);
      }
      const byKey=new Map(this.importRows.map(row=>[row.externalKey,row]));
      for(const row of this.importRows){
        const visited=new Set<string>();let current:typeof row|undefined=row;
        while(current?.parentExternalKey){
          if(visited.has(current.externalKey)){row.errors.push('Circular parent relationship detected');break;}
          visited.add(current.externalKey);current=byKey.get(current.parentExternalKey);
        }
      }
    }catch(error){this.importError=error instanceof Error?error.message:'Unable to read this CSV file.';this.importRows=[];}
  }
  parseCsvLine(line:string):string[]{const result:string[]=[];let value='';let quoted=false;for(let i=0;i<line.length;i++){const ch=line[i];if(ch==='"'){if(quoted&&line[i+1]==='"'){value+='"';i++;}else quoted=!quoted;}else if(ch===','&&!quoted){result.push(value);value='';}else value+=ch;}result.push(value);return result;}
  confirmImport(){
    if(this.importErrorCount>0){this.importError='Resolve all validation issues before importing.';return;}
    const keyMap=new Map<string,number>();for(const row of this.importRows){const id=Math.max(0,...this.items.map(x=>x.id))+1;keyMap.set(row.externalKey,id);this.items.push({id,parentId:this.projectTitle?this.activeProjectId:null,type:row.type==='Project'&&this.projectTitle?'Epic':row.type,title:row.title,status:row.status,priority:row.priority,assignee:row.assignee||'Unassigned'});}
    for(const row of this.importRows){const id=keyMap.get(row.externalKey);const parentId=keyMap.get(row.parentExternalKey);const item=this.items.find(x=>x.id===id);if(item&&parentId&&parentId!==id)item.parentId=parentId;}
    const count=this.importRows.length;this.importRows=[];this.view='tree';this.notice=count+' work items added to the local demo. Parent links were resolved within the imported file.';
  }
  downloadTemplate(){
    const csv='ExternalKey,ParentExternalKey,Type,Title,Description,Status,Priority,AssigneeEmail,StartDate,DueDate,Estimate,AcceptanceCriteria,Tags\nE-1,,Epic,Customer onboarding,,To do,High,,,,,,\nF-1,E-1,Feature,Account registration,,To do,Medium,,,,,,\nP-1,F-1,PBI,User can register,,To do,Medium,,,,,,\nT-1,P-1,Task,Build registration API,,To do,Medium,,,,,,\n';
    const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8;'}));const anchor=document.createElement('a');anchor.href=url;anchor.download='worksphere-work-items-template.csv';anchor.click();URL.revokeObjectURL(url);
  }
}
