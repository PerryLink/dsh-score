/**
 * Shared test harness: REAL Cordis `Context`, REAL `SessionStore`/`Session`,
 * REAL `ToolRuntime`, REAL `LocalJobRegistry`, REAL `Storage` hub + `DomainFacility`
 * from the `0.2.3-alpha.4` devDeps — plus a scriptable subprocess provider (a subclass
 * of the REAL `SubprocessRuntime`), a memory storage backend, a structural
 * commands registry, and a structurally complete fake agent. The `gh`/`npm`
 * process work is scripted data; the plugin contract, tool pipeline, job
 * lifecycle, and durable domain all run for real.
 *
 * @module dsh-score/test/harness
 */

import { Context } from '@deepseek-ai/cordis'
import type { Agent } from '@deepseek-ai/dsh-agent'
import AgentRegistry from '@deepseek-ai/dsh-agent'
import LocalJobRegistry from '@deepseek-ai/dsh-jobs-local'
import { buildSessionHeader, checkSessionLog, SessionId, type Session } from '@deepseek-ai/dsh-session'
import { ArraySessionData } from '@deepseek-ai/dsh-session-data'
import PersistedSessionDataService from '@deepseek-ai/dsh-session-data-persisted'
import SessionProjectionRegistry from '@deepseek-ai/dsh-session-projection'
import SessionStore from '@deepseek-ai/dsh-session-store'
import Storage from '@deepseek-ai/dsh-storage'
import { DomainFacility } from '@deepseek-ai/dsh-storage-domain'
import {
  SubprocessRuntime,
  type SubprocessCollectedOutputs,
  type SubprocessHandle,
  type SubprocessOutcome,
  type SubprocessOutputReader,
  type SubprocessSpawnSpec,
} from '@deepseek-ai/dsh-subprocess'
import LocalSubprocessRuntime from '@deepseek-ai/dsh-subprocess-local'
import ToolRuntime from '@deepseek-ai/dsh-tools'
import * as NativeToolRegistry from '@deepseek-ai/dsh-tool-registry-native'
import type { CommandDefinition, CommandDescriptor } from '@deepseek-ai/dsh-commands'
import { MemoryStorageBackend } from './helpers/memory-backend.ts'

/** One scripted process outcome, popped per spawn in order. */
export interface ScriptedSpawn {
  stdout?: string
  stderr?: string
  exitCode?: number
  /** Never settle `done` — the caller's timeout/terminate path owns the outcome. */
  hang?: boolean
}

/** A subprocess provider whose spawns answer from scripted stdout/exit facts. */
export class FakeSubprocessRuntime extends SubprocessRuntime {
  scripts: ScriptedSpawn[] = []
  spawns: SubprocessSpawnSpec[] = []
  terminated: number[] = []

  constructor(ctx: Context, scripts: ScriptedSpawn[] = []) {
    super(ctx)
    this.scripts = [...scripts]
  }

  resolveExecutable(command: string): Promise<string> {
    return Promise.resolve(`C:\\Fake\\${command}.exe`)
  }

  async terminalEnvironment(): Promise<{ platform: 'windows' }> {
    return { platform: 'windows' }
  }

  spawn(spec: SubprocessSpawnSpec): SubprocessHandle {
    this.spawns.push(spec)
    const script = this.scripts.shift() ?? {}
    if (spec.signal?.aborted) {
      throw new Error(`aborted before spawn: ${String(spec.signal.reason ?? 'aborted')}`)
    }
    const stdout = script.stdout ?? ''
    const stderr = script.stderr ?? ''
    const exitCode = script.exitCode ?? 0
    const readerOf = (text: string): SubprocessOutputReader => ({
      readFrom: fromByte => ({ text: text.slice(fromByte), nextOffset: text.length, lossy: false }),
    })
    const collected: SubprocessCollectedOutputs = {
      stdout: readerOf(stdout),
      stderr: readerOf(stderr),
    }
    const outcome: SubprocessOutcome = { exitCode, signal: null }
    let settleDone: (outcome: SubprocessOutcome) => void = () => {}
    const done = script.hang === true
      ? new Promise<SubprocessOutcome>(resolve => { settleDone = resolve })
      : Promise.resolve(outcome)
    const onAbort = (): void => { terminate() }
    spec.signal?.addEventListener('abort', onAbort, { once: true })
    const terminate = (): void => {
      this.terminated.push(7777)
      settleDone({ exitCode: null, signal: 'SIGTERM' })
    }
    const handle = {
      stdin: undefined,
      stdout: undefined,
      stderr: undefined,
      control: undefined,
      collected,
      done,
      terminate,
      waitForExit: async () => true,
    }
    return handle
  }

  spawnTerminal(): never {
    throw new Error('not used by tests')
  }
}

/** Structural commands registry: records registrations and dispatches handlers. */
export class FakeCommandsRuntime {
  readonly definitions = new Map<string, CommandDefinition>()
  readonly registered: string[] = []

  register(definition: CommandDefinition): () => void {
    this.definitions.set(definition.name, definition)
    this.registered.push(definition.name)
    return () => { this.definitions.delete(definition.name) }
  }

  list(): CommandDescriptor[] {
    return [...this.definitions.values()].map(def => ({
      name: def.name,
      description: def.description,
      ...def.input === undefined ? {} : { input: def.input },
    }))
  }
}

