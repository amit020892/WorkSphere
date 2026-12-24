import { describe, expect, it } from 'vitest';
import { ProjectCatalogService } from './project-catalog.service';

describe('ProjectCatalogService', () => {
  const service = new ProjectCatalogService();

  it('returns an independent copy of the demo projects', () => {
    const first = service.getInitialProjects();
    first.pop();
    expect(service.getInitialProjects()).toHaveLength(3);
  });

  it('rejects blank project names', () => {
    const result = service.createProject({ name: '  ', description: '', visibility: 'Private', versionControl: 'Git', process: 'Agile' }, []);
    expect(result.project).toBeNull();
    expect(result.error).toBe('Project name is required.');
  });

  it('rejects duplicate names without case sensitivity', () => {
    const existing = service.getInitialProjects();
    const result = service.createProject({ name: existing[0].name.toUpperCase(), description: '', visibility: 'Private', versionControl: 'Git', process: 'Agile' }, existing);
    expect(result.project).toBeNull();
    expect(result.error).toBe('A project with this name already exists.');
  });

  it('trims input and applies the selected DevOps configuration', () => {
    const result = service.createProject({ name: '  New portal  ', description: '  Customer access  ', visibility: 'Public', versionControl: 'TFVC', process: 'Scrum' }, []);
    expect(result.error).toBeNull();
    expect(result.project).toMatchObject({
      name: 'New portal',
      description: 'Customer access',
      visibility: 'Public',
      versionControl: 'TFVC',
      process: 'Scrum',
      category: 'Scrum · TFVC',
      status: 'Planning',
      progress: 0,
      due: 'Not set'
    });
  });
});
