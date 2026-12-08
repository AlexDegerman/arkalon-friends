import type { EnrichedFriend } from './types'

export type FriendGroups = {
  inApp: EnrichedFriend[]
  elsewhere: EnrichedFriend[]
  offline: EnrichedFriend[]
}

function compareNickname(a: EnrichedFriend, b: EnrichedFriend): number {
  return a.nickname.localeCompare(b.nickname, undefined, {
    sensitivity: 'base'
  })
}

function compareUnread(a: EnrichedFriend, b: EnrichedFriend): number {
  return Number(b.unreadCount > 0) - Number(a.unreadCount > 0)
}

function compareOnline(a: EnrichedFriend, b: EnrichedFriend): number {
  return compareUnread(a, b) || compareNickname(a, b)
}

function lastSeenMs(friend: EnrichedFriend): number {
  return friend.presence ? new Date(friend.presence.lastSeen).getTime() : 0
}

function compareOffline(a: EnrichedFriend, b: EnrichedFriend): number {
  return (
    compareUnread(a, b) ||
    lastSeenMs(b) - lastSeenMs(a) ||
    compareNickname(a, b)
  )
}

export function groupFriends(
  friends: EnrichedFriend[],
  app: string
): FriendGroups {
  const inApp: EnrichedFriend[] = []
  const elsewhere: EnrichedFriend[] = []
  const offline: EnrichedFriend[] = []

  for (const friend of friends) {
    const presence = friend.presence
    if (!presence || presence.status === 'offline') offline.push(friend)
    else if (presence.app === app) inApp.push(friend)
    else elsewhere.push(friend)
  }

  return {
    inApp: inApp.sort(compareOnline),
    elsewhere: elsewhere.sort(compareOnline),
    offline: offline.sort(compareOffline)
  }
}
