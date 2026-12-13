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

export type ActionResult = { success: boolean; error?: string }

export type FriendsSummary = {
  incomingRequests: number
  unreadMessages: number
}

export const REPORT_REASONS = [
  'harassment',
  'spam',
  'inappropriate_name',
  'cheating',
  'other'
] as const

export type ReportReason = (typeof REPORT_REASONS)[number]

// Getters throw on transport failure, mutations return ActionResult,
// markRead and reportPresence never throw
export type FriendActions = {
  getFriends: () => Promise<{
    friends: EnrichedFriend[]
    meta: FriendsMeta
    me?: Friend | null
  }>
  getPending: () => Promise<{
    incoming: FriendRequest[]
    outgoing: FriendRequest[]
  }>
  sendRequest: (query: string) => Promise<ActionResult>
  respondToRequest: (
    requestId: string,
    accept: boolean
  ) => Promise<ActionResult>
  removeFriend: (coreId: string) => Promise<ActionResult>
  cancelRequest: (requestId: string) => Promise<ActionResult>
  blockUser: (coreId: string) => Promise<ActionResult>
  unblockUser: (coreId: string) => Promise<ActionResult>
  getBlocked: () => Promise<Friend[]>
  reportUser: (
    coreId: string,
    reason: ReportReason,
    details: string
  ) => Promise<ActionResult>
  setNote: (coreId: string, note: string) => Promise<ActionResult>
  markRead: (friendCoreId: string, messageId: string) => Promise<void>
  reportPresence: (isInteraction: boolean) => Promise<void>
  getSummary: () => Promise<FriendsSummary>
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
  getMessages: (
    coreId: string,
    afterId?: string,
    beforeId?: string
  ) => Promise<ChatHistory>
  sendMessage: (coreId: string, body: string) => Promise<ChatSendResult>
}