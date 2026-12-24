import { describe, expect, it } from 'vitest';
import { DEMO_MEMBERS, DEMO_PROJECTS, DEMO_TASKS } from './demo-workspace.data';
describe('demo workspace baseline',()=>{
 it('keeps project names unique',()=>expect(new Set(DEMO_PROJECTS.map(p=>p.name)).size).toBe(DEMO_PROJECTS.length));
 it('references an existing project from every task',()=>{const names=new Set(DEMO_PROJECTS.map(p=>p.name));expect(DEMO_TASKS.every(t=>names.has(t.project))).toBe(true);});
 it('contains five sample people',()=>expect(DEMO_MEMBERS).toHaveLength(5));
});
