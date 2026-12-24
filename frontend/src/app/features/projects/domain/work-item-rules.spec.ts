import { describe, expect, it } from 'vitest';
import { canAddChild, defaultChildType } from './work-item-rules';

describe('work item hierarchy rules', () => {
  it.each([
    ['Epic', 'Project'], ['Feature', 'Epic'], ['PBI', 'Feature'],
    ['Task', 'PBI'], ['Subtask', 'Task'], ['Bug', 'Task'], ['Milestone', 'Project']
  ] as const)('allows %s under %s', (child, parent) => {
    expect(canAddChild(child, parent)).toBe(true);
  });

  it.each([
    ['Project', 'Epic'], ['Epic', 'Feature'], ['Subtask', 'PBI'],
    ['Milestone', 'Task'], ['Task', 'Project']
  ] as const)('rejects %s under %s', (child, parent) => {
    expect(canAddChild(child, parent)).toBe(false);
  });

  it('suggests the next natural child type for each hierarchy level', () => {
    expect(defaultChildType('Project')).toBe('Epic');
    expect(defaultChildType('Epic')).toBe('Feature');
    expect(defaultChildType('Feature')).toBe('PBI');
    expect(defaultChildType('PBI')).toBe('Task');
    expect(defaultChildType('Task')).toBe('Subtask');
  });
});
