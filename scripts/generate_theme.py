"""Generate the site's Material 3 Expressive color, type and shape tokens.

Color: Material Color Utilities 0.4.0, SchemeExpressive (ColorSpec 2025),
seed #315E97, standard contrast. Custom `love` role generated from #C25E83
with SchemeTonalSpot for the Yuna card.
Type: M3 Expressive type scale from TypeScaleTokens.kt. The typeface is
Roboto Flex, the Google typeface with Cyrillic coverage.
Motion: scripts/motion-tokens.css (AndroidX springs, Apache-2.0).
"""

from pathlib import Path

from materialyoucolor.dynamiccolor.material_dynamic_colors import MaterialDynamicColors as M
from materialyoucolor.hct import Hct
from materialyoucolor.scheme.scheme_expressive import SchemeExpressive
from materialyoucolor.palettes.tonal_palette import TonalPalette
from materialyoucolor.utils.color_utils import hex_from_argb

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "css" / "tokens.css"
MOTION = ROOT / "scripts" / "motion-tokens.css"

SEED = "#315E97"
LOVE_SEED = "#C25E83"

COLOR_GROUPS = [
    (
        "Primary",
        [
            "primary", "on_primary", "primary_container", "on_primary_container",
            "primary_fixed", "primary_fixed_dim", "on_primary_fixed",
            "on_primary_fixed_variant", "primary_dim",
        ],
    ),
    (
        "Secondary",
        [
            "secondary", "on_secondary", "secondary_container",
            "on_secondary_container", "secondary_fixed", "secondary_fixed_dim",
            "on_secondary_fixed", "on_secondary_fixed_variant", "secondary_dim",
        ],
    ),
    (
        "Tertiary",
        [
            "tertiary", "on_tertiary", "tertiary_container",
            "on_tertiary_container", "tertiary_fixed", "tertiary_fixed_dim",
            "on_tertiary_fixed", "on_tertiary_fixed_variant", "tertiary_dim",
        ],
    ),
    (
        "Error",
        ["error", "on_error", "error_container", "on_error_container", "error_dim"],
    ),
    (
        "Surface",
        [
            "background", "on_background", "surface", "on_surface",
            "surface_variant", "on_surface_variant", "surface_tint",
            "surface_dim", "surface_bright", "surface_container_lowest",
            "surface_container_low", "surface_container",
            "surface_container_high", "surface_container_highest",
        ],
    ),
    (
        "Outline and inverse",
        [
            "outline", "outline_variant", "shadow", "scrim",
            "inverse_surface", "inverse_on_surface", "inverse_primary",
        ],
    ),
]

LOVE_ROLES = ["love", "on_love", "love_container", "on_love_container", "love_dim"]


def kebab(name: str) -> str:
    return name.replace("_", "-")


def color(scheme, role: str) -> str:
    value = hex_from_argb(getattr(M, role).get_argb(scheme)).lstrip("#")[:6]
    return "#" + value.lower()


def scheme_colors(scheme) -> dict[str, str]:
    values = {}
    for _, roles in COLOR_GROUPS:
        for role in roles:
            values[role] = color(scheme, role)
    return values


def love_colors(dark: bool) -> dict[str, str]:
    palette = TonalPalette.from_int(int(LOVE_SEED[1:], 16) | 0xFF000000)
    tones = {
        "love": 80 if dark else 45,
        "on_love": 20 if dark else 99,
        "love_container": 30 if dark else 90,
        "on_love_container": 90 if dark else 20,
        "love_dim": 80 if dark else 30,
    }
    return {
        role: "#" + hex_from_argb(palette.tone(tone)).lstrip("#")[:6].lower()
        for role, tone in tones.items()
    }


def srgb_channel(value: int) -> float:
    value = value / 255
    return value / 12.92 if value <= 0.04045 else ((value + 0.055) / 1.055) ** 2.4


