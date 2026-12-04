import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { tournamentState } from './Cards'
import { tierProgress } from './CompeteBlocks'
import { FoundingBadge, PlayerName, timeAgo } from './Player'

const base = { status: 'Open', registrationOpen: true, registeredCount: 3, capacity: 8, registrationDeadline: '2030-01-01T00:00:00Z' }

describe('tournamentState', () => {
  it('says what a player can do now', () => {
    expect(tournamentState(base).label).toBe('Registration open')
    expect(tournamentState({ ...base, registrationOpen: false, registeredCount: 8 }).label).toBe('Full')
    expect(tournamentState({ ...base, registrationOpen: false }).label).toBe('Registration closed')
    expect(tournamentState({ ...base, status: 'InProgress' }).label).toBe('In progress')
    expect(tournamentState({ ...base, status: 'Completed' }).label).toBe('Finished')
  })
})

describe('tierProgress', () => {
  it('measures from the current tier floor to the next tier', () => {
    expect(tierProgress('Gravel', 1000, 1100)).toBeCloseTo(90.9, 1)
    expect(tierProgress('CopperShield', 1175, 1250)).toBe(50)
    expect(tierProgress('ArenaKing', 2300, null)).toBe(100)
  })
})

describe('Founding badge', () => {
  it('shows the number in words, not colour alone', () => {
    render(<FoundingBadge number={12} />)
    expect(screen.getByText('Founding #12')).toBeInTheDocument()
  })

  it('appears next to a handle only for Founding Members', () => {
    const { rerender } = render(<PlayerName player={{ handle: 'ada', avatarUrl: null, isFoundingMember: true, foundingNumber: 7 }} />)
    expect(screen.getByRole('link', { name: 'ada' })).toHaveAttribute('href', '/players/ada')
    expect(screen.getByText('Founding #7')).toBeInTheDocument()
    rerender(<PlayerName player={{ handle: 'ada', avatarUrl: null, isFoundingMember: false, foundingNumber: null }} />)
    expect(screen.queryByText(/Founding/)).toBeNull()
  })
})

describe('timeAgo', () => {
  it('formats short ages', () => {
    const now = Date.parse('2026-12-04T12:00:00Z')
    expect(timeAgo('2026-12-04T11:59:30Z', now)).toBe('now')
    expect(timeAgo('2026-12-04T11:55:00Z', now)).toBe('5m')
    expect(timeAgo('2026-12-04T09:00:00Z', now)).toBe('3h')
    expect(timeAgo('2026-12-01T12:00:00Z', now)).toBe('3d')
  })
})
