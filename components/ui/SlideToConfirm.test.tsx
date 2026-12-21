import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Toggle reduced motion per test; everything else in framer-motion stays real.
const motion = vi.hoisted(() => ({ reduced: false }))
vi.mock('framer-motion', async importOriginal => ({
  ...(await importOriginal<typeof import('framer-motion')>()),
  useReducedMotion: () => motion.reduced,
}))

import SlideToConfirm, { slideProgress, tapAgainLabel } from './SlideToConfirm'

const LABEL = 'Slide to withdraw ₦300,000'
const TRACK = 358 // track width at a 390px viewport (16px gutters)

function track() {
  const el = screen.getByRole('button', { name: /slide to withdraw/i })
  vi.spyOn(el, 'getBoundingClientRect').mockReturnValue({ width: TRACK, height: 60, top: 0, left: 0, right: TRACK, bottom: 60, x: 0, y: 0, toJSON: () => ({}) })
  return el
}

function drag(el: HTMLElement, toX: number) {
  fireEvent.pointerDown(el, { clientX: 0, pointerId: 1 })
  fireEvent.pointerMove(el, { clientX: toX, pointerId: 1 })
  fireEvent.pointerUp(el, { clientX: toX, pointerId: 1 })
}

describe('slideProgress', () => {
  it('clamps to 0..1 over the travel left after the knob', () => {
    const travel = TRACK - 52 - 8
    expect(slideProgress(-20, TRACK)).toBe(0)
    expect(slideProgress(travel / 2, TRACK)).toBeCloseTo(0.5)
    expect(slideProgress(travel, TRACK)).toBe(1)
    expect(slideProgress(travel + 100, TRACK)).toBe(1)
  })
})

describe('SlideToConfirm (drag)', () => {
  beforeEach(() => { motion.reduced = false })

  it('confirms only on a full slide', () => {
    const onConfirm = vi.fn()
    render(<SlideToConfirm label={LABEL} onConfirm={onConfirm} />)
    const el = track()

    drag(el, 200) // most of the way, not all
    expect(onConfirm).not.toHaveBeenCalled()
    expect(el).toHaveAttribute('data-progress', '0.00')

    drag(el, TRACK)
    expect(onConfirm).toHaveBeenCalledTimes(1)
    expect(el).toHaveAttribute('data-confirmed', 'true')
  })

  it('does not confirm when disabled', () => {
    const onConfirm = vi.fn()
    render(<SlideToConfirm label={LABEL} onConfirm={onConfirm} disabled />)
    drag(track(), TRACK)
    expect(onConfirm).not.toHaveBeenCalled()
  })
})

describe('SlideToConfirm (keyboard fallback)', () => {
  beforeEach(() => { motion.reduced = false; vi.useFakeTimers() })
  afterEach(() => vi.useRealTimers())

  it('confirms after Enter is held for the hold time', () => {
    const onConfirm = vi.fn()
    render(<SlideToConfirm label={LABEL} onConfirm={onConfirm} holdMs={800} />)
    const el = track()
    el.focus()
    fireEvent.keyDown(el, { key: 'Enter' })
    act(() => { vi.advanceTimersByTime(799) })
    expect(onConfirm).not.toHaveBeenCalled()
    act(() => { vi.advanceTimersByTime(1) })
    expect(onConfirm).toHaveBeenCalledTimes(1)
  })

  it('cancels when Enter is released early', () => {
    const onConfirm = vi.fn()
    render(<SlideToConfirm label={LABEL} onConfirm={onConfirm} holdMs={800} />)
    const el = track()
    fireEvent.keyDown(el, { key: 'Enter' })
    act(() => { vi.advanceTimersByTime(400) })
    fireEvent.keyUp(el, { key: 'Enter' })
    act(() => { vi.advanceTimersByTime(1000) })
    expect(onConfirm).not.toHaveBeenCalled()
  })
})

describe('SlideToConfirm (reduced motion: two-step confirm)', () => {
  beforeEach(() => { motion.reduced = true; vi.useFakeTimers() })
  afterEach(() => vi.useRealTimers())

  const button = () => screen.getByRole('button')

  it('builds the second-tap prompt from the label', () => {
    expect(tapAgainLabel(LABEL)).toBe('Tap again to withdraw ₦300,000')
    expect(tapAgainLabel('Pay entry fee')).toBe('Tap again to Pay entry fee')
  })

  it('a single tap does not confirm', () => {
    const onConfirm = vi.fn()
    render(<SlideToConfirm label={LABEL} onConfirm={onConfirm} />)
    fireEvent.click(button())
    expect(onConfirm).not.toHaveBeenCalled()
    expect(button()).toHaveTextContent('Tap again to withdraw ₦300,000')
  })

  it('two taps within 5 seconds confirm once', () => {
    const onConfirm = vi.fn()
    render(<SlideToConfirm label={LABEL} onConfirm={onConfirm} />)
    fireEvent.click(button())
    act(() => { vi.advanceTimersByTime(4999) })
    fireEvent.click(button())
    expect(onConfirm).toHaveBeenCalledTimes(1)
    expect(button()).toHaveTextContent('Confirmed')
    fireEvent.click(button())
    expect(onConfirm).toHaveBeenCalledTimes(1)
  })

  it('resets after 5 seconds so a late second tap only re-arms', () => {
    const onConfirm = vi.fn()
    render(<SlideToConfirm label={LABEL} onConfirm={onConfirm} />)
    fireEvent.click(button())
    act(() => { vi.advanceTimersByTime(5000) })
    expect(button()).toHaveTextContent(LABEL)
    expect(button()).not.toHaveAttribute('data-armed')

    fireEvent.click(button())
    expect(onConfirm).not.toHaveBeenCalled()
    expect(button()).toHaveTextContent('Tap again to withdraw ₦300,000')
  })
})
