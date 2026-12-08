import type {
  ActionResult,
  ChatActions,
  ChatHistory,
  ChatSendResult,
  Friend,
  FriendActions,
  FriendsSummary
} from '../types'
import { postHub } from './hubClient'

const FAILURE_MESSAGE = 'Something went wrong. Try again.'
const SIGNED_OUT_MESSAGE = 'You are not signed in.'

class SignedOutError extends Error {}

export type FriendActionsConfig = {
  hubUrl: string
  secret: string
  app: string
  resolveCoreId: () => Promise<string | null>
}

function failureMessage(error: unknown): string {
  return error instanceof SignedOutError ? SIGNED_OUT_MESSAGE : FAILURE_MESSAGE
}

export function createFriendActions(
  config: FriendActionsConfig
): FriendActions & ChatActions {
  const hub = { hubUrl: config.hubUrl, secret: config.secret }

  const query = async <T>(
    path: string,
    body: Record<string, unknown> = {}
  ): Promise<T> => {
    const coreId = await config.resolveCoreId()
    if (!coreId) throw new SignedOutError(SIGNED_OUT_MESSAGE)
    return postHub<T>(hub, path, { ...body, coreId })
  }

  const mutate = async (
    path: string,
    body: Record<string, unknown> = {}
  ): Promise<ActionResult> => {
    try {
      const result = await query<ActionResult>(path, body)
      return result.success
        ? { success: true }
        : { success: false, error: result.error ?? FAILURE_MESSAGE }
    } catch (error) {
      return { success: false, error: failureMessage(error) }
    }
  }

  return {
    getFriends: () =>
      query<Awaited<ReturnType<FriendActions['getFriends']>>>(
        '/api/friends/list',
        { enrich: true }
      ),

    getPending: () =>
      query<Awaited<ReturnType<FriendActions['getPending']>>>(
        '/api/friends/pending'
      ),

    getBlocked: async () => {
      const result = await query<{ blocked: Friend[] }>('/api/friends/blocked')
      return result.blocked
    },

    getSummary: () => query<FriendsSummary>('/api/friends/summary'),

    sendRequest: (shortId) => mutate('/api/friends/request', { shortId }),

    respondToRequest: (requestId, accept) =>
      mutate('/api/friends/respond', { requestId, accept }),

    removeFriend: (coreId) =>
      mutate('/api/friends/remove', { targetCoreId: coreId }),

    cancelRequest: (requestId) => mutate('/api/friends/cancel', { requestId }),

    blockUser: (coreId) =>
      mutate('/api/friends/block', { targetCoreId: coreId }),

    unblockUser: (coreId) =>
      mutate('/api/friends/unblock', { targetCoreId: coreId }),

    reportUser: (coreId, reason, details) =>
      mutate('/api/friends/report', {
        targetCoreId: coreId,
        reason,
        details,
        source: config.app
      }),

    setNote: (coreId, note) =>
      mutate('/api/friends/note/set', { targetCoreId: coreId, note }),

    markRead: async (friendCoreId, messageId) => {
      try {
        await query('/api/friends/read', {
          targetCoreId: friendCoreId,
          messageId
        })
      } catch {}
    },

    reportPresence: async (isInteraction) => {
      try {
        await query('/api/friends/presence/heartbeat', {
          app: config.app,
          isInteraction
        })
      } catch {}
    },

    getMessages: (coreId, afterId, beforeId) =>
      query<ChatHistory>('/api/messages/history', {
        targetCoreId: coreId,
        afterId,
        beforeId
      }),

    sendMessage: async (coreId, body) => {
      try {
        const result = await query<ChatSendResult>('/api/messages/send', {
          targetCoreId: coreId,
          body
        })
        return result.success
          ? { success: true, message: result.message }
          : { success: false, error: result.error ?? FAILURE_MESSAGE }
      } catch (error) {
        return { success: false, error: failureMessage(error) }
      }
    }
  }
}
