# Arkalon Friends

A shared friend list UI package for the Arkalon ecosystem, installed as `@alexdegerman/arkalonfriends` via GitHub Packages. It gives every app the same friend list, chat and moderation features with a single import, while the Network hub owns all friend data and logic.

**Part of:** [Arkalon Network](https://network.rpsleague.fi/?utm_source=github)

<p align="center">
  <img src="./assets/friends-short.gif" width="640" alt="Two players chatting across two Arkalon apps" />
  <br />
  <a href="https://network.rpsleague.fi/friends-long.mp4">Watch the full flow: add, accept and chat</a>
</p>

## At a glance

| | |
| --- | --- |
| Role | Solo creator: design, direction, testing, deployment and operations. The code is LLM generated. |
| Stack | React 19, TypeScript, Tailwind CSS v4, tsup |
| Package | `@alexdegerman/arkalonfriends` on GitHub Packages (npm), CJS + ESM with TypeScript declarations |
| Architecture | UI components live in this package. Friend data, logic and all mutations run on the Network hub through secret-protected internal APIs. Satellite apps pass Server Actions as props. |
| Status | In active development, rolling out across the Arkalon apps |
| AI use | Code is LLM generated, described in How this was built |

---

## What it does

One install gives any Arkalon app a full friend system. The package exports themed React components that handle the interface, while the Network hub owns the data and enforces every rule server-side.

| Feature | What it is |
| --- | --- |
| Own profile | Your name, Short ID with a copy button and status at the top of the list |
| Friend list | Friends grouped by where they are online, with a filter for larger lists |
| Add friend | Collapsible form, add by Short ID or nickname |
| Friend requests | Requests view with accept, decline and cancel, a banner when requests are waiting, mutual-request auto-accept |
| Unfriend | Remove a friend with confirmation |
| Block and unblock | Blocks are invisible to the blocked player, managed from a dedicated Blocked view |
| Report | Reason selector (harassment, spam, inappropriate name, cheating, other) with optional details, rate limited server-side |
| Private chat | Friends-only messaging with day separators, grouped messages and older messages on demand |
| Presence | Online, away or offline per friend, shown by shape as well as color, with the app they are in or when they were last seen |
| Mutual apps | Badges for the Arkalon apps both players use |
| Unread messages | Count on the friend row, cleared by opening the chat |
| Friend limit | Current friend count against the limit |
| Friend notes | Private note per friend |
| Summary | Request and unread counts for a navigation badge |
| Layouts | Split pane on wide containers, stacked on narrow ones, and a slide-in drawer variant |
| Live updates | The list and chat stay fresh through polling that pauses while the tab is hidden |

---

## Architecture

```mermaid
graph TD
    App([Satellite App])
    Package[@alexdegerman/arkalonfriends]
    Hub[Arkalon Network Hub]
    DB[(PostgreSQL 17)]

    App -->|Server Actions as props| Package
    App -->|Internal API| Hub
    Hub <-->|Friend data| DB
    Package -->|Renders UI| App
```

Design decisions:

- **UI in a package, logic on the hub.** Components render in each app. Every mutation goes through the Network hub, so friend data has one source of truth and satellites never store friend data themselves.
- **Server Actions as props.** Next.js Server Actions cannot be exported from npm packages, so the package accepts action functions as props. This keeps the package framework-portable and lets each satellite define its own error handling.
- **Consistent error handling.** Failed loads show a retry state and failed actions show an inline message, so a network problem never breaks the list.
- **Container-driven layout.** The list and the chat respond to the width of their container, not the screen, so the same component works as a page and as a drawer.
- **Shared theme tokens.** The package uses the ecosystem's shared theme tokens, so it matches each app without any configuration.
- **No container, no database.** The package adds no infrastructure of its own.

---

## Theming

The package reads the shared theme tokens of the host app. Accent and away colors have built-in fallbacks, so it renders correctly in any host.

---

## Package structure

| Export | What it is |
| --- | --- |
| `FriendList` | Main component, takes the current app slug and an optional page or drawer variant |
| `FriendsDrawer` | Slide-in panel that renders the friend list |
| `FriendRequestCard` | Incoming and outgoing request card with accept, decline, cancel and menu actions |
| `ChatWindow` | Polling chat view between two friends |
| `FriendActions` | TypeScript interface for the friend Server Actions a satellite provides |
| `ChatActions` | TypeScript interface for the chat Server Actions (optional, hides chat when omitted) |
| `ActionResult`, `FriendsSummary` | Result and summary types |
| `REPORT_REASONS` | Const array of valid report reason strings |
| `usePresenceHeartbeat` | Hook that reports presence from an app layout, shared with the friend list so only one heartbeat runs |
| `useFriendsSummary` | Hook for a navigation badge, shared with the friend list so only one poller runs |

---

## The Arkalon ecosystem

Arkalon Friends is a shared package within the Arkalon ecosystem. The ecosystem has four apps in production plus shared packages. It is a hub-and-satellite design: one identity hub and portal, plus independent apps that each run in their own container with their own isolated database.

| App | Link | What it is |
| --- | --- | --- |
| Arkalon Network | [network.rpsleague.fi](https://network.rpsleague.fi) | Central hub: identity, directory, Arkalon AI, feedback, friend data |
| RPS League | [rpsleague.fi](https://rpsleague.fi/) | Live-service Rock Paper Scissors prediction arena |
| Arkalon Daily | [daily.rpsleague.fi](https://daily.rpsleague.fi) | Five daily cognitive puzzles with streaks and leaderboards |
| Arkalon Laboratories | [labs.rpsleague.fi](https://labs.rpsleague.fi) | Sci-fi incremental management game with nested prestige |

---

## How this was built

Arkalon Friends was designed and directed by me, and all of its code is generated by LLMs. It is part of a year of continuous work on the Arkalon ecosystem, with four apps now live in production.

AI use, stated plainly:

- **Code:** all of it is LLM generated.
- **Tools:** several LLMs were used across the project.

What is mine: the design, the direction of every change, the testing, the deployment and the ongoing operation.

---

Copyright (c) 2026 Alex Degerman. All Rights Reserved.

Arkalon Friends and all associated source code, assets, systems, and files are proprietary.

Unauthorized copying, modification, distribution, public hosting, sublicensing, or use of this software, in whole or in part, is strictly prohibited without prior written permission from the copyright holder.

One of four apps in production in the [Arkalon ecosystem](https://network.rpsleague.fi): Arkalon Network, RPS League, Arkalon Daily and Arkalon Laboratories.