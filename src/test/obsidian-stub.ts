// Minimal stand-in for the "obsidian" package, which only exists inside the Obsidian app.
// Aliased in vitest.config.ts; extend as source files import more of the API.

export const Platform = { isMobile: false, isDesktop: true }

export function setIcon(el: HTMLElement, icon: string): void {
  el.setAttribute('data-icon', icon)
}

export class Menu {
  addItem(cb: (item: MenuItem) => unknown): this {
    cb(new MenuItem())
    return this
  }
  addSeparator(): this {
    return this
  }
  showAtMouseEvent(): void {}
  showAtPosition(): void {}
}

export class MenuItem {
  setTitle(): this {
    return this
  }
  setIcon(): this {
    return this
  }
  setSection(): this {
    return this
  }
  onClick(): this {
    return this
  }
}
