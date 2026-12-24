import { describe, expect, it } from 'vitest';
import { TeamDirectoryService } from './team-directory.service';

describe('TeamDirectoryService', () => {
  const service = new TeamDirectoryService();

  it('returns independent member records', () => {
    const first = service.getInitialMembers();
    first[0].status = 'Suspended';
    expect(service.getInitialMembers()[0].status).toBe('Active');
  });

  it('normalizes a new invitation and assigns the selected role', () => {
    const result = service.invite(service.getInitialMembers(), '  E2E.Member@Example.Test  ', 'Tester');
    expect(result.error).toBeNull();
    expect(result.member).toMatchObject({
      email: 'e2e.member@example.test',
      name: 'E2E Member',
      initials: 'EM',
      role: 'Tester',
      status: 'Invited',
      joined: 'Pending'
    });
  });

  it('rejects an existing email without regard to case', () => {
    const members = service.getInitialMembers();
    const result = service.invite(members, members[0].email.toUpperCase(), 'Developer');
    expect(result.member).toBeNull();
    expect(result.error).toBe('This email is already part of the workspace.');
  });

  it('toggles active access and restores suspended access', () => {
    const member = service.getInitialMembers()[0];
    expect(service.toggleStatus(member)).toContain('suspended');
    expect(member.status).toBe('Suspended');
    expect(service.toggleStatus(member)).toContain('active');
    expect(member.status).toBe('Active');
  });

  it('prepares an invitation reminder without changing invited status', () => {
    const member = service.getInitialMembers().find(item => item.status === 'Invited')!;
    expect(service.toggleStatus(member)).toContain('Email delivery is not connected');
    expect(member.status).toBe('Invited');
  });
});
