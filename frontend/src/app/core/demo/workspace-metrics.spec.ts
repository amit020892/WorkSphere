import { describe, expect, it } from 'vitest';
import { DEMO_MEMBERS, DEMO_PROJECTS, DEMO_TASKS } from './demo-workspace.data';
import { averageProjectProgress, summarizeMembers, summarizePriorities, summarizeTasks } from '../../shared/utils/workspace-metrics';
describe('workspace metrics',()=>{
 it('summarizes the shared task baseline',()=>expect(summarizeTasks(DEMO_TASKS)).toEqual({total:5,toDo:2,inProgress:2,completed:1}));
 it('summarizes member access states',()=>expect(summarizeMembers(DEMO_MEMBERS)).toEqual({total:5,active:3,invited:1,suspended:1}));
 it('summarizes task priorities',()=>expect(summarizePriorities(DEMO_TASKS)).toEqual({high:2,medium:2,low:1}));
 it('calculates portfolio average and handles empty input',()=>{expect(averageProjectProgress(DEMO_PROJECTS)).toBe(59);expect(averageProjectProgress([])).toBe(0);});
});
