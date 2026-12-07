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
  getFriends: () => Promise<Friend[]>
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