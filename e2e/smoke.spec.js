import { expect, test } from '@playwright/test'

test('home shows the profile, experience timeline and featured projects', async ({ page }) => {
  await page.goto('/')

  await expect(page.getByRole('heading', { level: 1 })).toContainText('Jibon')
  await expect(page.getByRole('heading', { name: 'Experience' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Backend Developer' })).toBeVisible()
  await expect(page.getByText('Acme Studio')).toBeVisible()
  await expect(page.getByRole('link', { name: 'Portfolio Platform', exact: true })).toBeVisible()
})

test('a project card opens its detail page with description and gallery', async ({ page }) => {
  await page.goto('/projects')
  await page.getByRole('link', { name: 'Portfolio Platform', exact: true }).click()

  await expect(page).toHaveURL(/\/projects\/portfolio-platform$/)
  await expect(page.getByRole('heading', { level: 1, name: 'Portfolio Platform' })).toBeVisible()
  await expect(page.getByRole('region', { name: 'Project description' })).toContainText(
    'Built with React, ASP.NET Core and SQL Server.',
  )
  await expect(page.getByRole('heading', { name: 'Screenshots' })).toBeVisible()
  await expect(page.getByRole('img', { name: 'Portfolio Platform screenshot 1' })).toBeVisible()
  await expect(page.getByRole('img', { name: 'Portfolio Platform screenshot 2' })).toBeVisible()
})

test('an unknown slug shows the not-found state', async ({ page }) => {
  await page.goto('/projects/does-not-exist')

  await expect(page.getByRole('heading', { name: 'Project not found' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'All projects' })).toHaveAttribute('href', '/projects')
})

test('the contact form validates and submits to the API', async ({ page }) => {
  await page.goto('/contact')

  await page.getByRole('button', { name: 'Send message' }).click()
  await expect(page.getByText('Enter your name.')).toBeVisible()
  await expect(page.getByText('Enter your email address.')).toBeVisible()

  await page.getByLabel('Name').fill('Ada')
  await page.getByLabel('Email').fill('ada@example.com')
  await page.getByLabel('Message').fill('I would like to talk about a project.')
  await page.getByRole('button', { name: 'Send message' }).click()

  await expect(page.getByRole('heading', { name: 'Message sent' })).toBeVisible()
})

test('each route updates the canonical and social URLs', async ({ page }) => {
  await page.goto('/projects')
  await expect(page.getByRole('heading', { level: 1, name: 'Projects' })).toBeVisible()

  const canonical = await page.locator('link[rel="canonical"]').getAttribute('href')
  expect(canonical).toMatch(/\/projects$/)

  const ogImage = await page.locator('meta[property="og:image"]').getAttribute('content')
  expect(ogImage).toMatch(/\/og-image\.png$/)

  const ogUrl = await page.locator('meta[property="og:url"]').getAttribute('content')
  expect(ogUrl).toBe(canonical)
})

test('admin can sign in and edit a project', async ({ page }) => {
  await page.goto('/login')

  await page.getByLabel('Username').fill('admin')
  await page.getByLabel('Password', { exact: true }).fill('secret')
  await page.getByRole('button', { name: 'Sign in' }).click()

  await expect(page.getByRole('heading', { name: 'Admin dashboard' })).toBeVisible()
  await page.getByRole('tab', { name: 'Projects' }).click()

  const row = page.locator('li', { hasText: 'Portfolio Platform' })
  await row.getByRole('button', { name: 'Edit' }).click()

  const form = page.getByRole('form', { name: 'Edit project' })
  await expect(form).toBeVisible()
  await expect(form.getByLabel('Title')).toHaveValue('Portfolio Platform')

  const featured = form.getByRole('checkbox', { name: 'Show in featured projects' })
  await expect(featured).toBeChecked()
  await featured.uncheck()

  await form.getByRole('button', { name: 'Save changes' }).click()
  await expect(page.getByText(/was updated\./)).toBeVisible()

  await page.getByRole('tab', { name: 'Experience' }).click()
  await expect(page.getByText('Backend Developer', { exact: true })).toBeVisible()
})
