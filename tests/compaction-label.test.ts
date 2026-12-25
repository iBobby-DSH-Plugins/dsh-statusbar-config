import { describe, expect, it, vi } from 'vitest'
import {
  COMPACTION_LABEL_ATTRIBUTE, COMPACTION_LABEL_PROPERTY, applyCompactionLabels, compactionUsageLabel,
  countsKey, entriesByCounts, labelMarkerButton, markerButtonsIn, shadowedCounts,
} from '../src/client/compaction-label.js'
import type { CompactionUsageEntry } from '../src/client/types.js'
import { COMPACTION_SUMMARY, styles } from '../src/client/styles.js'

const entry: CompactionUsageEntry = {
  seq: 2392, items: 709, tokens: 413_235, inputTokens: 173_311, outputTokens: 2_449,
}

/** Minimal stand-in for one shipped compaction button and its marker icon. */
function marker(summaryText: string, review: Record<string, string> | null = null) {
  const button = {
    closest: (selector: string) => selector === '[data-goal-compaction]' && review
      ? { getAttribute: (name: string) => review[name] ?? null } : null,
    lastElementChild: { textContent: '在侧栏查看摘要' },
    querySelector: (selector: string) => selector === ':scope > span[aria-hidden="true"]:nth-child(3) + span'
      ? { textContent: summaryText } : null,
    setAttribute: vi.fn(),
    removeAttribute: vi.fn(),
    style: { setProperty: vi.fn(), removeProperty: vi.fn() },
  }
  const icon = { closest: () => button }
  const root = { querySelectorAll: () => [icon] } as unknown as ParentNode
  return { root, button }
}

describe('compaction marker label', () => {
  it('formats the summarizer usage as input total → output', () => {
    expect(compactionUsageLabel(entry)).toBe('173K→2.4K tokens')
    expect(compactionUsageLabel({ ...entry, inputTokens: 383, outputTokens: 12 })).toBe('383→12 tokens')
  })

  it('keeps Goal review usage local even when a checkpoint has the same estimated counts', () => {
    const text = 'Compacted 709 history items (~413235 tokens)'
    const usage = { 'data-goal-input-tokens': '2300', 'data-goal-output-tokens': '470' }
    const row = marker(text, usage)
    applyCompactionLabels(row.root, [entry])
    expect(row.button.style.setProperty).toHaveBeenCalledWith(COMPACTION_LABEL_PROPERTY, '"2.3K→470 tokens"')
    for (const invalid of [{}, { ...usage, 'data-goal-input-tokens': '-1' }, { ...usage, 'data-goal-output-tokens': '' }]) {
      const missing = marker(text, invalid)
      applyCompactionLabels(missing.root, [entry])
      expect(missing.button.style.setProperty).not.toHaveBeenCalled()
      expect(missing.button.removeAttribute).toHaveBeenCalledWith(COMPACTION_LABEL_ATTRIBUTE)
    }
  })

  it('reads the printed counts in both shipped locales', () => {
    expect(shadowedCounts('已压缩 709 条历史记录（约 413235 tokens）')).toEqual({ items: 709, tokens: 413_235 })
    expect(shadowedCounts('Compacted 709 history items (~413235 tokens)')).toEqual({ items: 709, tokens: 413_235 })
    expect(shadowedCounts('Compacted 1,024 history items (~12,345 tokens)')).toEqual({ items: 1_024, tokens: 12_345 })
  })

  it('leaves fallback summaries alone', () => {
    expect(shadowedCounts('压缩摘要不可用')).toBeUndefined()
    expect(shadowedCounts('')).toBeUndefined()
    // A summary that printed anything besides the two counts is not matched.
    expect(shadowedCounts('16 items 11309 tokens 3 retries')).toBeUndefined()
  })

  it('marks only the marker whose counts the projection covers', () => {
    const matched = marker('已压缩 709 条历史记录（约 413235 tokens）')
    applyCompactionLabels(matched.root, [entry])
    expect(matched.button.setAttribute).toHaveBeenCalledWith(COMPACTION_LABEL_ATTRIBUTE, 'true')
    expect(matched.button.style.setProperty).toHaveBeenCalledWith(
      COMPACTION_LABEL_PROPERTY, JSON.stringify('173K→2.4K tokens'),
    )

    const unmatched = marker('已压缩 16 条历史记录（约 11309 tokens）')
    applyCompactionLabels(unmatched.root, [entry])
    expect(unmatched.button.setAttribute).not.toHaveBeenCalled()
  })

  it('keys entries by the counts each marker prints', () => {
    expect(countsKey(entry)).toBe('709/413235')
    expect(countsKey(shadowedCounts('已压缩 709 条历史记录（约 413235 tokens）')!)).toBe(countsKey(entry))
  })

  it('ignores the trailing sidebar action and leaves it accessible', () => {
    const { button } = marker('已压缩 709 条历史记录（约 413235 tokens）')
    expect(labelMarkerButton(button as unknown as Element, entriesByCounts([entry]))).toBe(true)
    expect(button.lastElementChild.textContent).toBe('在侧栏查看摘要')
  })

  it('labels a marker through the per-button entry point', () => {
    const covered = marker('已压缩 709 条历史记录（约 413235 tokens）')
    expect(labelMarkerButton(covered.button as unknown as Element, entriesByCounts([entry]))).toBe(true)
    expect(covered.button.setAttribute).toHaveBeenCalledWith(COMPACTION_LABEL_ATTRIBUTE, 'true')

    const uncovered = marker('已压缩 331 条历史记录（约 150611 tokens）')
    expect(labelMarkerButton(uncovered.button as unknown as Element, entriesByCounts([entry]))).toBe(false)
    expect(uncovered.button.setAttribute).not.toHaveBeenCalled()
  })

  it('finds the markers a later transcript mount inserted', () => {
    const button = marker('已压缩 709 条历史记录（约 413235 tokens）').button
    const icon = { closest: () => button }
    const subtree = {
      nodeType: 1,
      matches: () => false,
      querySelector: () => icon,
      querySelectorAll: () => [icon],
    } as unknown as Node
    const iconNode = {
      nodeType: 1,
      matches: () => true,
      closest: () => button,
    } as unknown as Node
    expect(markerButtonsIn([subtree, iconNode])).toEqual([button, button])

    // Text nodes and subtrees without a marker cost nothing.
    const text = { nodeType: 3 } as unknown as Node
    const unrelated = {
      nodeType: 1,
      matches: () => false,
      querySelector: () => null,
    } as unknown as Node
    expect(markerButtonsIn([text, unrelated])).toEqual([])
  })
})


