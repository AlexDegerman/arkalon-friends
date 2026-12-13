import type {
  ActionResult,
  ChatActions,
  ChatHistory,
  ChatSendResult,
  EnrichedFriend,
  Friend,
  FriendActions,
  FriendRequest,
  FriendsMeta,
  FriendsSummary
} from '../types'
import { postHub } from './hubClient'

const FAILURE_MESSAGE = 'Something went wrong. Try again.'
const NETWORK_ERROR = 'Could not reach the network. Try again.'
const SIGNED_OUT_MESSAGE = 'Not signed in.'

type FriendsResult = {
  friends: EnrichedFriend[]
  meta: FriendsMeta
  me?: Friend | null
}
type PendingResult = { incoming: FriendRequest[]; outgoing: FriendRequest[] }

export type FriendActionsConfig = {
  hubUrl: string
  secret: string
  app: string
  // Must read the validated session, never client input, the hub trusts this coreId
  resolveCoreId: () => Promise<string | null>
}

export function createFriendActions(
  config: FriendActionsConfig
): FriendActions & ChatActions {
  const hub = { hubUrl: config.hubUrl, secret: config.secret }

  // Signed-out callers get the fallback and never reach the hub
  const read = async <T>(
    path: string,
    fallback: T,
    body: Record<string, unknown> = {}
  ): Promise<T> => {
    const coreId = await config.resolveCoreId()
    if (!coreId) return fallback
    return postHub<T>(hub, path, { ...body, coreId })
  }

  const mutate = async (
    path: string,
    body: Record<string, unknown> = {}
  ): Promise<ActionResult> => {
    try {
      const coreId = await config.resolveCoreId()
      if (!coreId) return { success: false, error: SIGNED_OUT_MESSAGE }
      const result = await postHub<ActionResult>(hub, path, {
        ...body,
        coreId
      })
      return result.success
        ? { success: true }
        : { success: false, error: result.error ?? FAILURE_MESSAGE }
    } catch {
      return { success: false, error: NETWORK_ERROR }
    }
  }

  const fire = async (
    path: string,
    body: Record<string, unknown>
  ): Promise<void> => {
    try {
      const coreId = await config.resolveCoreId()
      if (!coreId) return
      await postHub(hub, path, { ...body, coreId })
    } catch {}
  }

  return {
    getFriends: () =>
      read<FriendsResult>(
        '/api/friends/list',
        { friends: [], meta: { limit: 0, count: 0 } },
        { enrich: true, app: config.app }
      ),

    getPending: () =>
      read<PendingResult>('/api/friends/pending', {
        incoming: [],
        outgoing: []
      }),

    getBlocked: () => read<Friend[]>('/api/friends/blocked', []),

    getSummary: () =>
      read<FriendsSummary>('/api/friends/summary', {
        incomingRequests: 0,
        unreadMessages: 0
      }),

    sendRequest: (query) => mutate('/api/friends/request', { query }),

    respondToRequest: (requestId, accept) =>
      mutate('/api/friends/respond', { requestId, accept }),

    removeFriend: (coreId) =>
      mutate('/api/friends/remove', { otherCoreId: coreId }),

    cancelRequest: (requestId) => mutate('/api/friends/cancel', { requestId }),

    blockUser: (coreId) =>
      mutate('/api/friends/block', { otherCoreId: coreId }),

    unblockUser: (coreId) =>
      mutate('/api/friends/unblock', { otherCoreId: coreId }),

    reportUser: (coreId, reason, details) =>
      mutate('/api/friends/report', {
        reportedCoreId: coreId,
        reason,
        details,
        source: config.app
      }),

    setNote: (coreId, note) =>
      mutate('/api/friends/note/set', { friendCoreId: coreId, note }),

    markRead: (friendCoreId, messageId) =>
      fire('/api/friends/read', { friendCoreId, messageId }),

    reportPresence: (isInteraction) =>
      fire('/api/friends/presence/heartbeat', {
        app: config.app,
        isInteraction
      }),

    getMessages: (coreId, afterId, beforeId) =>
      read<ChatHistory>(
        '/api/messages/history',
        { allowed: false, messages: [] },
        { otherCoreId: coreId, afterId, beforeId }
      ),

    sendMessage: async (coreId, body) => {
      try {
        const me = await config.resolveCoreId()
        if (!me) return { success: false, error: SIGNED_OUT_MESSAGE }
        const result = await postHub<ChatSendResult>(
          hub,
          '/api/messages/send',
          { coreId: me, otherCoreId: coreId, body }
        )
        return result.success
          ? { success: true, message: result.message }
          : { success: false, error: result.error ?? FAILURE_MESSAGE }
      } catch {
        return { success: false, error: NETWORK_ERROR }
      }
    }
  }
}
