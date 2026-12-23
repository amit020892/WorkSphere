import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

type MemberStatus = 'Active' | 'Invited' | 'Suspended';

@Component({
  standalone: true,
  selector: 'ws-team-page',
  imports: [FormsModule],
  template: `
    <div class="heading">
      <div><p class="eyebrow">WORKSPACE</p><h1>Team</h1><p>Manage your people, invitations and workspace access.</p></div>
      <div class="heading-actions"><button class="secondary" type="button" (click)="showHierarchy=!showHierarchy">{{showHierarchy ? '← Back to team' : 'View team hierarchy'}}</button><button class="primary" type="button" (click)="showInvite = !showInvite">{{ showInvite ? 'Close' : '＋ Invite member' }}</button></div>
    </div>


    @if (showHierarchy) {
      <section class="org-hierarchy">
        <div class="org-intro"><div><h2>Team structure</h2><p>See how the workspace is organised, from management through delivery teams.</p></div><span class="org-count">{{members.length}} people</span></div>
        <div class="org-level level-manager"><span class="level-label">MANAGEMENT</span><article class="org-card"><span class="org-avatar tone-lilac">AM</span><div><strong>Alex Morgan</strong><small>Manager · Workspace leadership</small></div><span class="org-tag">Manager</span></article></div>
        <div class="org-connector"></div>
        <div class="org-level level-lead"><span class="level-label">TEAM LEAD</span><article class="org-card"><span class="org-avatar tone-blue">JD</span><div><strong>Jordan Davis</strong><small>Team Lead · Delivery coordination</small></div><span class="org-tag">Team Lead</span></article></div>
        <div class="org-connector split"></div>
        <div class="org-groups">
          <section class="org-group"><h3><span class="group-dot developers"></span>Developers <small>2 members</small></h3><article class="org-card"><span class="org-avatar tone-green">SM</span><div><strong>Sofia Martinez</strong><small>Frontend developer</small></div></article><article class="org-card"><span class="org-avatar tone-orange">RK</span><div><strong>Rahul Kapoor</strong><small>Backend developer</small></div></article></section>
          <section class="org-group"><h3><span class="group-dot testers"></span>Testers <small>2 members</small></h3><article class="org-card"><span class="org-avatar tone-lilac">OC</span><div><strong>Olivia Chen</strong><small>QA engineer</small></div></article><article class="org-card"><span class="org-avatar tone-blue">NW</span><div><strong>Noah Williams</strong><small>Automation tester</small></div></article></section>
        </div>
        <p class="org-footnote">Illustrative team structure for this demo. Roles and reporting lines can be managed from the team directory.</p>
      </section>
    } @else {
    @if (showInvite) {
      <section class="invite-panel">
        <div><h2>Invite a teammate</h2><p>They'll receive an invitation to join Acme Studio.</p></div>
        <form (submit)="invite($event)">
          <label>Email address<input type="email" name="email" [(ngModel)]="inviteEmail" placeholder="name@company.com" required></label>
          <label>Workspace role<select name="role" [(ngModel)]="inviteRole"><option>Developer</option><option>Project Manager</option><option>Admin</option></select></label>
          <button class="primary" type="submit">Send invitation</button>
        </form>
      </section>
    }

    @if (notice) { <div class="notice" role="status">{{ notice }}</div> }

    <div class="summary">
      <article><strong>{{ members.length }}</strong><span>Total members</span></article>
      <article><strong>{{ count('Active') }}</strong><span>Active</span></article>
      <article><strong>{{ count('Invited') }}</strong><span>Pending invitations</span></article>
    </div>

    <section class="directory">
      <div class="toolbar">
        <div class="search"><span>⌕</span><input aria-label="Search team members" [(ngModel)]="query" placeholder="Search by name or email"></div>
        <select aria-label="Filter by status" [(ngModel)]="statusFilter"><option value="All">All statuses</option><option>Active</option><option>Invited</option><option>Suspended</option></select>
        <select aria-label="Filter by role" [(ngModel)]="roleFilter"><option value="All">All roles</option><option>Admin</option><option>Project Manager</option><option>Developer</option><option>Viewer</option></select>
      </div>
      <div class="table-wrap"><table>
        <thead><tr><th>MEMBER</th><th>ROLE</th><th>STATUS</th><th>JOINED</th><th>ACTIONS</th></tr></thead>
        <tbody>
          @for (member of filteredMembers; track member.email) {
            <tr>
              <td><div class="person"><span class="avatar" [class]="'tone-' + member.tone">{{ member.initials }}</span><div><strong>{{ member.name }}</strong><small>{{ member.email }}</small></div></div></td>
              <td><span class="role">{{ member.role }}</span></td>
              <td><span class="status" [class]="'status-' + member.status.toLowerCase()">{{ member.status }}</span></td>
              <td>{{ member.joined }}</td>
              <td><button class="text-button" type="button" (click)="toggleStatus(member)">{{ member.status === 'Active' ? 'Suspend' : member.status === 'Suspended' ? 'Reactivate' : 'Resend invite' }}</button></td>
            </tr>
          } @empty {
            <tr><td colspan="5" class="empty">No team members match these filters.</td></tr>
          }
        </tbody>
      </table></div>
      <p class="footnote">Demo workspace data. Changes on this screen are local and are not saved to a server yet.</p>
    </section>
    }
  `,
  styles: [`
    :host{display:block;color:#26334b}.heading{display:flex;justify-content:space-between;align-items:flex-end;gap:18px;margin-bottom:24px}.heading-actions{display:flex;gap:9px;align-items:center}.secondary{border:1px solid #dedcf5;border-radius:8px;padding:11px 14px;background:#fff;color:#6558d9;font-size:12px;font-weight:700;cursor:pointer;white-space:nowrap}.eyebrow{font-size:11px;letter-spacing:1.2px;color:#929daf;font-weight:750;margin:0 0 8px}h1{font-size:30px;margin:0;letter-spacing:-.7px}.heading p:last-child{font-size:14px;color:#8994a7;margin:8px 0 0}.primary{border:0;border-radius:8px;padding:12px 16px;background:#6558d9;color:white;font-size:13px;font-weight:700;cursor:pointer;white-space:nowrap}.org-hierarchy{background:#fff;border:1px solid #e9eaf3;border-radius:14px;padding:22px;box-shadow:0 5px 20px #25264008}.org-intro{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:20px}.org-intro h2{font-size:18px;margin:0 0 5px}.org-intro p{font-size:13px;color:#8994a7;margin:0}.org-count{background:#f2f0ff;color:#6558d9;border-radius:20px;padding:7px 11px;font-size:11px;font-weight:750;white-space:nowrap}.org-level{display:flex;flex-direction:column;align-items:center;gap:8px}.level-label{font-size:10px;letter-spacing:1px;color:#929daf;font-weight:800}.org-card{display:flex;align-items:center;gap:11px;background:#fff;border:1px solid #e7eaf1;border-radius:10px;padding:12px 14px;min-width:245px;max-width:100%;box-shadow:0 3px 10px #25264008}.org-card>div{display:grid;gap:4px;min-width:0}.org-card strong{font-size:13px;color:#35415a}.org-card small{font-size:11px;color:#929daf}.org-avatar{width:36px;height:36px;flex:none;border-radius:50%;display:grid;place-items:center;font-size:11px;font-weight:800}.org-tag{margin-left:auto;background:#f1efff;color:#6558d9;padding:5px 7px;border-radius:6px;font-size:10px;font-weight:750}.org-connector{height:25px;width:1px;background:#d7d9e6;margin:auto}.org-connector.split{width:52%;height:22px;border-top:1px solid #d7d9e6;border-left:1px solid #d7d9e6;border-right:1px solid #d7d9e6;background:transparent}.org-groups{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px;max-width:760px;margin:0 auto}.org-group{background:#fafbfe;border:1px solid #edf0f5;border-radius:11px;padding:14px;display:grid;gap:10px}.org-group h3{display:flex;align-items:center;gap:8px;font-size:13px;margin:0 0 3px;color:#35415a}.org-group h3 small{margin-left:auto;font-size:10px;color:#929daf;font-weight:500}.group-dot{width:8px;height:8px;border-radius:50%}.group-dot.developers{background:#4ca77d}.group-dot.testers{background:#d79a48}.org-footnote{font-size:11px;color:#a0a9b7;margin:18px 0 0;text-align:center}.summary{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin-bottom:18px}.summary article{background:#fff;border:1px solid #e9edf3;border-radius:11px;padding:17px 19px;display:flex;flex-direction:column;gap:5px}.summary strong{font-size:25px}.summary span{font-size:13px;color:#8994a7}.directory,.invite-panel{background:#fff;border:1px solid #e9eaf3;border-radius:13px;padding:18px;box-shadow:0 5px 20px #25264008}.invite-panel{margin-bottom:17px;display:flex;align-items:center;justify-content:space-between;gap:20px}.invite-panel h2{font-size:17px;margin:0 0 5px}.invite-panel p{font-size:13px;color:#8994a7;margin:0}.invite-panel form{display:flex;align-items:flex-end;gap:10px;flex-wrap:wrap}.invite-panel label{display:grid;gap:6px;color:#68758b;font-size:12px;font-weight:650}.invite-panel input,.invite-panel select,.toolbar select{border:1px solid #e1e6ee;border-radius:8px;padding:10px 11px;background:white;color:#526078;font:inherit;font-size:13px}.notice{padding:11px 14px;border-radius:8px;background:#edf8f2;color:#378c66;font-size:13px;margin-bottom:14px}.toolbar{display:flex;gap:10px;margin-bottom:15px}.search{display:flex;align-items:center;gap:9px;border:1px solid #e5e9f0;border-radius:8px;padding:0 11px;flex:1;max-width:360px;color:#9aa4b3}.search input{border:0;outline:0;padding:10px 0;width:100%;font:inherit;font-size:13px;box-shadow:none!important}.search input:focus,.search input:focus-visible{border:0!important;outline:0!important;box-shadow:none!important}.table-wrap{overflow:auto}table{width:100%;border-collapse:collapse;min-width:680px}th{text-align:left;background:#fafbfc;color:#929daf;font-size:10px;letter-spacing:.8px;padding:13px 12px}td{border-top:1px solid #eff1f5;padding:14px 12px;font-size:13px;color:#68758b}.person{display:flex;align-items:center;gap:11px}.avatar{width:36px;height:36px;border-radius:50%;display:grid;place-items:center;font-size:11px;font-weight:750}.tone-lilac{background:#f0eaff;color:#805ac4}.tone-blue{background:#eaf2ff;color:#5489db}.tone-green{background:#e8f8f0;color:#3a9e70}.tone-orange{background:#fff3e8;color:#cf8743}.person div{display:grid;gap:4px}.person strong{font-size:13px;color:#35415a}.person small{font-size:12px;color:#929daf}.role{font-size:12px;color:#56647b}.status{display:inline-block;padding:5px 9px;border-radius:20px;font-size:11px;font-weight:700}.status-active{background:#eaf7f0;color:#429b72}.status-invited{background:#fff6e7;color:#bd8a39}.status-suspended{background:#fff0ed;color:#ce786b}.text-button{border:0;background:transparent;color:#6558d9;font-size:12px;font-weight:700;cursor:pointer}.empty{text-align:center;padding:30px;color:#929daf}.footnote{font-size:11px;color:#a0a9b7;margin:15px 0 0}@media(max-width:760px){.invite-panel{align-items:stretch;flex-direction:column}.invite-panel form{align-items:stretch;flex-direction:column}.invite-panel label,.invite-panel input,.invite-panel select{width:100%}}@media(max-width:560px){.org-hierarchy{padding:14px}.org-groups{grid-template-columns:1fr}.org-card{min-width:0}.org-intro{align-items:flex-start;flex-direction:column}.heading{align-items:flex-start;flex-direction:column}.summary{gap:8px}.summary article{padding:13px}.summary strong{font-size:21px}.toolbar{flex-wrap:wrap}.search{max-width:none;flex-basis:100%}.toolbar select{flex:1;min-width:0}}
  `]
})
export class TeamPageComponent {
  query = '';
  statusFilter = 'All';
  roleFilter = 'All';
  showInvite = false;
  showHierarchy = false;
  inviteEmail = '';
  inviteRole = 'Developer';
  notice = '';

