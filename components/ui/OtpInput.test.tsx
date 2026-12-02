import { fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import OtpInput from './OtpInput'

function Harness({ onComplete, initial = '' }: { onComplete?: (v: string) => void; initial?: string }) {
  const [value, setValue] = useState(initial)
  return (
    <>
      <OtpInput value={value} onChange={setValue} onComplete={onComplete} />
      <output data-testid="value">{value}</output>
    </>
  )
}

const box = (n: number) => screen.getByLabelText(`Digit ${n} of 6`)
const value = () => screen.getByTestId('value').textContent

describe('OtpInput', () => {
  it('fills all six boxes from a paste and reports completion', () => {
    const onComplete = vi.fn()
    render(<Harness onComplete={onComplete} />)
    fireEvent.paste(box(1), { clipboardData: { getData: () => '123456' } })
    expect(value()).toBe('123456')
    expect(onComplete).toHaveBeenCalledWith('123456')
    expect(box(6)).toHaveFocus()
  })

  it('ignores non-digits in a paste and fills from the pasted box onward', () => {
    render(<Harness initial="12" />)
    fireEvent.paste(box(3), { clipboardData: { getData: () => ' 9-8 7 ' } })
    expect(value()).toBe('12987')
    expect((box(3) as HTMLInputElement).value).toBe('9')
    expect((box(5) as HTMLInputElement).value).toBe('7')
    expect(box(6)).toHaveFocus()
  })

  it('a paste into a later box never leaves gaps', () => {
    render(<Harness />)
    fireEvent.paste(box(4), { clipboardData: { getData: () => '55' } })
    expect(value()).toBe('55')
    expect((box(1) as HTMLInputElement).value).toBe('5')
  })

  it('backspace clears the current digit, then moves back and clears the previous one', () => {
    render(<Harness initial="1234" />)
    fireEvent.keyDown(box(4), { key: 'Backspace' })
    expect(value()).toBe('123')
    fireEvent.keyDown(box(4), { key: 'Backspace' })
    expect(value()).toBe('12')
    expect(box(3)).toHaveFocus()
  })

  it('typing a whole code into an already-filled first box replaces every digit', () => {
    render(<Harness initial="1111" />)
    fireEvent.change(box(1), { target: { value: '123456' } })
    expect(value()).toBe('123456')
  })

  it('typing next to an existing digit keeps only the new digit', () => {
    render(<Harness initial="1" />)
    fireEvent.change(box(1), { target: { value: '17' } })
    expect(value()).toBe('7')
  })

  it('typing a digit advances focus', () => {
    render(<Harness />)
    fireEvent.change(box(1), { target: { value: '7' } })
    expect(value()).toBe('7')
    expect(box(2)).toHaveFocus()
  })
})
