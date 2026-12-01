# Petto server economy

Each Discord server has an independent economy: its own currency, wallet and bank balances, rules, shop and leaderboard. It never converts to Petto's global ceramos or global ranking.

## Available in this implementation

- Core setup for currency, starting balances, bank limits and taxes, role/channel access, public server rankings, leave behavior and configurable earnings caps.
- Daily, weekly, work, hustle, beg, crime and robbery rewards with adjustable ranges, chances and cooldowns.
- Passive rewards for messages, voice activity and reactions, plus timed role salaries.
- Eight configurable minigames: coin flip, slots, roulette, blackjack, lottery, cockfight, rock-paper-scissors and tic-tac-toe.
- One activity-triggered random drop rule per server, with a channel, chance, prize range and claim window.
- A shop with categories, role rewards, stock limits and one-use-per-member discount coupons.
- Balance administration, top balances and transaction history.
- Per-reward response text with variables; optional server-styled embeds with a chosen title, color and footer.
- A single Free economy with the same core features. Premium raises capacities instead of unlocking gameplay.

## Capacity

| Capacity | Free | Premium |
| --- | ---: | ---: |
| Shop items | 100 | 500 |
| Shop categories | 20 | 100 |
| Salary roles | 20 | 100 |
| Coupons | 20 | 100 |
| Transaction history | 30 days | 365 days |

Reward and game types are available to Free servers. The earnings cap applies across reward commands, games, passive activity, salaries and drops. The bot enforces these limits when saving settings and processing rewards.

## Current boundaries

Reaction rewards use cached guild members only to avoid fetching a member for every reaction. Random drops currently support one configured channel and rule per server. Game commands settle one wager immediately against the configured game odds. More elaborate multiplayer rounds, multiple drop rules and deeper analytics can be added without changing the balance and ledger model.
