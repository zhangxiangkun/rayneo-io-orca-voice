export type HudFontPreset = 'small' | 'medium' | 'large'

export interface HudFontConfig {
  readonly fontSize: number
  readonly maxLines: number
  readonly unitsPerLine: number
  readonly shortLabel: string
}

export const HUD_FONT_ORDER: readonly HudFontPreset[] = ['small', 'medium', 'large']

export const HUD_FONT_PRESETS: Record<HudFontPreset, HudFontConfig> = {
  small: {
    fontSize: 15,
    maxLines: 7,
    unitsPerLine: 64,
    shortLabel: '小字',
  },
  medium: {
    fontSize: 18,
    maxLines: 6,
    unitsPerLine: 52,
    shortLabel: '中字',
  },
  large: {
    fontSize: 22,
    maxLines: 5,
    unitsPerLine: 42,
    shortLabel: '大字',
  },
}

function charUnits(code: number): number {
  if (code <= 0x7f) return 1
  if (code >= 0x2000 && code <= 0x206f) return 1
  return 2
}

export function paginateHudText(rawText: string, preset: HudFontPreset): string[] {
  const cfg = HUD_FONT_PRESETS[preset]
  const normalized = rawText.replace(/\r\n?/g, '\n').trim()
  if (!normalized) return ['']

  const lines: string[] = []
  const paragraphs = normalized.split('\n')
  for (const para of paragraphs) {
    if (!para) {
      lines.push('')
      continue
    }
    let current = ''
    let units = 0
    for (const ch of para) {
      const w = charUnits(ch.charCodeAt(0))
      if (units + w > cfg.unitsPerLine && current.length > 0) {
        lines.push(current)
        current = ch
        units = w
      } else {
        current += ch
        units += w
      }
    }
    if (current.length > 0) {
      lines.push(current)
    }
  }

  const pages: string[] = []
  for (let i = 0; i < lines.length; i += cfg.maxLines) {
    pages.push(lines.slice(i, i + cfg.maxLines).join('\n'))
  }
  return pages.length > 0 ? pages : ['']
}
