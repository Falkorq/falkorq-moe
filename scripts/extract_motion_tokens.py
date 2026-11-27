"""Extract the M3 Expressive spring tokens used by the site.

Source: @kyralabs/m3e-tokens, generated from AndroidX Compose
ExpressiveMotionTokens.kt (Apache-2.0). The output is committed so the site
itself has no build step and no runtime dependency.
"""

from pathlib import Path
import re

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / ".tools" / "m3ref" / "node_modules" / "@kyralabs" / "m3e-tokens" / "dist" / "generated" / "tokens.css"
OUTPUT = ROOT / "scripts" / "motion-tokens.css"

css = SOURCE.read_text(encoding="utf-8")

# The expressive scheme is the M3 Expressive default: six springs, spatial
# (can overshoot) and effects (never overshoot).
names = [
    "expressive-fast-spatial",
    "expressive-default-spatial",
    "expressive-slow-spatial",
    "expressive-fast-effects",
    "expressive-default-effects",
    "expressive-slow-effects",
]
missing = []
lines = []
for name in names:
    for suffix in ("easing", "duration", "bezier", "bezier-duration"):
        var = f"--m3e-sys-motion-spring-{name}-{suffix}"
        match = re.search(re.escape(var) + r":\s*([^;]+);", css)
        if not match:
            missing.append(var)
            continue
        target = f"--md-sys-motion-spring-{name}-{suffix}"
        lines.append(f"  {target}: {match.group(1).strip()};")

if missing:
    raise SystemExit("Missing tokens: " + ", ".join(missing))

# Fallbacks first, then the linear() curve. Browsers that do not understand
# linear() ignore the second declaration and keep the cubic-bezier.
fallback = {
    "fast-spatial": "cubic-bezier(0.42, 1.67, 0.21, 0.9)",
    "default-spatial": "cubic-bezier(0.38, 1.21, 0.22, 1)",
    "slow-spatial": "cubic-bezier(0.39, 1.29, 0.35, 0.98)",
    "fast-effects": "cubic-bezier(0.31, 0.94, 0.34, 1)",
    "default-effects": "cubic-bezier(0.34, 0.8, 0.34, 1)",
    "slow-effects": "cubic-bezier(0.34, 0.88, 0.34, 1)",
}
fallback_lines = []
for name, curve in fallback.items():
    fallback_lines.append(
        f"  --md-sys-motion-spring-{name}-easing: {curve};"
    )

body = "\n".join(fallback_lines + lines)

header = """/* ==========================================================================
   Material 3 Expressive motion springs
   Values: AndroidX Compose ExpressiveMotionTokens / StandardMotionTokens,
   converted to CSS linear() curves (Apache-2.0, via m3e-tokens).
   Spatial springs animate position, size, scale, rotation, corner radius and
   shape. Effects springs animate color, opacity and elevation, and never
   overshoot. Reduced motion snaps spatial changes to 0ms and keeps a short
   effects cross-fade.
   ========================================================================== */

:root {
"""

with_reduced = """
  /* Unprefixed aliases follow the expressive scheme. */
  --md-sys-motion-spring-fast-spatial-easing: var(--md-sys-motion-spring-expressive-fast-spatial-easing);
  --md-sys-motion-spring-fast-spatial-duration: var(--md-sys-motion-spring-expressive-fast-spatial-duration);
  --md-sys-motion-spring-default-spatial-easing: var(--md-sys-motion-spring-expressive-default-spatial-easing);
  --md-sys-motion-spring-default-spatial-duration: var(--md-sys-motion-spring-expressive-default-spatial-duration);
  --md-sys-motion-spring-slow-spatial-easing: var(--md-sys-motion-spring-expressive-slow-spatial-easing);
  --md-sys-motion-spring-slow-spatial-duration: var(--md-sys-motion-spring-expressive-slow-spatial-duration);
  --md-sys-motion-spring-fast-effects-easing: var(--md-sys-motion-spring-expressive-fast-effects-easing);
  --md-sys-motion-spring-fast-effects-duration: var(--md-sys-motion-spring-expressive-fast-effects-duration);
  --md-sys-motion-spring-default-effects-easing: var(--md-sys-motion-spring-expressive-default-effects-easing);
  --md-sys-motion-spring-default-effects-duration: var(--md-sys-motion-spring-expressive-default-effects-duration);
  --md-sys-motion-spring-slow-effects-easing: var(--md-sys-motion-spring-expressive-slow-effects-easing);
  --md-sys-motion-spring-slow-effects-duration: var(--md-sys-motion-spring-expressive-slow-effects-duration);
}

@media (prefers-reduced-motion: reduce) {
  :root {
    --md-sys-motion-spring-fast-spatial-duration: 0ms;
    --md-sys-motion-spring-default-spatial-duration: 0ms;
    --md-sys-motion-spring-slow-spatial-duration: 0ms;
    --md-sys-motion-spring-fast-effects-duration: 149ms;
    --md-sys-motion-spring-default-effects-duration: 149ms;
    --md-sys-motion-spring-slow-effects-duration: 149ms;
  }
}
"""

OUTPUT.write_text(header + body + with_reduced, encoding="utf-8")
print(f"Wrote {OUTPUT} ({OUTPUT.stat().st_size} bytes)")
