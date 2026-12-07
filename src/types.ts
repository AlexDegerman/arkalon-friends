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
}
