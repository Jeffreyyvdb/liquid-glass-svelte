const TRANSPARENT = /^(transparent|rgba\(\s*0,\s*0,\s*0,\s*0\s*\))$|\/\s*0\)$/;
/**
 * The colour an element sits on, as the eye sees it: each ancestor's background composited over
 * the next, down to the first opaque one or the page. Upstream's `surfaceColorOf` takes the first
 * painted background whole, so a faint hover wash (`bg-black/5`) reads as black and the glass over
 * it turns dark on a light page.
 */
export function surfaceRgbOf(engine, el) {
    const rgb = [0, 0, 0];
    let left = 1;
    for (let a = el; a && left > 0.005; a = a.parentElement) {
        const css = getComputedStyle(a).backgroundColor;
        if (!css || TRANSPARENT.test(css))
            continue;
        const [r, g, b, alpha] = engine.resolveColor(css);
        if (alpha <= 0)
            continue;
        rgb[0] += left * alpha * r;
        rgb[1] += left * alpha * g;
        rgb[2] += left * alpha * b;
        left *= 1 - alpha;
    }
    if (left > 0.005) {
        const page = getComputedStyle(document.documentElement).colorScheme.includes('dark') ? 0 : 1;
        rgb[0] += left * page;
        rgb[1] += left * page;
        rgb[2] += left * page;
    }
    return rgb;
}
