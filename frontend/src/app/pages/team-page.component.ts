import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

type MemberStatus = 'Active' | 'Invited' | 'Suspended';

@Component({
  standalone: true,
  selector: 'ws-team-page',
  imports: [FormsModule],
  template: `
    <div class="heading">
      <div><p class="eyebrow">WORKSPACE MANAGEMENT</p><h1>Team</h1><p>People, reporting structure, invitations and access in one place.</p></div>
      <button class="primary" type="button" (click)="showInvite = true">＋ Invite people</button>
    </div>

    <nav class="team-tabs" aria-label="Team sections">
      <button type="button" [class.active]="activeTab==='members'" (click)="setTab('members')"><span>Members</span><small>{{count('Active')}}</small></button>
      <button type="button" [class.active]="activeTab==='organization'" (click)="setTab('organization')">Organization</button>
      <button type="button" [class.active]="activeTab==='invitations'" (click)="setTab('invitations')"><span>Invitations</span><small>{{count('Invited')}}</small></button>
      <button type="button" [class.active]="activeTab==='roles'" (click)="setTab('roles')">Roles &amp; permissions</button>
    </nav>

    @if (showInvite) {
      <div class="modal-backdrop" (click)="showInvite=false"><section class="dialog" role="dialog" aria-modal="true" aria-labelledby="invite-dialog-title" (click)="$event.stopPropagation()">
        <div class="dialog-head"><div><h2 id="invite-dialog-title">Invite a member</h2><p>Add someone to this workspace and choose their access level.</p></div><button class="dialog-close" type="button" aria-label="Close dialog" (click)="showInvite=false">×</button></div>
        <form class="dialog-form" (submit)="invite($event)">
          <label>Email address<input type="email" name="email" [(ngModel)]="inviteEmail" placeholder="name@company.com" required></label>
          <label>Workspace role<select name="role" [(ngModel)]="inviteRole"><option>Developer</option><option>Tester</option><option>Team Lead</option><option>Project Manager</option><option>Viewer</option><option>Admin</option></select></label>
          <div class="dialog-actions"><button class="secondary" type="button" (click)="showInvite=false">Cancel</button><button class="primary" type="submit">Send invitation</button></div>
        </form>
      </section></div>
    }
    @if (notice) { <div class="notice" role="status">{{ notice }}</div> }

    @if (activeTab === 'members') {
      <div class="summary">
        <article><strong>{{ members.length }}</strong><span>Total people</span></article>
        <article><strong>{{ count('Active') }}</strong><span>Active members</span></article>
        <article><strong>{{ count('Invited') }}</strong><span>Awaiting response</span></article>
        <article><strong>{{ count('Suspended') }}</strong><span>Suspended access</span></article>
      </div>
      <section class="directory">
        <div class="section-head"><div><h2>Workspace members</h2><p>Manage people who already belong to this workspace.</p></div><span class="count-pill">{{filteredMembers.length}} shown</span></div>
        <div class="toolbar">
          <div class="search"><span>⌕</span><input aria-label="Search team members" [(ngModel)]="query" placeholder="Search by name or email"></div>
          <select aria-label="Filter by status" [(ngModel)]="statusFilter"><option value="All">All statuses</option><option>Active</option><option>Invited</option><option>Suspended</option></select>
          <select aria-label="Filter by role" [(ngModel)]="roleFilter"><option value="All">All roles</option><option>Admin</option><option>Project Manager</option><option>Team Lead</option><option>Developer</option><option>Tester</option><option>Viewer</option></select>
        </div>
        <div class="table-wrap"><table>
          <thead><tr><th>PERSON</th><th>ROLE</th><th>ACCESS</th><th>JOINED</th><th>ACTIONS</th></tr></thead>
          <tbody>
            @for (member of filteredMembers; track member.email) {
              <tr>
                <td><div class="person"><span class="avatar" [class]="'tone-' + member.tone">{{ member.initials }}</span><div><strong>{{ member.name }}</strong><small>{{ member.email }}</small></div></div></td>
                <td><span class="role">{{ member.role }}</span></td>
                <td><span class="status" [class]="'status-' + member.status.toLowerCase()">{{ member.status }}</span></td>
                <td>{{ member.joined }}</td>
                <td><button class="text-button" type="button" (click)="toggleStatus(member)">{{ member.status === 'Active' ? 'Suspend access' : member.status === 'Suspended' ? 'Restore access' : 'Resend invite' }}</button></td>
              </tr>
            } @empty { <tr><td colspan="5" class="empty">No members match these filters.</td></tr> }
          </tbody>
        </table></div>
        <p class="footnote">Member changes are currently held in this demo session and are not saved to a server.</p>
      </section>
    } @else if (activeTab === 'organization') {
      <section class="org-hierarchy">
        <div class="section-head"><div><h2>Organization structure</h2><p>Understand team ownership and how delivery roles are grouped.</p></div><span class="count-pill">{{count('Active')}} active people</span></div>
        <div class="org-tree">
          <div class="org-level"><span class="level-label">WORKSPACE ADMINISTRATION</span>
            @for (member of managers; track member.email) { <article class="org-card"><span class="org-avatar tone-lilac">{{member.initials}}</span><div><strong>{{member.name}}</strong><small>{{member.email}}</small></div><span class="org-tag">Admin</span></article> }
          </div>
          <div class="org-connector"></div>
          <div class="org-level"><span class="level-label">DELIVERY LEADERSHIP</span>
            @for (member of leads; track member.email) { <article class="org-card"><span class="org-avatar tone-blue">{{member.initials}}</span><div><strong>{{member.name}}</strong><small>{{member.email}}</small></div><span class="org-tag">Team lead</span></article> }
          </div>
          <div class="org-connector split"></div>
          <div class="org-groups">
            <section class="org-group"><h3><span class="group-dot developers"></span>Developers <small>{{developers.length}} people</small></h3>
              @for (member of developers; track member.email) { <article class="org-card"><span class="org-avatar tone-green">{{member.initials}}</span><div><strong>{{member.name}}</strong><small>{{member.email}}</small></div></article> }
              @if (!developers.length) { <p class="empty-role">No developers assigned yet.</p> }
            </section>
            <section class="org-group"><h3><span class="group-dot testers"></span>Testers <small>{{testers.length}} people</small></h3>
              @for (member of testers; track member.email) { <article class="org-card"><span class="org-avatar tone-orange">{{member.initials}}</span><div><strong>{{member.name}}</strong><small>{{member.email}}</small></div></article> }
              @if (!testers.length) { <p class="empty-role">No testers assigned yet.</p> }
            </section>
          </div>
          @if (otherMembers.length) { <section class="other-roles"><h3>Other workspace members</h3><div class="other-list">@for (member of otherMembers; track member.email) {<span>{{member.name}} <small>{{member.role}}</small></span>}</div></section> }
        </div>
        <p class="footnote">This demo groups members by workspace role. Editable reporting lines and team assignments can be connected to workspace data later.</p>
      </section>
    } @else if (activeTab === 'invitations') {
      <section class="directory">
        <div class="section-head"><div><h2>Pending invitations</h2><p>Track who has been invited and resend an invitation when needed.</p></div><button class="secondary" type="button" (click)="showInvite=true">＋ Invite another</button></div>
        <div class="table-wrap"><table><thead><tr><th>EMAIL / PERSON</th><th>ASSIGNED ROLE</th><th>STATUS</th><th>INVITED</th><th>ACTIONS</th></tr></thead><tbody>
          @for (member of invitedMembers; track member.email) { <tr><td><div class="person"><span class="avatar tone-blue">{{member.initials}}</span><div><strong>{{member.name}}</strong><small>{{member.email}}</small></div></div></td><td>{{member.role}}</td><td><span class="status status-invited">Awaiting response</span></td><td>{{member.joined}}</td><td><button class="text-button" type="button" (click)="toggleStatus(member)">Resend invitation</button></td></tr> }
          @empty { <tr><td colspan="5" class="empty">There are no pending invitations. Invite someone to get started.</td></tr> }
        </tbody></table></div>
        <p class="footnote">Invitations are simulated locally. Email delivery and acceptance links are not connected yet.</p>
      </section>
    } @else {
      <section class="directory roles-page">
        <div class="section-head"><div><h2>Roles &amp; permissions</h2><p>Use clear role boundaries to control workspace access.</p></div></div>
        <div class="role-grid">
          <article><span class="role-mark admin">A</span><div><h3>Admin</h3><p>Full workspace control, member management, settings and project access.</p><small>{{roleCount('Admin')}} assigned</small></div></article>
          <article><span class="role-mark lead">L</span><div><h3>Project Manager / Team Lead</h3><p>Manage projects, assign work, coordinate delivery and view team progress.</p><small>{{roleCount('Project Manager') + roleCount('Team Lead')}} assigned</small></div></article>
          <article><span class="role-mark dev">D</span><div><h3>Developer</h3><p>Access assigned projects, update work items and collaborate with the team.</p><small>{{roleCount('Developer')}} assigned</small></div></article>
          <article><span class="role-mark tester">T</span><div><h3>Tester</h3><p>Review assigned work, manage test tasks and report quality findings.</p><small>{{roleCount('Tester')}} assigned</small></div></article>
          <article><span class="role-mark viewer">V</span><div><h3>Viewer</h3><p>Read-only access to permitted projects, dashboards and reports.</p><small>{{roleCount('Viewer')}} assigned</small></div></article>
        </div>
        <p class="footnote">Role descriptions are the demo access model. Fine-grained permissions and role editing will be wired to workspace authorization.</p>
      </section>
    }
  `,
  styles: [`
    :host{display:block;color:#26334b}.heading{display:flex;justify-content:space-between;align-items:flex-end;gap:18px;margin-bottom:24px}.heading-actions{display:flex;gap:9px;align-items:center}.secondary{border:1px solid #dedcf5;border-radius:8px;padding:11px 14px;background:#fff;color:#6558d9;font-size:12px;font-weight:700;cursor:pointer;white-space:nowrap}.eyebrow{font-size:11px;letter-spacing:1.2px;color:#929daf;font-weight:750;margin:0 0 8px}h1{font-size:30px;margin:0;letter-spacing:-.7px}.heading p:last-child{font-size:14px;color:#8994a7;margin:8px 0 0}.primary{border:0;border-radius:8px;padding:12px 16px;background:#6558d9;color:white;font-size:13px;font-weight:700;cursor:pointer;white-space:nowrap}.modal-backdrop{position:fixed;inset:0;z-index:1000;background:#17203380;display:grid;place-items:center;padding:20px}.dialog{width:min(100%,460px);background:#fff;border-radius:15px;padding:22px;box-shadow:0 22px 70px #11182740}.dialog-head{display:flex;justify-content:space-between;gap:15px;align-items:flex-start;margin-bottom:20px}.dialog-head h2{font-size:19px;margin:0 0 5px;color:#26334b}.dialog-head p{font-size:12px;color:#929daf;margin:0}.dialog-close{border:0;background:#f2f3f7;border-radius:8px;width:30px;height:30px;font-size:20px;color:#69758a;cursor:pointer}.dialog-form{display:grid;gap:14px}.dialog-form label{display:grid;gap:6px;color:#68758b;font-size:12px;font-weight:650}.dialog-form input,.dialog-form select{width:100%;box-sizing:border-box;border:1px solid #e1e6ee;border-radius:8px;padding:11px;font:inherit;color:#526078;background:#fff}.dialog-actions{display:flex;justify-content:flex-end;gap:9px;margin-top:5px}.dialog-actions .secondary{border:1px solid #dedcf5;background:#fff;color:#6558d9;border-radius:8px;padding:10px 14px;font-weight:700;cursor:pointer}.org-hierarchy{background:#fff;border:1px solid #e9eaf3;border-radius:14px;padding:22px;box-shadow:0 5px 20px #25264008}.org-intro{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:20px}.org-intro h2{font-size:18px;margin:0 0 5px}.org-intro p{font-size:13px;color:#8994a7;margin:0}.org-count{background:#f2f0ff;color:#6558d9;border-radius:20px;padding:7px 11px;font-size:11px;font-weight:750;white-space:nowrap}.org-level{display:flex;flex-direction:column;align-items:center;gap:8px}.level-label{font-size:10px;letter-spacing:1px;color:#929daf;font-weight:800}.org-card{display:flex;align-items:center;gap:11px;background:#fff;border:1px solid #e7eaf1;border-radius:10px;padding:12px 14px;min-width:245px;max-width:100%;box-shadow:0 3px 10px #25264008}.org-card>div{display:grid;gap:4px;min-width:0}.org-card strong{font-size:13px;color:#35415a}.org-card small{font-size:11px;color:#929daf}.org-avatar{width:36px;height:36px;flex:none;border-radius:50%;display:grid;place-items:center;font-size:11px;font-weight:800}.org-tag{margin-left:auto;background:#f1efff;color:#6558d9;padding:5px 7px;border-radius:6px;font-size:10px;font-weight:750}.org-connector{height:25px;width:1px;background:#d7d9e6;margin:auto}.org-connector.split{width:52%;height:22px;border-top:1px solid #d7d9e6;border-left:1px solid #d7d9e6;border-right:1px solid #d7d9e6;background:transparent}.org-groups{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px;max-width:760px;margin:0 auto}.org-group{background:#fafbfe;border:1px solid #edf0f5;border-radius:11px;padding:14px;display:grid;gap:10px}.org-group h3{display:flex;align-items:center;gap:8px;font-size:13px;margin:0 0 3px;color:#35415a}.org-group h3 small{margin-left:auto;font-size:10px;color:#929daf;font-weight:500}.group-dot{width:8px;height:8px;border-radius:50%}.group-dot.developers{background:#4ca77d}.group-dot.testers{background:#d79a48}.org-footnote{font-size:11px;color:#a0a9b7;margin:18px 0 0;text-align:center}.summary{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin-bottom:18px}.summary article{background:#fff;border:1px solid #e9edf3;border-radius:11px;padding:17px 19px;display:flex;flex-direction:column;gap:5px}.summary strong{font-size:25px}.summary span{font-size:13px;color:#8994a7}.directory,.invite-panel{background:#fff;border:1px solid #e9eaf3;border-radius:13px;padding:18px;box-shadow:0 5px 20px #25264008}.invite-panel{margin-bottom:17px;display:flex;align-items:center;justify-content:space-between;gap:20px}.invite-panel h2{font-size:17px;margin:0 0 5px}.invite-panel p{font-size:13px;color:#8994a7;margin:0}.invite-panel form{display:flex;align-items:flex-end;gap:10px;flex-wrap:wrap}.invite-panel label{display:grid;gap:6px;color:#68758b;font-size:12px;font-weight:650}.invite-panel input,.invite-panel select,.toolbar select{border:1px solid #e1e6ee;border-radius:8px;padding:10px 11px;background:white;color:#526078;font:inherit;font-size:13px}.notice{padding:11px 14px;border-radius:8px;background:#edf8f2;color:#378c66;font-size:13px;margin-bottom:14px}.toolbar{display:flex;gap:10px;margin-bottom:15px}.search{display:flex;align-items:center;gap:9px;border:1px solid #e5e9f0;border-radius:8px;padding:0 11px;flex:1;max-width:360px;color:#9aa4b3}.search input{border:0;outline:0;padding:10px 0;width:100%;font:inherit;font-size:13px;box-shadow:none!important}.search input:focus,.search input:focus-visible{border:0!important;outline:0!important;box-shadow:none!important}.table-wrap{overflow:auto}table{width:100%;border-collapse:collapse;min-width:680px}th{text-align:left;background:#fafbfc;color:#929daf;font-size:10px;letter-spacing:.8px;padding:13px 12px}td{border-top:1px solid #eff1f5;padding:14px 12px;font-size:13px;color:#68758b}.person{display:flex;align-items:center;gap:11px}.avatar{width:36px;height:36px;border-radius:50%;display:grid;place-items:center;font-size:11px;font-weight:750}.tone-lilac{background:#f0eaff;color:#805ac4}.tone-blue{background:#eaf2ff;color:#5489db}.tone-green{background:#e8f8f0;color:#3a9e70}.tone-orange{background:#fff3e8;color:#cf8743}.person div{display:grid;gap:4px}.person strong{font-size:13px;color:#35415a}.person small{font-size:12px;color:#929daf}.role{font-size:12px;color:#56647b}.status{display:inline-block;padding:5px 9px;border-radius:20px;font-size:11px;font-weight:700}.status-active{background:#eaf7f0;color:#429b72}.status-invited{background:#fff6e7;color:#bd8a39}.status-suspended{background:#fff0ed;color:#ce786b}.text-button{border:0;background:transparent;color:#6558d9;font-size:12px;font-weight:700;cursor:pointer}.empty{text-align:center;padding:30px;color:#929daf}.footnote{font-size:11px;color:#a0a9b7;margin:15px 0 0}@media(max-width:760px){.invite-panel{align-items:stretch;flex-direction:column}.invite-panel form{align-items:stretch;flex-direction:column}.invite-panel label,.invite-panel input,.invite-panel select{width:100%}}@media(max-width:760px){.role-grid{grid-template-columns:1fr}.summary{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:560px){.org-hierarchy{padding:14px}.org-groups{grid-template-columns:1fr}.org-card{min-width:0}.heading{align-items:flex-start;flex-direction:column}.summary{gap:8px}.summary article{padding:13px}.summary strong{font-size:21px}.toolbar{flex-wrap:wrap}.search{max-width:none;flex-basis:100%}.toolbar select{flex:1;min-width:0}.team-tabs button{padding:11px 10px;font-size:12px}.section-head{align-items:flex-start;flex-direction:column}.org-connector.split{width:65%}}

    .team-tabs{display:flex;gap:5px;align-items:center;border-bottom:1px solid #e8ebf2;margin:-4px 0 18px;overflow-x:auto}.team-tabs button{display:flex;align-items:center;gap:8px;white-space:nowrap;border:0;border-bottom:2px solid transparent;background:transparent;padding:12px 15px;color:#7d899d;font-size:13px;font-weight:650;cursor:pointer}.team-tabs button.active{color:#6558d9;border-bottom-color:#6558d9}.team-tabs button small{background:#f0efff;color:#6558d9;border-radius:12px;padding:2px 7px;font-size:10px}.section-head{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:16px}.section-head h2{font-size:17px;margin:0 0 5px;color:#35415a}.section-head p{font-size:12px;color:#8994a7;margin:0}.count-pill{background:#f3f5f9;color:#6f7c91;border-radius:20px;padding:6px 10px;font-size:11px;font-weight:700;white-space:nowrap}.summary{grid-template-columns:repeat(4,minmax(0,1fr))}.org-tree{padding:12px 0 0}.org-level{display:flex;flex-direction:column;align-items:center;gap:9px}.level-label{font-size:10px;letter-spacing:1px;color:#929daf;font-weight:800}.org-card{display:flex;align-items:center;gap:11px;background:#fff;border:1px solid #e7eaf1;border-radius:10px;padding:12px 14px;min-width:260px;max-width:100%;box-shadow:0 3px 10px #25264008}.org-card>div{display:grid;gap:4px;min-width:0}.org-card strong{font-size:13px;color:#35415a}.org-card small{font-size:11px;color:#929daf;overflow-wrap:anywhere}.org-avatar{width:36px;height:36px;flex:none;border-radius:50%;display:grid;place-items:center;font-size:11px;font-weight:800}.org-tag{margin-left:auto;background:#f1efff;color:#6558d9;padding:5px 7px;border-radius:6px;font-size:10px;font-weight:750}.org-connector{height:24px;width:1px;background:#d7d9e6;margin:auto}.org-connector.split{width:min(58%,680px);height:22px;border-top:1px solid #d7d9e6;border-left:1px solid #d7d9e6;border-right:1px solid #d7d9e6;background:transparent}.org-groups{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px;max-width:800px;margin:0 auto}.org-group{background:#fafbfe;border:1px solid #edf0f5;border-radius:11px;padding:14px;display:grid;gap:10px}.org-group h3,.other-roles h3{display:flex;align-items:center;gap:8px;font-size:13px;margin:0 0 3px;color:#35415a}.org-group h3 small{margin-left:auto;font-size:10px;color:#929daf;font-weight:500}.group-dot{width:8px;height:8px;border-radius:50%}.group-dot.developers{background:#4ca77d}.group-dot.testers{background:#d79a48}.empty-role{font-size:12px;color:#a0a9b7;margin:3px}.other-roles{max-width:800px;margin:18px auto 0;padding:14px;border:1px solid #edf0f5;border-radius:10px}.other-list{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}.other-list span{background:#f5f6fa;border-radius:7px;padding:8px 10px;font-size:12px;color:#56647b}.other-list small{color:#929daf;margin-left:5px}.role-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.role-grid article{display:flex;gap:13px;padding:16px;border:1px solid #edf0f5;border-radius:10px;background:#fff}.role-mark{width:34px;height:34px;flex:none;border-radius:9px;display:grid;place-items:center;font-weight:800;font-size:13px}.role-mark.admin{background:#f0eaff;color:#805ac4}.role-mark.lead{background:#eaf2ff;color:#5489db}.role-mark.dev{background:#e8f8f0;color:#3a9e70}.role-mark.tester{background:#fff3e8;color:#cf8743}.role-mark.viewer{background:#f0f2f6;color:#738096}.role-grid h3{font-size:13px;margin:1px 0 5px;color:#35415a}.role-grid p{font-size:11px;line-height:1.55;color:#8994a7;margin:0 0 8px}.role-grid small{font-size:10px;color:#6558d9;font-weight:700}
  `]
})
export class TeamPageComponent {
  query = '';
  statusFilter = 'All';
  roleFilter = 'All';
  showInvite = false;
  activeTab: 'members' | 'organization' | 'invitations' | 'roles' = 'members';
  inviteEmail = '';
  inviteRole = 'Developer';
  notice = '';

