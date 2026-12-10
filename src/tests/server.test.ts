import { render } from 'svelte/server'
import { describe, expect, it } from 'vitest'

import { GlassButton, GlassStyles, GlassSwap } from '#lib'
import Menu from './Menu.svelte'

describe('rendered on the server', () => {
  it('a button is a pill with its CSS look and its label, before any glass', () => {
    const { body } = render(GlassButton, { props: { label: 'Save' } })
    expect(body).toMatch(/<button[^>]*data-glass-host=""/)
    expect(body).toContain('rounded-full')
    expect(body).toContain('bg-white/60')
    expect(body).toContain('Save')
    expect(body).not.toContain('data-glass-ready')
  })

  it('a button with corners of its own is not a pill', () => {
    const { body } = render(GlassButton, { props: { label: 'Save', class: 'rounded-xl' } })
    expect(body).toContain('rounded-xl')
    expect(body).not.toContain('rounded-full')
  })

  it('a tinted button brings no fill of its own', () => {
    const { body } = render(GlassButton, { props: { label: 'Save', material: 'tinted', class: 'bg-blue-600' } })
    expect(body).toContain('bg-blue-600')
    expect(body).not.toContain('bg-white/60')
  })

  it('text that has not changed is plain text', () => {
    const { body } = render(GlassSwap, { props: { text: 'Save' } })
    expect(body).toContain('Save')
    expect(body).not.toContain('data-glass-letter')
  })

  it('a closed menu is its trigger, read aloud as one label', () => {
    const { body } = render(Menu)
    expect(body).toMatch(/<button[^>]*aria-haspopup="menu"/)
    expect(body).toContain('<span class="sr-only">Options</span>')
    expect(body).not.toContain('Rename')
  })

  it('GlassStyles puts the kit’s CSS in the head', () => {
    const { head } = render(GlassStyles)
    expect(head).toContain('data-glass-css="liquid-glass"')
    expect(head).toContain('data-glass-css="liquid-glass-popup"')
    expect(head).toContain('[data-glass-host][data-glass-ready]')
  })
})
