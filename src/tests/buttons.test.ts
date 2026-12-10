import { render } from 'svelte/server'
import { describe, expect, it } from 'vitest'

import { GlassActionButton, GlassBadge, GlassSlideToConfirm } from '#lib'
import Buttons from './Buttons.svelte'

describe('the buttons, rendered on the server', () => {
  it('a badge is its word for screen readers and a CSS marquee, before any glass', () => {
    const { body } = render(GlassBadge, { props: { label: 'New' } })
    expect(body).toMatch(/<span[^>]*data-glass-host=""/)
    expect(body).toContain('<span class="sr-only">New</span>')
    expect(body).toContain('data-glass-marquee')
    expect(body).not.toContain('data-glass-ready')
  })

  it('an action button starts idle, with its label read aloud', () => {
    const { body } = render(GlassActionButton, { props: { label: 'Deploy', onAction: () => {} } })
    expect(body).toMatch(/<button[^>]*data-glass-host=""/)
    expect(body).toContain('data-state="idle"')
    expect(body).toContain('aria-busy="false"')
    expect(body).toMatch(/<span class="sr-only">(<!--[^>]*-->)*Deploy/)
    expect(body).not.toMatch(/ aria-disabled="/)
  })

  it('a group of groups is a toolbar and draws no glass, its group does', () => {
    const { body } = render(Buttons)
    expect(body).toContain('role="toolbar"')
    expect(body).toContain('aria-label="Message"')
    expect(body.match(/data-glass-host=""/g)).toHaveLength(1)
    expect(body).toContain('role="group"')
    expect(body).toContain('main')
  })

  it('a slide is a slider from 0 to 100 that reads its label', () => {
    const { body } = render(GlassSlideToConfirm, { props: { label: 'Slide to send', onConfirm: () => {} } })
    expect(body).toContain('role="slider"')
    expect(body).toContain('aria-valuenow="0"')
    expect(body).toContain('aria-valuemax="100"')
    expect(body).toContain('aria-label="Slide to send"')
    expect(body).toContain('data-state="idle"')
    expect(body).not.toMatch(/ aria-disabled="/)
  })

  it('a disabled slide says so', () => {
    const { body } = render(GlassSlideToConfirm, { props: { label: 'Slide to unlock', disabled: true, onConfirm: () => {} } })
    expect(body).toContain('aria-disabled="true"')
    expect(body).toContain('tabindex="-1"')
  })
})
