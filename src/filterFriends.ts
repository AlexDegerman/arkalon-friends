import type { EnrichedFriend } from './types'

export const FILTER_MIN_FRIENDS = 8

export function filterFriends(
  friends: EnrichedFriend[],
  query: string
): EnrichedFriend[] {
  const needle = query.trim().toLowerCase()
  if (!needle) return friends

  return friends.filter(
    (friend) =>
      friend.nickname.toLowerCase().includes(needle) ||
      friend.shortId.toLowerCase().includes(needle) ||
      (friend.note ?? '').toLowerCase().includes(needle)
  )
}
