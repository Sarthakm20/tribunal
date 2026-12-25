# 0013 — The charge sheet is read-only on the page, and the court gets a throne room

- Date: 2026-12-26
- Status: accepted

## Decision
1. **The home page shows the charge sheet but does not let anyone edit it.** Start submits the course's TRB-JS-001 text unchanged. The owner's reason: a visitor who does not know the format could break the case by accident. The course asks that the user submits a charge sheet in the agreed format and says nothing about editing it.
2. **Seats with signs.** The 4 advocates sit in two pairs, defence and prosecution, each under a sign naming whose case they argue ("For Jon Snow").
3. **A throne room** behind the title, and an opening scene: an accused person in chains, three judges, an empty throne, and the question "Was it justified?".

All art stays original (0012): our own carved stone throne, hall and figures. Nothing is modelled on the TV series' throne, sets, costumes, actors or scenes.

## Consequences
- The server still validates every charge sheet it receives and still stores the exact text with the run. The API is unchanged, so a direct API call can still send another valid charge sheet.
- The problems list stays: it also shows server and connection errors.
