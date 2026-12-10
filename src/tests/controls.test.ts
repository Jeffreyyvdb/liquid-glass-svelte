import { render } from 'svelte/server'
import { describe, expect, it } from 'vitest'

import { Checkbox, Icon, RangeSlider, Switch, iconNames } from '#lib'

describe('controls rendered on the server', () => {
  it('a switch is a button with its state, named by a real label', () => {
    const { body } = render(Switch, { props: { label: 'Notifications', description: 'Banners and sounds', checked: true, name: 'alerts' } })
    const id = body.match(/<button[^>]*id="([^"]+)"/)?.[1]
    expect(body).toMatch(/<button[^>]*role="switch"[^>]*aria-checked="true"/)
    expect(id).toBeTruthy()
    expect(body).toContain(`<label for="${id}"`)
    expect(body).toContain('Notifications')
    expect(body).toContain('Banners and sounds')
    expect(body).toMatch(/<input[^>]*type="checkbox"[^>]*name="alerts"|<input[^>]*name="alerts"[^>]*type="checkbox"/)
  })

  it('a switch with no label is the switch alone, and starts off', () => {
    const { body } = render(Switch, { props: { label: '' } })
    expect(body).not.toContain('<label')
    expect(body).toMatch(/aria-checked="false"/)
  })

  it('a switch and a checkbox with no visible label take their name from aria-label', () => {
    expect(render(Switch, { props: { label: '', 'aria-label': 'Wi-Fi' } }).body).toMatch(/<button[^>]*role="switch"[^>]*aria-label="Wi-Fi"|<button[^>]*aria-label="Wi-Fi"[^>]*role="switch"/)
    expect(render(Checkbox, { props: { label: '', 'aria-labelledby': 'agree' } }).body).toContain('aria-labelledby="agree"')
  })

  it('a switch draws on a canvas hidden from screen readers, sized by its design units', () => {
    const { body } = render(Switch, { props: { size: 'lg' } })
    expect(body).toMatch(/<canvas[^>]*aria-hidden="true"/)
    expect(body).toContain('height: 36px')
  })

  it('a checkbox starts checked, and a circle is round', () => {
    const checked = render(Checkbox, { props: {} }).body
    expect(checked).toMatch(/<button[^>]*role="checkbox"[^>]*aria-checked="true"/)
    expect(checked).toContain('Remember this device')
    const circle = render(Checkbox, { props: { checked: false, shape: 'circle', size: 'lg' } }).body
    expect(circle).toMatch(/aria-checked="false"/)
    expect(circle).toContain('border-radius: 14px')
  })

  it('a slider announces its value and submits it under its name', () => {
    const { body } = render(RangeSlider, { props: { label: 'Brightness', value: 40, name: 'brightness', startIcon: 'moon', endIcon: 'sun' } })
    expect(body).toContain('Brightness')
    expect(body).toMatch(/role="slider"[^>]*aria-valuetext="40"/)
    expect(body).toMatch(/<input[^>]*type="hidden"[^>]*value="40"|<input[^>]*value="40"[^>]*type="hidden"/)
    expect(body).toMatch(/<canvas[^>]*aria-hidden="true"/)
    expect(body.match(/<svg/g)).toHaveLength(2)
  })

  it('a slider with no label and no readout has nothing above its track', () => {
    const { body } = render(RangeSlider, { props: { label: '', showValue: false } })
    expect(body).not.toContain('data-slot="field-label"')
    expect(body).not.toContain('tabular-nums')
  })

  it('every icon is an svg hidden from screen readers, at the size and stroke asked', () => {
    for (const name of iconNames) {
      const { body } = render(Icon, { props: { name, size: 20, strokeWidth: 1.5 } })
      expect(body).toMatch(/<svg[^>]*width="20"[^>]*height="20"/)
      expect(body).toContain('stroke-width="1.5"')
      expect(body).toContain('aria-hidden="true"')
      expect(body).toMatch(/<(path|circle)/)
    }
  })
})
