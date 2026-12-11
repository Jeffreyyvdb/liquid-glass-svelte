import { render } from 'svelte/server'
import { describe, expect, it } from 'vitest'

import { CAROUSEL, GlassStyles, createCarouselController } from '#lib'
import Carousel from './Carousel.svelte'

const count = (html: string, part: string) => html.split(part).length - 1

describe('the carousel rendered on the server', () => {
  it('is a carousel of slides, each in a face, as wide as the kit says', () => {
    const { body } = render(Carousel)
    expect(body).toMatch(/<div[^>]*data-glass-carousel=""/)
    expect(body).toContain('aria-roledescription="carousel"')
    expect(body).toContain('--glass-carousel-slide:min(72cqw, 308px)')
    expect(count(body, 'data-glass-carousel-item=""')).toBe(3)
    expect(count(body, 'data-glass-carousel-face=""')).toBe(3)
    expect(body).toContain('One')
    expect(body).not.toContain('data-glass-ready')
  })

  it('hands a slide its state', () => {
    expect(render(Carousel).body).toMatch(/Two (current|beside)/)
  })

  it('with nothing in its controls has previous and next, unseen until they arrive, and no play button', () => {
    const { body } = render(Carousel)
    expect(count(body, 'data-glass-carousel-step=""')).toBe(2)
    expect(body).toContain('aria-label="Previous slide"')
    expect(body).toContain('aria-label="Next slide"')
    expect(body).toContain('data-glass-carousel-arriving=""')
    expect(body).not.toContain('data-glass-carousel-play')
  })

  it('with an interval has a play button, named for starting', () => {
    const { body } = render(Carousel, { props: { interval: 3000 } })
    expect(body).toContain('data-glass-carousel-play=""')
    expect(body).toContain('aria-label="Start slide rotation"')
  })

  it('draws as many dots as it is told before the slides are measured, with your names', () => {
    const { body } = render(Carousel, { props: { own: true, interval: 3000 } })
    expect(count(body, 'data-glass-carousel-dot=""')).toBe(3)
    expect(body).toContain('aria-label="Picture 2"')
    expect(body).toContain('aria-label="Turn"')
    expect(body).toMatch(/role="tablist"[^>]*data-glass-host=""|data-glass-host=""[^>]*role="tablist"/)
  })

  it('standing up says so, is as tall as it is told, and sizes a slide by its height', () => {
    const { body } = render(Carousel, { props: { orientation: 'vertical', height: '20rem' } })
    expect(body).toContain('data-orientation="vertical"')
    expect(body).toContain('height:20rem')
    expect(body).toContain('--glass-carousel-slide:min(60cqh, 308px)')
    expect(body).toContain('aria-orientation="vertical"')
  })

  it('has the canvases of the glass on its ends only with bend', () => {
    expect(count(render(Carousel, { props: { bend: true } }).body, 'data-glass-carousel-glass=""')).toBe(2)
    expect(render(Carousel).body).not.toContain('data-glass-carousel-glass')
  })

  it('has its stylesheet in the head from GlassStyles, and its controller and numbers at the package root', () => {
    expect(render(GlassStyles).head).toContain('data-glass-css="liquid-glass-carousel"')
    expect(typeof createCarouselController).toBe('function')
    expect(CAROUSEL.scale).toBe(0.9)
  })
})
