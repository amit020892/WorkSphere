export type DemoTaskStatus = 'To do' | 'In progress' | 'Completed';
export type DemoMemberStatus = 'Active' | 'Invited' | 'Suspended';
export interface DemoProject {
  name:string; category:string; description?:string; visibility?:string;
  versionControl?:string; process?:string;
  status:'In progress'|'In review'|'Planning'; progress:number; due:string;
  tone:'purple'|'blue'|'orange'|'green'; statusTone:'active'|'review'|'planning'; symbol:string;
}
export interface DemoTask {
  title:string; project:string; priority:'Low'|'Medium'|'High';
  priorityTone:'low'|'medium'|'high'; due:string; status:DemoTaskStatus;
}
export interface DemoMember {
  name:string; email:string; initials:string; role:string;
  status:DemoMemberStatus; joined:string; tone:string;
}
