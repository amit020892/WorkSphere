import type { DemoMember, DemoProject, DemoTask } from '../../shared/models/workspace.models';
export const DEMO_REFERENCE_DATE_LABEL='Dec 24, 2026';
export const DEMO_PROJECTS:DemoProject[]=[
{name:'Website redesign',category:'Design · 8 members',status:'In progress',progress:72,due:'Jan 12, 2027',tone:'purple',statusTone:'active',symbol:'✳'},
{name:'Mobile application',category:'Development · 6 members',status:'In progress',progress:48,due:'Jan 18, 2027',tone:'blue',statusTone:'active',symbol:'▣'},
{name:'Q1 marketing campaign',category:'Marketing · 4 members',status:'In review',progress:90,due:'Jan 08, 2027',tone:'orange',statusTone:'review',symbol:'◈'},
{name:'Customer portal',category:'Product · 5 members',status:'Planning',progress:24,due:'Feb 02, 2027',tone:'green',statusTone:'planning',symbol:'⌘'},
{name:'Internal knowledge base',category:'Operations · 3 members',status:'In progress',progress:61,due:'Feb 14, 2027',tone:'purple',statusTone:'active',symbol:'▤'}];
export const DEMO_TASKS:DemoTask[]=[
{title:'Review homepage wireframes',project:'Website redesign',priority:'High',priorityTone:'high',due:'Dec 24, 2026',status:'In progress'},
{title:'Update API integration notes',project:'Mobile application',priority:'Medium',priorityTone:'medium',due:'Dec 24, 2026',status:'To do'},
{title:'Share campaign feedback',project:'Q1 marketing campaign',priority:'Low',priorityTone:'low',due:'Dec 23, 2026',status:'Completed'},
{title:'Prepare sprint planning',project:'Mobile application',priority:'Medium',priorityTone:'medium',due:'Dec 26, 2026',status:'To do'},
{title:'Validate responsive layouts',project:'Website redesign',priority:'High',priorityTone:'high',due:'Dec 27, 2026',status:'In progress'}];
export const DEMO_MEMBERS:DemoMember[]=[
{name:'Amit Kumar',email:'amit@acmestudio.com',initials:'AK',role:'Admin',status:'Active',joined:'Dec 01, 2026',tone:'lilac'},
{name:'Jordan Davis',email:'jordan@acmestudio.com',initials:'JD',role:'Project Manager',status:'Active',joined:'Dec 03, 2026',tone:'blue'},
{name:'Sofia Martinez',email:'sofia@acmestudio.com',initials:'SM',role:'Developer',status:'Active',joined:'Dec 05, 2026',tone:'green'},
{name:'Noah Williams',email:'noah@acmestudio.com',initials:'NW',role:'Tester',status:'Invited',joined:'Pending',tone:'orange'},
{name:'Olivia Chen',email:'olivia@acmestudio.com',initials:'OC',role:'Viewer',status:'Suspended',joined:'Nov 18, 2026',tone:'lilac'}];
