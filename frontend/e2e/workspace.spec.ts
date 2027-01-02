import { expect, test } from '@playwright/test';

test.describe('WorkSphere workspace navigation', () => {
  test('redirects workspace root to overview', async ({ page }) => {
    await page.goto('/#/');
    await expect(page).toHaveURL(/dashboard$/);
    await expect(page.getByRole('heading', { name: /good morning/i })).toBeVisible();
  });

  test('opens each primary section', async ({ page }) => {
    await page.goto('/#/');
    const sections = [
      { label: 'Projects', heading: 'Projects', path: '/projects' },
      { label: 'My tasks', heading: 'Task overview', path: '/tasks' },
      { label: 'Team', heading: 'Team', path: '/team' },
      { label: 'Reports', heading: 'Reports', path: '/reports' },
      { label: 'Settings', heading: 'Settings', path: '/settings' }
    ];
    for (const section of sections) {
      await page.locator('.sidebar').getByRole('link', { name: new RegExp(section.label) }).click();
      await expect(page).toHaveURL(new RegExp(section.path));
      await expect(page.getByRole('heading', { name: section.heading, exact: true })).toBeVisible();
    }
  });

  test('allows completing and reopening a dashboard priority', async ({ page }) => {
    await page.goto('/#/dashboard');
    const complete = page.getByRole('button', { name: 'Mark task complete' }).first();
    await expect(complete).toHaveAttribute('aria-pressed', 'false');
    await complete.click();
    await expect(page.getByRole('button', { name: 'Mark task incomplete' }).first()).toHaveAttribute('aria-pressed', 'true');
  });

  test('renders report sections from the shared baseline', async ({ page }) => {
    await page.goto('/#/reports');
    await expect(page.getByText('Projects tracked')).toBeVisible();
    await expect(page.getByText('Tasks tracked')).toBeVisible();
    await expect(page.getByText('Workspace access')).toBeVisible();
    await expect(page.getByText('20% of sample tasks')).toBeVisible();
  });

  test('creates a project with the selected DevOps setup', async ({ page }) => {
    await page.goto('/#/projects');
    await page.getByRole('button', { name: /new project/i }).click();
    await page.getByLabel(/project name/i).fill('E2E Customer Portal');
    await page.getByLabel('Description Optional').fill('Created by the browser regression suite.');
    await page.getByLabel(/visibility/i).selectOption('Public');
    await page.getByLabel(/version control/i).selectOption('TFVC');
    await page.getByLabel(/work item process/i).selectOption('Scrum');
    await page.getByRole('button', { name: 'Create project', exact: true }).click();

    // Creating a project should navigate straight to its detail view.
    await expect(page.getByRole('heading', { name: 'E2E Customer Portal', exact: true })).toBeVisible();
    await expect(page.getByText('Scrum · TFVC')).toBeVisible();
    await expect(page.getByRole('button', { name: 'All projects' })).toBeVisible();
  });

  test('adds a project-scoped hierarchy item', async ({ page }) => {
    await page.goto('/#/projects');
    await page.getByRole('button', { name: 'Website redesign' }).click();
    await page.getByRole('button', { name: /add work item/i }).click();
    await page.getByLabel('Title').fill('E2E onboarding epic');
    await page.getByLabel('Type').selectOption('Epic');
    await page.getByRole('button', { name: 'Create item' }).click();

    await expect(page.getByText('E2E onboarding epic')).toBeVisible();
    await expect(page.getByRole('status')).toContainText('Work item added');
  });

  test('invites a workspace member and lists the pending invitation', async ({ page }) => {
    await page.goto('/#/team');
    await page.getByRole('button', { name: /invite people/i }).click();
    await page.getByLabel('Email address').fill('e2e.member@worksphere.test');
    await page.getByLabel('Workspace role').selectOption('Tester');
    await page.getByRole('button', { name: 'Send invitation' }).click();

    await expect(page.getByRole('status')).toContainText(/invitation/i);
    const teamSections = page.getByRole('navigation', { name: 'Team sections' });
    await teamSections.getByRole('button', { name: /invitations/i }).click();
    await expect(page.getByText('e2e.member@worksphere.test', { exact: true })).toBeVisible();
    const invitedRow = page.getByRole('row', { name: /e2e\.member@worksphere\.test/ });
    await expect(invitedRow).toContainText('Tester');
  });

  test('creates a task from the task workspace', async ({ page }) => {
    await page.goto('/#/tasks');
    await page.getByRole('button', { name: '＋ Create task', exact: true }).click();
    await page.locator('input[name="title"]').fill('E2E regression task');
    await page.locator('input[name="project"]').fill('Customer Portal');
    await page.locator('input[name="due"]').fill('2027-01-15');
    await page.getByRole('button', { name: 'Add task', exact: true }).click();

    await expect(page.getByRole('status')).toContainText('Task added');
    await expect(page.getByText('E2E regression task')).toBeVisible();
  });

  test('previews and imports a valid parent-linked CSV file', async ({ page }) => {
    await page.goto('/#/projects');
    await page.getByRole('button', { name: 'Website redesign' }).click();
    await page.getByRole('button', { name: 'Import & templates' }).click();
    const csv = [
      'ExternalKey,ParentExternalKey,Type,Title,Status,Priority',
      'E-2,,Epic,CSV onboarding epic,To do,High',
      'F-2,E-2,Feature,CSV registration feature,To do,Medium'
    ].join(String.fromCharCode(10));
    const csvInput = page.locator('#csv-upload');
    await csvInput.setInputFiles({
      name: 'work-items.csv',
      mimeType: 'text/csv',
      buffer: Buffer.from(csv)
    });
    await expect(csvInput).toHaveValue(/work-items\.csv/);

    await expect(page.getByRole('heading', { name: 'Import preview' })).toBeVisible();
    await expect(page.getByText('2 candidate rows found · 0 validation issues. Nothing is added until you confirm.')).toBeVisible();
    await page.getByRole('button', { name: 'Add 2 items to demo' }).click();
    await expect(page.getByRole('status')).toContainText('2 work items added');
    await expect(page.getByText('CSV onboarding epic')).toBeVisible();
    await expect(page.getByText('CSV registration feature')).toBeVisible();
  });

  test('mobile layout stays within the viewport', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/#/dashboard');
    const width = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(width).toBeLessThanOrEqual(390);
  });
});
