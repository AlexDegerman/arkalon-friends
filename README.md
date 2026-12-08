# Arkalon Friends

A shared friend list UI package for the Arkalon ecosystem, installed as `@alexdegerman/arkalonfriends` via GitHub Packages. It gives every app the same friend list, chat and moderation features with a single import, while the Network hub owns all friend data and logic.

**Part of:** [Arkalon Network](https://network.rpsleague.fi)

## At a glance

| | |
| --- | --- |
| Role | Solo creator: design, direction, testing, deployment and operations. The code is LLM generated. |
| Stack | React 19, TypeScript, Tailwind CSS v4, tsup |
| Package | `@alexdegerman/arkalonfriends` on GitHub Packages (npm), CJS + ESM with TypeScript declarations |
| Architecture | UI components live in this package. Friend data, logic and all mutations run on the Network hub through secret-protected internal APIs. Satellite apps pass Server Actions as props. |
| Status | In development, ships with the first app that integrates it |
| AI use | Code is LLM generated, described in How this was built |

---

## What it does

One install gives any Arkalon app a full friend system. The package exports themed React components that handle the interface, while the Network hub owns the data and enforces every rule server-side.

| Feature | What it is |
| --- | --- |
| Friend list | Tabbed view of friends, pending requests and blocked players |
| Add friend | Search by Short ID or nickname |
| Friend requests | Send, accept, decline and cancel with mutual-request auto-accept |
| Unfriend | Remove a friend with confirmation |
| Block and unblock | Blocks are invisible to the blocked player, with a dedicated Blocked tab for management |
| Report | Reason selector (harassment, spam, inappropriate name, cheating, other) with optional details, rate limited server-side |
| Private chat | Friends-only messaging with polling, 500 character limit, pause when tab is hidden |
| Presence | Online, away or offline dot per friend, with the app they are in |
| Mutual apps | Badges for the Arkalon apps both players use |
| Unread messages | Dot or count on the friend row, cleared by opening the chat |
| Friend limit | Current friend count against the limit |
| Friend notes | Private note per friend, 200 character limit |
| Pending count | Optional `onPendingCount` callback for a navigation badge |
| Live updates | The list reloads every 30 seconds and when the tab becomes visible again |

---

## Architecture

```mermaid
graph TD
    App([Satellite App])
    Package[@alexdegerman/arkalonfriends]
    Hub[Arkalon Network Hub]
    DB[(PostgreSQL 17)]

    App -->|Server Actions as props| Package
    App -->|POST /api/friends/* and /api/messages/*, internal secret| Hub
    Hub <-->|friendships, reports, messages| DB
    Package -->|Renders UI| App
```

Design decisions:

- **UI in a package, logic on the hub.** Components render in each app. Every mutation goes through the Network hub's internal APIs, so friend data has one source of truth and satellites never touch the friendships table directly.
- **Server Actions as props.** Next.js Server Actions cannot be exported from npm packages, so the package accepts action functions as props. This keeps the package framework-portable and lets each satellite define its own error handling.
- **Shared Tailwind tokens.** The package uses the ecosystem's shared `--color-*` CSS custom properties, so it matches each app's theme without any configuration.
- **No container, no database.** The package adds no infrastructure. Satellites call the hub over the internal Docker network using the same secret-protected pattern as identity provisioning.

---

## Theme tokens

The package uses the shared `--color-*` tokens of the host app. The away presence dot reads one extra token, with amber (`#f59e0b`) as the fallback:

```css
--color-status-away: var(--status-away, #f59e0b);
```

Define `--status-away` in the host app to override the color.

---

## Package structure

| Export | What it is |
| --- | --- |
| `FriendList` | Main component: tabs, search, request cards, chat window, block list |
| `FriendSearch` | Standalone search input for adding friends by Short ID or nickname |
| `FriendRequestCard` | Incoming and outgoing request card with accept, decline, cancel and menu actions |
| `ChatWindow` | Polling chat view between two friends, with message input and auto-scroll |
| `FriendActions` | TypeScript interface for the fourteen friend Server Actions a satellite must provide |
| `ChatActions` | TypeScript interface for the two chat Server Actions (optional, hides chat when omitted) |
| `REPORT_REASONS` | Const array of valid report reason strings |
| `usePresenceHeartbeat` | Hook that reports presence from an app layout, shared with `FriendList` so only one heartbeat runs |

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