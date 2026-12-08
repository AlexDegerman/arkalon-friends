export type FriendStatus = 'pending' | 'accepted' | 'blocked'

export type Friend = {
  coreId: string
  shortId: string
  nickname: string
}

export type FriendRequest = {
  id: string
  from: Friend
  to: Friend
  initiatedBy: string
  createdAt: string
}

export type PresenceStatus = 'online' | 'away' | 'offline'

export type PresenceInfo = {
  status: PresenceStatus
  app: string
  lastSeen: string
}

export type EnrichedFriend = {
  coreId: string
  shortId: string
  nickname: string
  presence: PresenceInfo | null
  mutualApps: string[]
  unreadCount: number
  note: string
}

export type FriendsMeta = {
  limit: number
  count: number
}

export type NoteResult = { success: boolean; error?: string }

export const REPORT_REASONS = [
  'harassment',
  'spam',
  'inappropriate_name',
  'cheating',
  'other'
] as const

export type ReportReason = (typeof REPORT_REASONS)[number]

export type ReportResult = {
  success: boolean
  error?: string
}

export type FriendActions = {
  getFriends: () => Promise<{ friends: EnrichedFriend[]; meta: FriendsMeta }>
  getPending: () => Promise<{
    incoming: FriendRequest[]
    outgoing: FriendRequest[]
  }>
  sendRequest: (
    shortId: string
  ) => Promise<{ success: boolean; error?: string }>
  respondToRequest: (requestId: string, accept: boolean) => Promise<void>
  removeFriend: (coreId: string) => Promise<void>
  cancelRequest: (requestId: string) => Promise<void>
  blockUser: (coreId: string) => Promise<void>
  unblockUser: (coreId: string) => Promise<void>
  getBlocked: () => Promise<Friend[]>
  reportUser: (
    coreId: string,
    reason: ReportReason,
    details: string
  ) => Promise<ReportResult>
  setNote: (coreId: string, note: string) => Promise<NoteResult>
  markRead: (friendCoreId: string, messageId: string) => Promise<void>
  reportPresence: (isInteraction: boolean) => Promise<void>
  getPendingCount: () => Promise<number>
}

export type ChatMessage = {
  id: string
  senderId: string
  body: string
  createdAt: string
}

export type ChatHistory = {
  allowed: boolean
  messages: ChatMessage[]
}

export type ChatSendResult = {
  success: boolean
  error?: string
  message?: ChatMessage
}

export type ChatActions = {
  getMessages: (coreId: string, afterId?: string) => Promise<ChatHistory>
  sendMessage: (coreId: string, body: string) => Promise<ChatSendResult>
}