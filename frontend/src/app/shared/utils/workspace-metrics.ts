import type { DemoMember, DemoTask, DemoProject } from '../models/workspace.models';
export interface TaskStatusSummary{total:number;toDo:number;inProgress:number;completed:number;}
export interface MemberStatusSummary{total:number;active:number;invited:number;suspended:number;}
export function summarizeTasks(tasks:readonly DemoTask[]):TaskStatusSummary{const toDo=tasks.filter(t=>t.status==='To do').length;const inProgress=tasks.filter(t=>t.status==='In progress').length;const completed=tasks.filter(t=>t.status==='Completed').length;return{total:tasks.length,toDo,inProgress,completed};}
export function summarizeMembers(members:readonly DemoMember[]):MemberStatusSummary{const active=members.filter(m=>m.status==='Active').length;const invited=members.filter(m=>m.status==='Invited').length;const suspended=members.filter(m=>m.status==='Suspended').length;return{total:members.length,active,invited,suspended};}
export function summarizePriorities(tasks:readonly DemoTask[]){return{high:tasks.filter(t=>t.priority==='High').length,medium:tasks.filter(t=>t.priority==='Medium').length,low:tasks.filter(t=>t.priority==='Low').length};}
export function averageProjectProgress(projects:readonly DemoProject[]):number{return projects.length?Math.round(projects.reduce((sum,p)=>sum+p.progress,0)/projects.length):0;}