  readonly members: Array<{name:string;email:string;initials:string;role:string;status:MemberStatus;joined:string;tone:string}> = [
    {name:'Amit Kumar',email:'amit@acmestudio.com',initials:'AK',role:'Admin',status:'Active',joined:'Dec 01, 2026',tone:'lilac'},
    {name:'Jordan Davis',email:'jordan@acmestudio.com',initials:'JD',role:'Project Manager',status:'Active',joined:'Dec 03, 2026',tone:'blue'},
    {name:'Sofia Martinez',email:'sofia@acmestudio.com',initials:'SM',role:'Developer',status:'Active',joined:'Dec 05, 2026',tone:'green'},
    {name:'Noah Williams',email:'noah@acmestudio.com',initials:'NW',role:'Tester',status:'Invited',joined:'Pending',tone:'orange'},
    {name:'Olivia Chen',email:'olivia@acmestudio.com',initials:'OC',role:'Viewer',status:'Suspended',joined:'Nov 18, 2026',tone:'lilac'}
  ];

  setTab(tab: 'members' | 'organization' | 'invitations' | 'roles') { this.activeTab = tab; this.showInvite = false; this.notice = ''; }
  get invitedMembers() { return this.members.filter(member => member.status === 'Invited'); }
  get managers() { return this.members.filter(member => member.status === 'Active' && member.role === 'Admin'); }
  get leads() { return this.members.filter(member => member.status === 'Active' && (member.role === 'Team Lead' || member.role === 'Project Manager')); }
  get developers() { return this.members.filter(member => member.status === 'Active' && member.role === 'Developer'); }
  get testers() { return this.members.filter(member => member.status === 'Active' && member.role === 'Tester'); }
  get otherMembers() { return this.members.filter(member => member.status === 'Active' && !['Admin','Team Lead','Project Manager','Developer','Tester'].includes(member.role)); }
  roleCount(role: string) { return this.members.filter(member => member.role === role && member.status !== 'Suspended').length; }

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
