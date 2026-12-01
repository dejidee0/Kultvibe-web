import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import Button from './Button'

describe('Button', () => {
  it('renders its label and handles clicks', () => {
    const onClick = vi.fn()
    render(<Button onClick={onClick}>Enter tournament</Button>)
    fireEvent.click(screen.getByRole('button', { name: 'Enter tournament' }))
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('is disabled, busy and announces the loading label while loading', () => {
    const onClick = vi.fn()
    render(<Button loading loadingLabel="Saving" onClick={onClick}>Save</Button>)
    const button = screen.getByRole('button')
    expect(button).toBeDisabled()
    expect(button).toHaveAttribute('aria-busy', 'true')
    expect(button).toHaveAccessibleName('Saving')
    fireEvent.click(button)
    expect(onClick).not.toHaveBeenCalled()
  })

  it('drops the arena cut when the primary button is disabled', () => {
    const { rerender } = render(<Button>Go</Button>)
    expect(screen.getByRole('button').className).toContain('ink-arena-cut')
    rerender(<Button disabled>Go</Button>)
    expect(screen.getByRole('button').className).not.toContain('ink-arena-cut')
  })
})
