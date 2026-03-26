# Statistics API Guide

## Scope

- `GET /api/v1/statistic/global`: all finished games
- `GET /api/v1/statistic/me`: current user finished games
- Optional query params: `from`, `to` (ISO date)
- Source: only games with status `FINISHED`

## Payload Quick Reference


| Field                            | What it means                                               | Recommended chart     | UI note                                        |
| -------------------------------- | ----------------------------------------------------------- | --------------------- | ---------------------------------------------- |
| `totalFinishedGames`             | Number of finished games in the selected range              | KPI card              | Put first in the summary row                   |
| `byPlayer[]`                     | Per-player performance (`games`, `averageScore`, `winRate`) | Horizontal bar chart  | Sort descending by `winRate` or `averageScore` |
| `scoreDistribution[]`            | Count of scores by score buckets                            | Histogram / bar chart | Keep fixed bucket labels for comparison        |
| `pointTypeDistribution[]`        | Total points by `pointTypeId`                               | Donut or stacked bar  | Keep stable colors per point type              |
| `wonderPerformance[]`            | Wonder performance (`games`, `averageScore`, `winRate`)     | Bar chart             | Consider min-games threshold in UI             |
| `sidePerformance[]`              | Side A/B performance                                        | Grouped bar chart     | Keep same colors across all views              |
| `extensionImpact[]`              | Extension impact (`games`, `averageScorePerPlayer`)         | Bar chart             | Add tooltip with metric definition             |
| `trendByMonth[]`                 | Monthly trend (`games`, `averageScore`)                     | Line chart            | Use chronological `YYYY-MM` X axis             |
| `competitiveness.averageGap`     | Average gap between 1st and 2nd score                       | KPI card              | Lower means closer games                       |
| `competitiveness.distribution[]` | Distribution of 1st vs 2nd score gaps                       | Bar chart             | Show next to `averageGap`                      |


## Suggested Dashboard Layout

1. KPIs: `totalFinishedGames`, `competitiveness.averageGap`
2. Players: `byPlayer`
3. Scoring profile: `pointTypeDistribution`, `scoreDistribution`
4. Balance/meta: `wonderPerformance`, `sidePerformance`, `extensionImpact`
5. Timeline: `trendByMonth`, `competitiveness.distribution`

## Maintenance Rule

- Any new statistics payload field must be documented in this file in the same pull request.

