import { createRawSnippet } from 'svelte'
import { render } from 'svelte/server'
import { describe, expect, it } from 'vitest'

import { GlassCard, GlassDialogIcon, type GlassDialogContentProps } from '#lib'
import Surfaces from './Surfaces.svelte'

const body = (part: string) => render(Surfaces, { props: { part } }).body

describe('surfaces rendered on the server', () => {
  it('a dialog pane takes no render snippet, since it is always the glass card', () => {
    // @ts-expect-error the pane renders itself
    const props: GlassDialogContentProps = { render: createRawSnippet(() => ({ render: () => '<form></form>' })) }
    expect(props).toBeTruthy()
  })

  it('a dialog icon shows what it is given', () => {
    const children = createRawSnippet(() => ({ render: () => '<svg data-mark=""></svg>' }))
    expect(render(GlassDialogIcon, { props: { children } }).body).toContain('data-mark')
  })

  it('a card is a rounded host with its CSS look and its tint, frost and content, before any glass', () => {
    const html = body('card')
    expect(html).toMatch(/<div[^>]*data-glass-host=""/)
    expect(html).toContain('rounded-[28px]')
    expect(html).toContain('bg-white/(--glass-card-tint)')
    expect(html).toContain('--glass-card-tint:30%')
    expect(html).toContain('--glass-card-blur:0px')
    expect(html).toContain('Card')
    expect(html).not.toContain('data-glass-ready')
  })

  it('a card with corners of its own is not rounded-[28px]', () => {
    const html = render(GlassCard, { props: { class: 'rounded-xl' } }).body
    expect(html).toContain('rounded-xl')
    expect(html).not.toContain('rounded-[28px]')
  })

  it('a closed menu is its trigger, the glass host, and no list', () => {
    const html = body('menu')
    expect(html).toMatch(/<button[^>]*data-glass-host=""[^>]*aria-haspopup="menu"|<button[^>]*aria-haspopup="menu"[^>]*data-glass-host=""/)
    expect(html).not.toContain('Save')
  })

  it('a closed popover is its trigger, its label read aloud as one string', () => {
    const html = body('popover')
    expect(html).toContain('<span class="sr-only">Remind me</span>')
    expect(html).toContain('data-glass-host=""')
    expect(html).not.toContain('<h2')
  })

  it('a dialog trigger is a glass button, and an alert dialog has the same', () => {
    for (const part of ['dialog', 'alert']) {
      const html = body(part)
      expect(html).toMatch(/<button[^>]*data-glass-host=""/)
      expect(html).toContain('rounded-full')
      expect(html).toContain('Rename')
      expect(html).not.toContain('Rename Board')
    }
  })

  it('an open dialog renders its pane as a rounded glass host with the page dimmed behind it', () => {
    const html = body('open-dialog')
    expect(html).toContain('Rename Board')
    expect(html).toContain('rounded-[38px]')
    expect(html).toContain('data-glass-host=""')
    expect(html).toContain('--glass-dialog-dim: 30%')
  })

  it('a submit answer is a plain button that lights the pane where it lands', () => {
    const html = body('submit')
    expect(html).toMatch(/<button[^>]*data-glass-pick=""[^>]*type="submit"/)
    expect(html).toContain('Save')
  })
})