def luminance(hex_color: str) -> float:
    value = hex_color.lstrip("#")
    r, g, b = (int(value[i:i + 2], 16) for i in (0, 2, 4))
    return 0.2126 * srgb_channel(r) + 0.7152 * srgb_channel(g) + 0.0722 * srgb_channel(b)


def contrast(a: str, b: str) -> float:
    la, lb = luminance(a), luminance(b)
    high, low = max(la, lb), min(la, lb)
    return (high + 0.05) / (low + 0.05)


LIGHT = SchemeExpressive(Hct.from_int(int(SEED[1:], 16) | 0xFF000000), False, 0.0)
DARK = SchemeExpressive(Hct.from_int(int(SEED[1:], 16) | 0xFF000000), True, 0.0)
light = scheme_colors(LIGHT) | love_colors(False)
dark = scheme_colors(DARK) | love_colors(True)

# Text pairs that actual components use. WCAG AA is 4.5:1 for normal text.
CHECKS = [
    ("on_surface", "surface"),
    ("on_surface", "surface_container_lowest"),
    ("on_surface", "surface_container"),
    ("on_surface", "surface_container_high"),
    ("on_surface", "surface_container_highest"),
    ("on_surface_variant", "surface"),
    ("on_surface_variant", "surface_container"),
    ("primary", "surface"),
    ("primary", "surface_container_low"),
    ("on_primary", "primary"),
    ("on_primary_container", "primary_container"),
    ("on_secondary_container", "secondary_container"),
    ("on_tertiary_container", "tertiary_container"),
    ("on_tertiary", "tertiary"),
    ("on_error_container", "error_container"),
    ("on_love", "love"),
    ("on_love_container", "love_container"),
    ("inverse_on_surface", "inverse_surface"),
    ("primary", "primary_container"),
    ("on_secondary", "secondary"),
]

warnings = []
for label, colors in (("light", light), ("dark", dark)):
    for fg, bg in CHECKS:
        ratio = contrast(colors[fg], colors[bg])
        if ratio < 4.5:
            warnings.append(f"{label}: {fg} on {bg} = {ratio:.2f}:1")

if warnings:
    print("Contrast warnings:")
    for warning in warnings:
        print("  " + warning)

TYPE_SCALE = [
    # role, size, line, weight, tracking, emphasized weight, emphasized tracking
    ("display-large", "3.5625rem", "4rem", 400, "-0.0125rem", 500, "0"),
    ("display-medium", "2.8125rem", "3.25rem", 400, "0", 500, "0"),
    ("display-small", "2.25rem", "2.75rem", 400, "0", 500, "0"),
    ("headline-large", "2rem", "2.5rem", 400, "0", 500, "0"),
    ("headline-medium", "1.75rem", "2.25rem", 400, "0", 500, "0"),
    ("headline-small", "1.5rem", "2rem", 400, "0", 500, "0"),
    ("title-large", "1.375rem", "1.75rem", 400, "0", 500, "0"),
    ("title-medium", "1rem", "1.5rem", 500, "0.0125rem", 700, "0.009375rem"),
    ("title-small", "0.875rem", "1.25rem", 500, "0.00625rem", 700, "0.00625rem"),
    ("body-large", "1rem", "1.5rem", 400, "0.03125rem", 500, "0.009375rem"),
    ("body-medium", "0.875rem", "1.25rem", 400, "0.0125rem", 500, "0.015625rem"),
    ("body-small", "0.75rem", "1rem", 400, "0.025rem", 500, "0.025rem"),
    ("label-large", "0.875rem", "1.25rem", 500, "0.00625rem", 700, "0.00625rem"),
    ("label-medium", "0.75rem", "1rem", 500, "0.03125rem", 700, "0.03125rem"),
    ("label-small", "0.6875rem", "1rem", 500, "0.03125rem", 700, "0.03125rem"),
]


