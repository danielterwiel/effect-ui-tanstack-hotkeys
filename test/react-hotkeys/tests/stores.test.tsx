import { afterEach, describe, expect, it } from 'vitest'
import { act, cleanup, renderHook } from '@testing-library/react'
import { useSelector } from '@tanstack/react-store'
import {
  HotkeyManager,
  KeyStateTracker,
  getHotkeyManager,
  getKeyStateTracker,
} from '@tanstack/hotkeys'

function press(type: 'keydown' | 'keyup', key: string) {
  act(() => {
    document.dispatchEvent(new KeyboardEvent(type, { key, bubbles: true }))
  })
}

afterEach(() => {
  cleanup()
  HotkeyManager.resetInstance()
  KeyStateTracker.resetInstance()
})

describe('stores', () => {
  it('work with useSelector from @tanstack/react-store', () => {
    const { result } = renderHook(() => ({
      count: useSelector(getHotkeyManager().registrations, (s) => s.size),
      held: useSelector(getKeyStateTracker().store, (s) => s.heldKeys),
    }))
    expect(result.current).toEqual({ count: 0, held: [] })
    act(() => {
      getHotkeyManager().register('Mod+K', () => {})
    })
    press('keydown', 'Shift')
    expect(result.current).toEqual({ count: 1, held: ['Shift'] })
  })
})
