import { Injectable } from '@angular/core';
import type { DemoMember, DemoMemberStatus } from '../../../shared/models/workspace.models';
import { DEMO_MEMBERS } from '../../../core/demo/demo-workspace.data';

export interface InviteMemberResult {
  member: DemoMember | null;
  error: string | null;
}

@Injectable({ providedIn: 'root' })
export class TeamDirectoryService {
  getInitialMembers(): DemoMember[] {
    return DEMO_MEMBERS.map(member => ({ ...member }));
  }

  invite(members: readonly DemoMember[], rawEmail: string, role: string): InviteMemberResult {
    const email = rawEmail.trim().toLowerCase();
    if (!email) return { member: null, error: 'An email address is required.' };
    if (members.some(member => member.email.toLowerCase() === email)) {
      return { member: null, error: 'This email is already part of the workspace.' };
    }

    const name = email.split('@')[0].replace(/[._-]+/g, ' ').replace(/\b\w/g, letter => letter.toUpperCase());
    const initials = name.split(' ').map(part => part[0]).slice(0, 2).join('');
    return {
      error: null,
      member: { name, email, initials, role, status: 'Invited', joined: 'Pending', tone: 'blue' }
    };
  }

  toggleStatus(member: DemoMember): string {
    if (member.status === 'Invited') {
      return `Invitation reminder prepared for ${member.email}. Email delivery is not connected yet.`;
    }
    const status: DemoMemberStatus = member.status === 'Active' ? 'Suspended' : 'Active';
    member.status = status;
    return `${member.name} is now ${status.toLowerCase()} in this demo workspace.`;
  }
}