def color_block(selector: str, colors: dict[str, str], dark_mode: bool) -> str:
    lines = [f"{selector} {{", f'  color-scheme: {"dark" if dark_mode else "light"};', ""]
    for title, roles in COLOR_GROUPS:
        lines.append(f"  /* {title} */")
        for role in roles:
            lines.append(f"  --md-sys-color-{kebab(role)}: {colors[role]};")
        lines.append("")
    lines.append("  /* Custom role: love, for the Yuna card and the heart marks */")
    for role in LOVE_ROLES:
        lines.append(f"  --md-sys-color-{kebab(role)}: {colors[role]};")
    lines.append("}")
    return "\n".join(lines)


type_lines = ["  /* Typefaces */",
              '  --md-ref-typeface-brand: "Roboto Flex", Roboto, system-ui, sans-serif;',
              '  --md-ref-typeface-plain: "Roboto Flex", Roboto, system-ui, sans-serif;',
              '  --md-ref-typeface-mono: "JetBrains Mono", ui-monospace, "Cascadia Mono", monospace;',
              "  --md-ref-typeface-weight-regular: 400;",
              "  --md-ref-typeface-weight-medium: 500;",
              "  --md-ref-typeface-weight-bold: 700;",
              "",
              "  /* Typescale */"]
for role, size, line, weight, tracking, em_weight, em_tracking in TYPE_SCALE:
    type_lines += [
        f"  --md-sys-typescale-{role}-font: var(--md-ref-typeface-{'brand' if role.startswith(('display', 'headline', 'title-large')) else 'plain'});",
        f"  --md-sys-typescale-{role}-size: {size};",
        f"  --md-sys-typescale-{role}-line-height: {line};",
        f"  --md-sys-typescale-{role}-weight: {weight};",
        f"  --md-sys-typescale-{role}-tracking: {tracking};",
        f"  --md-sys-typescale-{role}-emphasized-weight: {em_weight};",
        f"  --md-sys-typescale-{role}-emphasized-tracking: {em_tracking};",
        "",
    ]

motion = MOTION.read_text(encoding="utf-8")
# The motion partial opens :root itself. Keep it as a separate section inside
# tokens.css instead of nesting.
motion = motion.replace(":root {", "/* Motion */\n:root {", 1)

