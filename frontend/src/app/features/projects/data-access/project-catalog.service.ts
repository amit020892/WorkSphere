import { Injectable } from '@angular/core';
import { DEMO_PROJECTS } from '../../../core/demo/demo-workspace.data';
import type { DemoProject } from '../../../shared/models/workspace.models';

export interface CreateProjectInput {
  name: string;
  description: string;
  visibility: string;
  versionControl: string;
  process: string;
}

export interface CreateProjectResult {
  project: DemoProject | null;
  error: string | null;
}

@Injectable({ providedIn: 'root' })
export class ProjectCatalogService {
  getInitialProjects(): DemoProject[] {
    return DEMO_PROJECTS.map(project => ({ ...project }));
  }

  createProject(input: CreateProjectInput, existing: readonly DemoProject[]): CreateProjectResult {
    const name = input.name.trim();
    if (!name) return { project: null, error: 'Project name is required.' };
    if (existing.some(project => project.name.toLowerCase() === name.toLowerCase())) {
      return { project: null, error: 'A project with this name already exists.' };
    }

    return {
      error: null,
      project: {
        name,
        category: input.process + ' · ' + input.versionControl,
        description: input.description.trim(),
        visibility: input.visibility,
        versionControl: input.versionControl,
        process: input.process,
        status: 'Planning',
        progress: 0,
        due: 'Not set',
        tone: 'blue',
        statusTone: 'planning',
        symbol: '✦'
      }
    };
  }
}
