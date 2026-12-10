import { render } from 'svelte/server'
import { describe, expect, it } from 'vitest'

import Fields from './Fields.svelte'

const body = (part: string) => render(Fields, { props: { part } }).body

describe('fields rendered on the server', () => {
  it('tabs are a radiogroup with the chosen option marked, and no glass yet', () => {
    const html = body('tabs')
    expect(html).toContain('role="radiogroup"')
    expect(html).toMatch(/aria-checked="true"[^>]*>(?:(?!<button)[\s\S])*Week/)
    expect(html).not.toContain('data-glass-ready')
  })

  it('a select shows its chosen label before its list has ever opened, and has no list', () => {
    const html = body('select')
    expect(html).toMatch(/<button[^>]*data-glass-host=""/)
    expect(html).toContain('Editor')
    expect(html).not.toContain('role="option"')
  })

  it('a select with one snippet label still shows a chosen text label on the server', () => {
    const html = body('select-mixed')
    expect(html).toMatch(/data-slot="select-value"[^>]*>(?:<!---->)?Editor</)
  })

  it('an input is a glass host with its CSS look, its text around the field and no clear button in reach', () => {
    const html = body('input')
    expect(html).toMatch(/data-glass-host=""/)
    expect(html).toContain('https://')
    expect(html).toMatch(/<input[^>]*placeholder="Name"/)
    expect(html).toMatch(/data-glass-drop=""[^>]*aria-hidden="true"|aria-hidden="true"[^>]*data-glass-drop=""/)
    expect(html).not.toContain('data-glass-ready')
  })

  it('a search is its field, closed, with no droplets and no list before it is used', () => {
    const html = body('search')
    expect(html).toMatch(/data-glass-host=""[^>]*data-state="closed"|data-state="closed"[^>]*data-glass-host=""/)
    expect(html).toContain('aria-expanded="false"')
    expect(html).not.toContain('data-glass-drop')
    expect(html).not.toContain('Notes')
  })

  it('a date reel is UI SDK’s group of spinbuttons, in English, with a reel over each', () => {
    const html = body('date')
    expect(html).toContain('role="group"')
    expect(html).toContain('aria-label="Send at"')
    expect(html.match(/role="spinbutton"/g)).toHaveLength(6)
    expect(html.match(/data-reel="/g)).toHaveLength(6)
    expect(html.indexOf('data-reel="month"')).toBeLessThan(html.indexOf('data-reel="day"'))
    expect(html).toContain('data-reel-intro')
  })

  it('a date reel left without a value leaves now to the browser: the server sends it empty', () => {
    expect(body('now')).toMatch(/<input[^>]*data-slot="date-input-hidden-input"[^>]*name="day"[^>]*value=""/)
  })

  it('a time reel has an hour and a minute, and no AM or PM on a 24 hour clock', () => {
    const html = body('time')
    expect(html.match(/data-reel="/g)).toHaveLength(2)
    expect(html).not.toContain('dayPeriod')
  })
})