/** Build a structurally complete fake agent over a real session. */
export function makeAgent(session: Session, scopeCtx: Context): Agent {
  const rejectInboxMutation = (): never => {
    throw new Error('this test Agent does not support Inbox mutations')
  }
  const fake = {
    id: session.id,
    options: { provider: 'deepseek', model: 'demo-model' },
    session,
    inbox: {
      nextTurn: [],
      nextStep: [],
      clear: rejectInboxMutation,
      append: rejectInboxMutation,
      prepend: rejectInboxMutation,
      replace: rejectInboxMutation,
      remove: rejectInboxMutation,
      splice: rejectInboxMutation,
    },
    status: 'idle' as const,
    ctx: scopeCtx,
    send: () => undefined,
    followup: () => undefined,
    steer: () => ({ outcome: Promise.resolve({ status: 'rejected' as const }) }),
    inject: () => undefined,
    cancel: () => undefined,
    runMaintenance: async <T>(task: (signal: AbortSignal) => Promise<T>) => task(new AbortController().signal),
    whenIdle: async () => undefined,
  }
  return fake as unknown as Agent
}

/** Harness assembly options. */
export interface HarnessOptions {
  /** Raw plugin config. */
  config?: Record<string, unknown>
  /** Scripted subprocess outcomes. */
  scripts?: ScriptedSpawn[]
  /** Mount the real jobs registry (default true). */
  jobs?: boolean
  /** Mount the storage/domain stack (default true). */
  storage?: boolean
  /** Mount the structural commands registry (default true). */
  commands?: boolean
  /** Mount the plugin under test (default true). */
  plugin?: boolean
  /** Use the REAL local subprocess provider instead of the scripted fake (default false). */
  localSubprocess?: boolean
}

/** Everything a mounted harness hands back to a test. */
export interface Harness {
  readonly ctx: Context
  readonly session: Session
  readonly agent: Agent
  readonly subprocess: SubprocessRuntime
  readonly commands: FakeCommandsRuntime
  readonly backend: MemoryStorageBackend
}

/**
 * Create the harness Session on the mounted store.
 *
 * Alpha.4 removed `ctx.sessions.create`; the supported synchronous test path is
 * array-backed SessionData handed to `ctx.sessions.prepare`, followed by the
 * fiber-owned enter/announce pair. 0.3 array data binds the `sessionData`
 * service that creates it, so the base mounts a provider first.
 */
function createLiveSession(ctx: Context, id: SessionId): Session {
  const sessionData = ctx.get('sessionData')
  if (sessionData === undefined) throw new Error('harness: createLiveSession requires the sessionData service (mount PersistedSessionDataService first)')
  const data = new ArraySessionData(checkSessionLog(id, buildSessionHeader(id), undefined, undefined, 'snapshot'), sessionData)
  const session = ctx.sessions.prepare(data, { mode: 'create' })
  ctx.effect(function* () {
    yield ctx.sessions.enter(session)
    ctx.sessions.announce(session)
  }, 'dsh-score/test: createLiveSession')
  return session
}

/**
 * Mount real session/tools/jobs/storage services, scripted subprocess and
 * commands providers, and this plugin.
 *
 * @param options - assembly options.
 * @returns the mounted harness.
 */
export async function mountHarness(options: HarnessOptions = {}): Promise<Harness> {
  const ctx = new Context()
  await ctx.plugin(SessionStore)
  // 0.3: array data binds the creating `sessionData` service and the
  // projection registry (hence AgentRegistry) injects it; mount it first.
  await ctx.plugin(PersistedSessionDataService)
  const session = createLiveSession(ctx, SessionId('dsh-score-harness'))
  session.append('turn/start', { turn: 1 })
  ctx.provide('systemPrompt', { tools: () => () => undefined, section: () => () => undefined } as never)
  await ctx.plugin(ToolRuntime)
  // 0.2.3-alpha.4 removed the injected tool executor: tools execute through a
  // root registry, and the deployment default is the native registry plugin.
  await ctx.plugin(NativeToolRegistry)

  if (options.jobs !== false) {
    // AgentRegistry statically injects `sessionProjections`; mount that
    // registry first. rc.4 replaced `register()` with `enter()` + `announce()`;
    // the harness enters the fake agent below so jobs can resolve its owner.
    await ctx.plugin(SessionProjectionRegistry)
    await ctx.plugin(AgentRegistry)
    await ctx.plugin(LocalJobRegistry)
    ctx.jobs.attachController('test-harness')
  }

  const backend = new MemoryStorageBackend()
  if (options.storage !== false) {
    await ctx.plugin(Storage)
    ctx.storage.backend.register('memory', backend)
    const facility = new DomainFacility(ctx, { backend: 'memory', routes: {} })
    ctx.storage.mount('domain', facility)
    ctx.provide('storageDomain', facility)
  }

  const subprocess = options.localSubprocess === true ? new LocalSubprocessRuntime(ctx) : new FakeSubprocessRuntime(ctx, options.scripts ?? [])
  const commands = new FakeCommandsRuntime()
  if (options.commands !== false) ctx.provide('commands', commands)

  if (options.plugin !== false) {
    const plugin = await import('../src/index.ts')
    await ctx.plugin(plugin as unknown as import('@deepseek-ai/cordis').Plugin, options.config ?? {})
  }

  const agentCtx = ctx.plugin(() => {}).ctx
  const agent = makeAgent(session, agentCtx)
  if (options.jobs !== false) ctx.agents.enter(agent)
  return { ctx, session, agent, subprocess, commands, backend }
}
