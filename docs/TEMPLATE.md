# RX Engine template core

One codebase, many clients. A client site is the shared engine plus one config file.

## Pieces

| Piece | File | What it is |
| --- | --- | --- |
| Room kit | `src/config/kits.ts` | Reusable floor plan: spawn, door, walkable area, blockers. No client content. Kits: `boutique`, `clothing-store`. |
| Client config | `src/config/client.ts` | The `ClientConfig` type and `validateClient()`. |
| Clients | `src/config/clients/*.ts` | One file per client. `demo.ts` is the example. |
| Registry | `src/config/clients/index.ts` | Maps client id to config. `NEXT_PUBLIC_CLIENT` picks one at build time. |
| Rooms | `src/config/rooms.ts` | Builds each room from client + kit. Do not edit per client. |

## Add a client

1. Copy `src/config/clients/demo.ts` to `src/config/clients/<id>.ts`.
2. Fill in `brand` (name, contact, hours, theme colours), then each room: `kit`, `label`, `blurb`, `zones`, `products`.
3. Register it in `src/config/clients/index.ts`.
4. Build for that client: `NEXT_PUBLIC_CLIENT=<id> npm run build`.

`validateClient()` runs during the build and lists every problem at once (duplicate slugs, missing zones, bad coordinates, model paths without a leading `/`), so a broken config fails the deploy.

## Theming a room

Each room can set `theme` (any of the colours above, partial is fine) and `sign` (`text`, `sub`, `wordmark`) in its client config. Unset colours fall back to the kit default. Site-wide colours come from `brand.theme`.

## Known limits (next steps)

- `RoomId` is still the union `"showroom" | "store"`; a new client with other room ids needs it widened to `string` (Phase 2 follow-up).
- Per-room theme covers wall, backWall, facade, panel, ink, accent, accentDeep and the sign text/wordmark. Floors, furniture, plants and lighting are still kit-owned.
- Products still carry their 3D placement (hotspot, model) in the config; the CSV import (Phase 3) will generate the data and place products into kit slots automatically.
