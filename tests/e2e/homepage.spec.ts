import { test, expect } from '@playwright/test';

test.describe('Homepage', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should load homepage with hero section', async ({ page }) => {
    await expect(page.locator('h1')).toContainText('listen to what i am listening to');
    await expect(page.locator('text=THE ROCK ARCHIVE')).toBeVisible();
  });

  test('should display now playing section', async ({ page }) => {
    await expect(page.locator('text=Now Playing')).toBeVisible();
  });

  test('should display recently played section', async ({ page }) => {
    await expect(page.locator('text=Recently Played')).toBeVisible();
  });

  test('should display top artists section', async ({ page }) => {
    await expect(page.locator('text=Top Artists')).toBeVisible();
  });

  test('should display top albums section', async ({ page }) => {
    await expect(page.locator('text=Top Albums')).toBeVisible();
  });

  test('should navigate to now playing page', async ({ page }) => {
    await page.click('text=Now Playing');
    await expect(page).toHaveURL(/\/now-playing/);
  });

  test('should navigate to history page', async ({ page }) => {
    await page.click('text=History');
    await expect(page).toHaveURL(/\/history/);
  });

  test('should navigate to statistics page', async ({ page }) => {
    await page.click('text=Statistics');
    await expect(page).toHaveURL(/\/statistics/);
  });

  test('should navigate to diary page', async ({ page }) => {
    await page.click('text=Diary');
    await expect(page).toHaveURL(/\/diary/);
  });

  test('should navigate to collections page', async ({ page }) => {
    await page.click('text=Collections');
    await expect(page).toHaveURL(/\/collections/);
  });

  test('should navigate to about page', async ({ page }) => {
    await page.click('text=About');
    await expect(page).toHaveURL(/\/about/);
  });

  test('should have working theme toggle', async ({ page }) => {
    const themeButton = page.locator('button[aria-label="Toggle theme"]');
    await themeButton.click();
    // Check that theme class changed
    await expect(page.locator('html')).toHaveClass(/light/);
  });
});

test.describe('Now Playing Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/now-playing');
  });

  test('should display now playing header', async ({ page }) => {
    await expect(page.locator('h1')).toContainText('Now Playing');
  });

  test('should display source badge', async ({ page }) => {
    await expect(page.locator('text=/Automatic|Manual|Last Known|Unavailable/')).toBeVisible();
  });

  test('should have manual override button', async ({ page }) => {
    await expect(page.locator('button:has-text("Set Manual Override")')).toBeVisible();
  });
});

test.describe('History Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/history');
  });

  test('should display history header', async ({ page }) => {
    await expect(page.locator('h1')).toContainText('Listening History');
  });

  test('should have search input', async ({ page }) => {
    await expect(page.locator('input[placeholder*="Search"]')).toBeVisible();
  });

  test('should have provider filter', async ({ page }) => {
    await expect(page.locator('select')).toBeVisible();
  });
});

test.describe('Statistics Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/statistics');
  });

  test('should display statistics header', async ({ page }) => {
    await expect(page.locator('h1')).toContainText('Statistics');
  });

  test('should display metric cards', async ({ page }) => {
    await expect(page.locator('text=Total Listens')).toBeVisible();
    await expect(page.locator('text=Total Time')).toBeVisible();
    await expect(page.locator('text=Unique Artists')).toBeVisible();
  });

  test('should display charts', async ({ page }) => {
    await expect(page.locator('text=Weekly Listening Activity')).toBeVisible();
    await expect(page.locator('text=Genre Distribution')).toBeVisible();
  });
});

test.describe('Diary Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/diary');
  });

  test('should display diary header', async ({ page }) => {
    await expect(page.locator('h1')).toContainText('Music Diary');
  });

  test('should have new entry button', async ({ page }) => {
    await expect(page.locator('text=New Entry')).toBeVisible();
  });
});

test.describe('Collections Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/collections');
  });

  test('should display collections header', async ({ page }) => {
    await expect(page.locator('h1')).toContainText('Collections');
  });

  test('should display THE ROCK ARCHIVE collection', async ({ page }) => {
    await expect(page.locator('text=THE ROCK ARCHIVE')).toBeVisible();
  });

  test('should have new collection button', async ({ page }) => {
    await expect(page.locator('text=New Collection')).toBeVisible();
  });
});

test.describe('About Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/about');
  });

  test('should display about header', async ({ page }) => {
    await expect(page.locator('h1')).toContainText('Your Personal Music Identity');
  });

  test('should display philosophy section', async ({ page }) => {
    await expect(page.locator('text=Our Philosophy')).toBeVisible();
  });

  test('should display features section', async ({ page }) => {
    await expect(page.locator('text=Features')).toBeVisible();
  });

  test('should display tech stack section', async ({ page }) => {
    await expect(page.locator('text=Built With')).toBeVisible();
  });

  test('should display THE ROCK ARCHIVE section', async ({ page }) => {
    await expect(page.locator('text=THE ROCK ARCHIVE')).toBeVisible();
  });
});

test.describe('Admin Authentication', () => {
  test('should redirect to login for admin routes', async ({ page }) => {
    await page.goto('/admin');
    await expect(page).toHaveURL(/\/admin\/login/);
  });

  test('should display login form', async ({ page }) => {
    await page.goto('/admin/login');
    await expect(page.locator('h1')).toContainText('ListenPeak Admin');
    await expect(page.locator('input[type="email"]')).toBeVisible();
    await expect(page.locator('input[type="password"]')).toBeVisible();
  });

  test('should show demo credentials', async ({ page }) => {
    await page.goto('/admin/login');
    await expect(page.locator('text=Demo Credentials')).toBeVisible();
    await expect(page.locator('text=admin@listenpeak.local')).toBeVisible();
  });
});

test.describe('Responsive Design', () => {
  test('should work on mobile viewport', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/');
    
    // Mobile menu button should be visible
    await expect(page.locator('button[aria-label="Open menu"]')).toBeVisible();
    
    // Navigation should be hidden on mobile
    await expect(page.locator('nav')).toBeHidden();
  });

  test('should work on tablet viewport', async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto('/');
    
    // Navigation should be visible on tablet
    await expect(page.locator('nav')).toBeVisible();
  });

  test('should work on desktop viewport', async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto('/');
    
    // Full navigation should be visible
    await expect(page.locator('nav')).toBeVisible();
  });
});

test.describe('Accessibility', () => {
  test('should have proper heading hierarchy', async ({ page }) => {
    await page.goto('/');
    
    const h1 = page.locator('h1');
    await expect(h1).toHaveCount(1);
  });

  test('should have focusable elements', async ({ page }) => {
    await page.goto('/');
    
    // Tab through focusable elements
    await page.keyboard.press('Tab');
    await expect(page.locator(':focus')).toBeVisible();
  });

  test('should have proper alt text for images', async ({ page }) => {
    await page.goto('/');
    
    const images = page.locator('img');
    const count = await images.count();
    
    for (let i = 0; i < count; i++) {
      const img = images.nth(i);
      const alt = await img.getAttribute('alt');
      expect(alt).toBeTruthy();
    }
  });
});