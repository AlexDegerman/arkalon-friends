import type { ActionResult } from './types'

const NETWORK_ERROR = 'Could not reach the network. Try again.'

export async function runAction(
  action: () => Promise<ActionResult>
): Promise<ActionResult> {
  try {
    const result = await action()
    return typeof result?.success === 'boolean'
      ? result
      : { success: false, error: NETWORK_ERROR }
  } catch {
    return { success: false, error: NETWORK_ERROR }
  }
}