  readonly members: Array<{name:string;email:string;initials:string;role:string;status:MemberStatus;joined:string;tone:string}> = [
    {name:'Amit Kumar',email:'amit@acmestudio.com',initials:'AK',role:'Admin',status:'Active',joined:'Dec 01, 2026',tone:'lilac'},
    {name:'Jordan Davis',email:'jordan@acmestudio.com',initials:'JD',role:'Project Manager',status:'Active',joined:'Dec 03, 2026',tone:'blue'},
    {name:'Sofia Martinez',email:'sofia@acmestudio.com',initials:'SM',role:'Developer',status:'Active',joined:'Dec 05, 2026',tone:'green'},
    {name:'Noah Williams',email:'noah@acmestudio.com',initials:'NW',role:'Developer',status:'Invited',joined:'Pending',tone:'orange'},
    {name:'Olivia Chen',email:'olivia@acmestudio.com',initials:'OC',role:'Viewer',status:'Suspended',joined:'Nov 18, 2026',tone:'lilac'}
  ];

  get filteredMembers() {
    const term = this.query.trim().toLowerCase();
    return this.members.filter(member =>
      (!term || member.name.toLowerCase().includes(term) || member.email.toLowerCase().includes(term)) &&
      (this.statusFilter === 'All' || member.status === this.statusFilter) &&
      (this.roleFilter === 'All' || member.role === this.roleFilter)
    );
  }

  count(status: MemberStatus) { return this.members.filter(member => member.status === status).length; }

  invite(event: Event) {
    event.preventDefault();
    const email = this.inviteEmail.trim().toLowerCase();
    if (this.members.some(member => member.email.toLowerCase() === email)) {
      this.notice = 'This email is already part of the workspace.';
      return;
    }
    const name = email.split('@')[0].replace(/[._-]+/g, ' ').replace(/\b\w/g, letter => letter.toUpperCase());
    const initials = name.split(' ').map(part => part[0]).slice(0, 2).join('');
    this.members.push({name,email,initials,role:this.inviteRole,status:'Invited',joined:'Pending',tone:'blue'});
    this.inviteEmail = '';
    this.showInvite = false;
    this.notice = `Invitation prepared for ${email}. This demo does not send email yet.`;
  }

  toggleStatus(member: typeof this.members[number]) {
    if (member.status === 'Invited') {
      this.notice = `Invitation reminder prepared for ${member.email}. Email delivery is not connected yet.`;
      return;
    }
    member.status = member.status === 'Active' ? 'Suspended' : 'Active';
    this.notice = `${member.name} is now ${member.status.toLowerCase()} in this demo workspace.`;
  }
}
