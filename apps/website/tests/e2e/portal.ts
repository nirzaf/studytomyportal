import { expect, test as base, type Locator, type Page } from '@playwright/test';

/** The interactive preview on the home page, driven the way a visitor would. */
export class Portal {
  readonly stage: Locator;
  readonly errors: string[] = [];
  /** Every address the page asked for. */
  readonly requests: URL[] = [];

  constructor(readonly page: Page) {
    this.stage = page.locator('#try-studytomy');
    page.on('pageerror', (error) => this.errors.push(error.message));
    page.on('request', (request) => this.requests.push(new URL(request.url())));
  }

  async open(consent: boolean | null = false) {
    // Other sites are recorded but never reached, so the result depends only on this build.
    await this.page.route((url) => url.hostname !== 'localhost', (route) => route.abort());
    if (consent !== null) {
      // Embedded frames, such as the map on the contact page, have no storage of their own to write to.
      await this.page.addInitScript((analytics) => {
        if (window === window.top) localStorage.setItem('cookie-consent', JSON.stringify({ necessary: true, analytics }));
      }, consent);
    }
    await this.page.goto('/');
    await expect(this.page).toHaveTitle(/Studytomy/);
  }

  menu(name: string) {
    return this.stage.getByRole('navigation', { name: 'Interactive previews' }).getByRole('button', { name }).first();
  }

  async go(...names: string[]) {
    for (const name of names) await this.menu(name).click();
  }

  async set(slider: string, value: number) {
    await this.stage.getByRole('slider', { name: slider, exact: true }).fill(String(value));
  }

  button(name: string) {
    return this.stage.getByRole('button', { name, exact: true });
  }

  /** The working diagram is quicker to draw than 3D, and shares all of its state. */
  async canDraw() {
    return this.page.evaluate(() => {
      const gl = document.createElement('canvas').getContext('webgl2');
      gl?.getExtension('WEBGL_lose_context')?.loseContext();
      return gl !== null;
    });
  }

  async useDiagram() {
    if (await this.canDraw()) await this.button('Show the diagram').click();
    else await expect(this.stage).toContainText('This browser can’t draw in 3D, so here is the diagram.');
  }

  ask(question: string | RegExp) {
    return this.stage.getByRole('log').getByRole('button', { name: question }).click();
  }
}

export const test = base.extend<{ portal: Portal }>({
  portal: async ({ page }, provide) => {
    const portal = new Portal(page);
    await provide(portal);
    expect(portal.errors).toEqual([]);
  },
});
export { expect };
