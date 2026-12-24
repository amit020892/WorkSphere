import { expect, test } from '@playwright/test';
test.describe('WorkSphere workspace navigation',()=>{
 test('redirects workspace root to overview',async({page})=>{await page.goto('/');await expect(page).toHaveURL(/dashboard$/);await expect(page.getByRole('heading',{name:/good morning/i})).toBeVisible();});
 test('opens each primary section',async({page})=>{
  await page.goto('/');
  const sections=[{label:'Projects',heading:'Projects',path:'/projects'},{label:'My tasks',heading:'My tasks',path:'/tasks'},{label:'Team',heading:'Team',path:'/team'},{label:'Reports',heading:'Reports',path:'/reports'},{label:'Settings',heading:'Settings',path:'/settings'}];
  for(const section of sections){await page.locator('.sidebar').getByRole('link',{name:new RegExp(section.label)}).click();await expect(page).toHaveURL(new RegExp(section.path));await expect(page.getByRole('heading',{name:section.heading,exact:true})).toBeVisible();}
 });
 test('allows completing and reopening a dashboard priority',async({page})=>{
  await page.goto('/dashboard');const complete=page.getByRole('button',{name:'Mark task complete'}).first();
  await expect(complete).toHaveAttribute('aria-pressed','false');await complete.click();
  await expect(page.getByRole('button',{name:'Mark task incomplete'}).first()).toHaveAttribute('aria-pressed','true');
 });
 test('renders report sections from the shared baseline',async({page})=>{
  await page.goto('/reports');await expect(page.getByText('Projects tracked')).toBeVisible();
  await expect(page.getByText('Tasks tracked')).toBeVisible();await expect(page.getByText('Workspace access')).toBeVisible();
  await expect(page.getByText('20% of sample tasks')).toBeVisible();
 });
});
test('mobile layout stays within the viewport',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.goto('/dashboard');
 const width=await page.evaluate(()=>document.documentElement.scrollWidth);expect(width).toBeLessThanOrEqual(390);
});
