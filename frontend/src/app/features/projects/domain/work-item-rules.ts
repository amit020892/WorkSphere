export type ItemType = 'Project' | 'Epic' | 'Feature' | 'PBI' | 'Task' | 'Subtask' | 'Bug' | 'Milestone';

const ALLOWED_PARENTS: Record<ItemType, readonly ItemType[]> = {
  Project: [],
  Epic: ['Project'],
  Feature: ['Epic'],
  PBI: ['Epic', 'Feature'],
  Task: ['Epic', 'Feature', 'PBI'],
  Subtask: ['Task'],
  Bug: ['Epic', 'Feature', 'PBI', 'Task'],
  Milestone: ['Project', 'Epic']
};

const DEFAULT_CHILD_TYPES: Record<ItemType, ItemType> = {
  Project: 'Epic',
  Epic: 'Feature',
  Feature: 'PBI',
  PBI: 'Task',
  Task: 'Subtask',
  Subtask: 'Task',
  Bug: 'Task',
  Milestone: 'Task'
};

export function canAddChild(child: ItemType, parent: ItemType): boolean {
  return ALLOWED_PARENTS[child].includes(parent);
}

export function defaultChildType(parent: ItemType): ItemType {
  return DEFAULT_CHILD_TYPES[parent];
}