css = f"""/* ==========================================================================
   Material 3 Expressive tokens
   Seed {SEED}. Scheme: expressive, ColorSpec 2025, contrast 0.
   Custom love role seed {LOVE_SEED}.
   Generated by scripts/generate_theme.py. Do not edit by hand.
   ========================================================================== */

{color_block(':root, :root[data-theme="light"]', light, False)}

{color_block(':root[data-theme="dark"]', dark, True)}

/* Reference ---------------------------------------------------------------- */
:root {{
{chr(10).join(type_lines)}
  /* Shape: M3 Expressive corner scale */
  --md-sys-shape-corner-none: 0;
  --md-sys-shape-corner-extra-small: 4px;
  --md-sys-shape-corner-small: 8px;
  --md-sys-shape-corner-medium: 12px;
  --md-sys-shape-corner-large: 16px;
  --md-sys-shape-corner-large-increased: 20px;
  --md-sys-shape-corner-extra-large: 28px;
  --md-sys-shape-corner-extra-large-increased: 32px;
  --md-sys-shape-corner-extra-extra-large: 48px;
  --md-sys-shape-corner-full: 9999px;

  /* State: 2025 focus indicator is 3dp secondary, 2dp outside */
  --md-sys-state-hover-opacity: 0.08;
  --md-sys-state-focus-opacity: 0.1;
  --md-sys-state-pressed-opacity: 0.1;
  --md-sys-state-dragged-opacity: 0.16;
  --md-sys-state-disabled-container-opacity: 0.12;
  --md-sys-state-disabled-content-opacity: 0.38;
  --md-sys-state-focus-indicator-thickness: 3px;
  --md-sys-state-focus-indicator-offset: 2px;

  /* Elevation: tonal surfaces first, shadows only for floating layers */
  --md-sys-elevation-level0: none;
  --md-sys-elevation-level1: 0 1px 2px 0 rgb(0 0 0 / 0.18), 0 1px 3px 1px rgb(0 0 0 / 0.08);
  --md-sys-elevation-level2: 0 1px 2px 0 rgb(0 0 0 / 0.2), 0 2px 6px 2px rgb(0 0 0 / 0.1);
  --md-sys-elevation-level3: 0 2px 4px 0 rgb(0 0 0 / 0.2), 0 4px 10px 3px rgb(0 0 0 / 0.1);
  --md-sys-elevation-level4: 0 2px 4px 0 rgb(0 0 0 / 0.2), 0 6px 14px 4px rgb(0 0 0 / 0.1);
  --md-sys-elevation-level5: 0 4px 8px 0 rgb(0 0 0 / 0.2), 0 8px 20px 6px rgb(0 0 0 / 0.12);

  /* Legacy durations, for simple fades and state layers */
  --md-sys-motion-duration-short1: 50ms;
  --md-sys-motion-duration-short2: 100ms;
  --md-sys-motion-duration-short3: 150ms;
  --md-sys-motion-duration-short4: 200ms;
  --md-sys-motion-duration-medium1: 250ms;
  --md-sys-motion-duration-medium2: 300ms;
  --md-sys-motion-duration-medium3: 350ms;
  --md-sys-motion-duration-medium4: 400ms;
  --md-sys-motion-duration-long1: 450ms;
  --md-sys-motion-duration-long2: 500ms;
  --md-sys-motion-duration-long3: 550ms;
  --md-sys-motion-duration-long4: 600ms;
  --md-sys-motion-duration-extra-long4: 1000ms;

  /* Spacing: 8dp-based M3 scale */
  --md-sys-space-0: 0;
  --md-sys-space-25: 2px;
  --md-sys-space-50: 4px;
  --md-sys-space-75: 6px;
  --md-sys-space-100: 8px;
  --md-sys-space-125: 10px;
  --md-sys-space-150: 12px;
  --md-sys-space-175: 14px;
  --md-sys-space-200: 16px;
  --md-sys-space-250: 20px;
  --md-sys-space-300: 24px;
  --md-sys-space-400: 32px;
  --md-sys-space-450: 36px;
  --md-sys-space-500: 40px;
  --md-sys-space-600: 48px;
  --md-sys-space-700: 56px;
  --md-sys-space-800: 64px;
  --md-sys-space-900: 72px;

  /* Layout */
  --md-sys-layout-margin-compact: 16px;
  --md-sys-layout-margin-medium: 24px;
  --md-sys-layout-margin-expanded: 32px;
  --md-sys-layout-gap: 16px;
  --md-sys-layout-max-width: 1160px;
  --md-sys-layout-rail-width: 88px;
  --md-sys-layout-top-bar-height: 64px;
  --md-sys-layout-nav-bar-height: 72px;

  /* Safe areas */
  --safe-area-top: env(safe-area-inset-top, 0px);
  --safe-area-right: env(safe-area-inset-right, 0px);
  --safe-area-bottom: env(safe-area-inset-bottom, 0px);
  --safe-area-left: env(safe-area-inset-left, 0px);
}}

{motion}
"""

OUT.write_text(css, encoding="utf-8")
print(f"Wrote {OUT} ({OUT.stat().st_size} bytes)")
print("Light:", {k: light[k] for k in ("primary", "on_primary", "primary_container", "on_primary_container", "secondary_container", "tertiary_container", "surface", "on_surface", "love", "love_container")})
print("Dark: ", {k: dark[k] for k in ("primary", "on_primary", "primary_container", "on_primary_container", "secondary_container", "tertiary_container", "surface", "on_surface", "love", "love_container")})