describe('ambiguous and removed compaction usage', () => {
  it('keeps native text when two distinct events have the same printed counts', () => {
    const duplicate = { ...entry, seq: entry.seq + 10, outputTokens: 100 }
    const row = marker('已压缩 709 条历史记录（约 413235 tokens）')
    expect(entriesByCounts([entry, duplicate]).has(countsKey(entry))).toBe(false)
    applyCompactionLabels(row.root, [entry, duplicate])
    expect(row.button.setAttribute).not.toHaveBeenCalled()
    expect(row.button.removeAttribute).toHaveBeenCalledWith(COMPACTION_LABEL_ATTRIBUTE)
  })

  it('releases an existing label when its projection disappears or becomes ambiguous', () => {
    const row = marker('已压缩 709 条历史记录（约 413235 tokens）')
    applyCompactionLabels(row.root, [entry])
    applyCompactionLabels(row.root, [])
    expect(row.button.style.removeProperty).toHaveBeenCalledWith(COMPACTION_LABEL_PROPERTY)
    applyCompactionLabels(row.root, [entry, { ...entry, seq: 5000 }])
    expect(row.button.removeAttribute).toHaveBeenCalledWith(COMPACTION_LABEL_ATTRIBUTE)
  })
})

describe('compaction label stylesheet', () => {
  const marker = '[data-dsc-compaction-label=true]'

  it('draws the label through the shipped summary span, not the marker button', () => {
    expect(styles).toContain(`${marker} > ${COMPACTION_SUMMARY}{font-size:0;line-height:0}`)
    // The label rule restores the font size the collapsing rule removed.
    expect(styles).toContain(`${marker} > ${COMPACTION_SUMMARY}::after{content:var(${COMPACTION_LABEL_PROPERTY});font-size:var(--dsh-content-font-size-secondary,13px);`)
  })

  it('zeros the span line height so the inline label does not sit on a zero-size strut', () => {
    // With only font-size: 0 the span's 24px strut keeps the baseline at its
    // middle and the baseline-aligned ::after is lifted above the title;
    // resetting line-height lets the pseudo's own line height define the line.
    const collapse = styles.match(/\[data-dsc-compaction-label=true\] > span\[aria-hidden="true"\]:nth-child\(3\) \+ span\{([^}]*)\}/)
    expect(collapse?.[1]).toBe('font-size:0;line-height:0')
    const label = styles.match(/\[data-dsc-compaction-label=true\] > span\[aria-hidden="true"\]:nth-child\(3\) \+ span::after\{([^}]*)\}/)
    expect(label?.[1]).toContain('line-height:calc(24px + var(--dsh-content-font-delta,0px))')
  })

  it('keeps the summary span in layout and out of display:none, so its pseudo-element renders', () => {
    expect(styles).not.toContain(`${marker} > ${COMPACTION_SUMMARY}{display:none}`)
  })

  it('generates nothing on the marker button pseudo-elements, which other decorators own', () => {
    // dsh-row-time draws the row clock in the button's ::after; sharing that
    // box silently replaced this label while the clock was installed.
    expect(styles).not.toMatch(/\[data-dsc-compaction-label=true\]::(?:after|before)\s*\{/)
  })
})
