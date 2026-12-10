import { render } from 'svelte/server'
import { describe, expect, it } from 'vitest'

import { GlassToaster, sweepPage } from '#lib'
import OverlaysAccordion from './OverlaysAccordion.svelte'

describe('overlays rendered on the server', () => {
  it('a pill is a listitem with its CSS look and its trigger, before any glass', () => {
    const { body } = render(OverlaysAccordion)
    expect(body).toContain('data-glass-accordion=""')
    expect(body).toMatch(/<div[^>]*role="listitem"[^>]*data-glass-accordion-item="a"/)
    expect(body).toContain('Frost')
    expect(body).toContain('Bend')
    expect(body).not.toContain('data-glass-ready')
  })

  it('the open pill has its card, the closed one has none to show', () => {
    const { body } = render(OverlaysAccordion)
    expect(body).toContain('Refracted.')
    expect(body).toMatch(/aria-expanded="true"/)
    expect(body).toMatch(/aria-expanded="false"/)
  })

  it('a tile is a host with its CSS look', () => {
    const { body } = render(OverlaysAccordion, { props: { variant: 'tiles' } })
    expect(body).toMatch(/data-glass-host=""[^>]*data-glass-accordion-item=""|data-glass-accordion-item=""[^>]*data-glass-host=""/)
    expect(body).toContain('Frost')
    expect(body).not.toContain('data-glass-ready')
  })

  it('a toaster is a region with no toast in it', () => {
    const { body } = render(GlassToaster, { props: { title: 'Notifications' } })
    expect(body).not.toContain('data-glass-toast')
    expect(body).not.toContain('data-glass-ready')
  })

  it('sweepPage is exported from the package root', () => {
    expect(typeof sweepPage).toBe('function')
  })
})
