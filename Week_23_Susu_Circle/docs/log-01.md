# Log 01 — Payout Order List

**Feature:** Added a payout order list showing each member's turn, scheduled payout date, and pot amount on `GroupPage`.

**ASK:** "Using `Group` fields (`amount`, `frequency`, `startDate`, `members`) in my React/Vite Susu Circle app, add a payout order list in a helper and component matching `ContributionList`."

**READ & EXPLAIN:** `getPayoutOrder` (`src/utils/payoutOrder.js`) checks for an array of members, safely computes `pot = safeAmount * members.length`, and maps each member to `{ position, memberName, payoutDate, payoutAmount }`. `addRoundToDate` validates `startDate` and `frequency`, adding `roundIndex * 7` days for weekly groups or advancing months while clamping `day` to the target month's last day. `PayoutOrder.jsx` renders the ordered rotation or an empty prompt.

**TEST:** Ran three `node --test` cases (`src/utils/payoutOrder.test.js`): a 3-member weekly group, a month-end monthly group (`2026-01-31` clamping to `2026-02-28`), and odd inputs (`null`, empty `members`, `-50` amount, `'daily'` frequency, `'2026-02-30'`, blank name). All 3 passed.

**CHANGED & LEARNED:** Added `.js` extensions to imports in `payoutOrder.js` and `validation.js` because `node --test` failed with `ERR_MODULE_NOT_FOUND` even though Vite accepted them.
