/**
 * Lifecycle and export-contract suite: the HMR-safety test (dispose the
 * contributing fiber, re-query the authoritative tool registry and the
 * commands registry) and the default-export guard (module namespace + Loader
 * unwrap round-trip).
 * @module dsh-score/test/lifecycle.spec
 */

import Loader from '@deepseek-ai/cordis-plugin-loader'
import { describe, expect, it, vi } from 'vitest'
import { FakeCommandsRuntime, mountHarness } from './harness.ts'

async function loadPlugin(): Promise<typeof import('../src/index.ts')> {
  return await import('../src/index.ts')
}

describe('CLI warm-up', () => {
  async function warm(fiber: object) {
    const plugin = await loadPlugin()
    const info = vi.fn()
    const resolveExecutable = vi.fn((bin: string) => {
      if (bin === 'gh') throw new Error('missing gh')
      return Promise.resolve('/fake/npm')
    })
    plugin.apply({
      fiber,
      logger: () => ({ info }),
      get: () => ({ open: async () => ({ close: async () => {} }) }),
      effect: () => {},
      subprocess: { resolveExecutable },
    } as unknown as Parameters<typeof plugin.apply>[0], {})
    return { info, resolveExecutable }
  }

  it('hands Cordis callbacks and locates each CLI once even if one lookup fails', async () => {
    const tasks: Array<() => Promise<void>> = []
    const { info, resolveExecutable } = await warm({
      task(callback: () => Promise<void>) {
        expect(callback).toBeTypeOf('function')
        tasks.push(callback)
      },
    })
    expect(tasks).toHaveLength(2)
    expect(resolveExecutable).not.toHaveBeenCalled()
    await Promise.all(tasks.map(run => run()))
    expect(resolveExecutable.mock.calls).toEqual([['gh'], ['npm']])
    expect(info).toHaveBeenCalledExactlyOnceWith('gh CLI unavailable: Error: missing gh')
  })

  it('warms both CLIs without task support and skips an already aborted fiber', async () => {
    const legacy = await warm({})
    expect(legacy.resolveExecutable.mock.calls).toEqual([['gh'], ['npm']])
    const aborted = await warm({ signal: AbortSignal.abort() })
    expect(aborted.resolveExecutable).not.toHaveBeenCalled()
  })

  it('does not log a failed lookup after the fiber aborts', async () => {
    const controller = new AbortController()
    const tasks: Promise<void>[] = []
    const { info } = await warm({
      signal: controller.signal,
      task(callback: () => Promise<void>) {
        const task = callback()
        tasks.push(task)
        if (tasks.length === 2) controller.abort()
        return task
      },
    })
    expect(tasks).toHaveLength(2)
    await Promise.all(tasks)
    expect(info).not.toHaveBeenCalled()
  })
})

// ---------------------------------------------------------------------------
// C2: the function-plugin namespace must survive Loader unwrapping
// ---------------------------------------------------------------------------

describe('export contract', () => {
  it('carries no default export and Loader unwrap round-trips the namespace', async () => {
    const plugin = await loadPlugin()
    expect('default' in plugin).toBe(false)
    const loader = Object.create(Loader.prototype) as { unwrapExports: (mod: unknown) => unknown }
    const unwrapped = loader.unwrapExports(plugin)
    expect(unwrapped).toBe(plugin)
    expect((unwrapped as { name: string }).name).toBe('dsh-score')
    expect((unwrapped as { inject: string[] }).inject).toEqual(['tools', 'commands', 'subprocess', 'jobs'])
    expect(typeof (unwrapped as { apply: unknown }).apply).toBe('function')
  })
})

// ---------------------------------------------------------------------------
// C1: disposing the contributing fiber removes every registry contribution
// ---------------------------------------------------------------------------

describe('fiber disposal', () => {
  it('removes the score tools and the /score command when the plugin fiber is disposed', async () => {
    const harness = await mountHarness({ plugin: false })
    const plugin = await loadPlugin()
    const fiber = await harness.ctx.plugin(plugin as never, {} as never)
    try {
      expect(harness.ctx.tools.get('score')).toBeDefined()
      expect(harness.ctx.tools.get('score_report')).toBeDefined()
      expect((harness.commands as FakeCommandsRuntime).definitions.has('score')).toBe(true)

      await fiber.dispose()

      expect(harness.ctx.tools.get('score')).toBeUndefined()
      expect(harness.ctx.tools.get('score_report')).toBeUndefined()
      expect((harness.commands as FakeCommandsRuntime).definitions.has('score')).toBe(false)
    } finally {
      await harness.ctx.fiber.dispose()
    }
  })
})
