import { BadRequestException, Injectable } from '@nestjs/common';
import {
  ExtensionId,
  PointTypeId,
  Side,
  WonderId,
} from 'prisma/generated/client';
import { StatisticQueryDto } from './dto/statistic-query.dto';
import { StatisticRepository } from './statistic.repository';

type PlayerStatAggregate = {
  playerKey: string;
  userId: string | null;
  label: string;
  games: number;
  wins: number;
  totalScore: number;
};

@Injectable()
export class StatisticService {
  constructor(private readonly statisticRepository: StatisticRepository) {}

  async getGlobalStats(query: StatisticQueryDto) {
    const { fromDate, toDate } = this.resolveDateRange(query);
    const games = await this.statisticRepository.findFinishedGamesForStats({
      from: fromDate,
      to: toDate,
    });
    return this.buildStatsResponse(games);
  }

  async getMyStats(userId: string, query: StatisticQueryDto) {
    const { fromDate, toDate } = this.resolveDateRange(query);
    const games = await this.statisticRepository.findFinishedGamesForStats({
      userId,
      from: fromDate,
      to: toDate,
    });
    return this.buildStatsResponse(games, userId);
  }

  private resolveDateRange(query: StatisticQueryDto) {
    const fromDate = query.from ? new Date(query.from) : undefined;
    const toDate = query.to ? new Date(query.to) : undefined;

    if (fromDate && toDate && fromDate > toDate) {
      throw new BadRequestException({
        code: 'INVALID_DATE_RANGE',
        message: 'from must be before to',
      });
    }

    return { fromDate, toDate };
  }

  private buildStatsResponse(
    games: Awaited<
      ReturnType<StatisticRepository['findFinishedGamesForStats']>
    >,
    filterUserId?: string,
  ) {
    const playerAgg = new Map<string, PlayerStatAggregate>();
    const pointTypeTotals = new Map<PointTypeId, number>();
    const wonderAgg = new Map<
      WonderId,
      { games: number; totalScore: number; wins: number }
    >();
    const sideAgg = new Map<
      Side,
      { games: number; totalScore: number; wins: number }
    >();
    const extensionAgg = new Map<
      ExtensionId,
      {
        games: number;
        totalScore: number;
        winnerCount: number;
        playerCount: number;
      }
    >();
    const scorePerGame: number[] = [];
    const topGapPerGame: number[] = [];
    const trendByMonth = new Map<
      string,
      { games: number; totalScore: number }
    >();

    for (const game of games) {
      const playerRows = game.players.map((player) => {
        const score = player.points.reduce((sum, p) => sum + p.points, 0);
        return { player, score };
      });

      const sortedScores = [...playerRows]
        .map((row) => row.score)
        .sort((a, b) => b - a);
      const maxScore = sortedScores[0] ?? 0;
      const secondScore = sortedScores[1] ?? 0;
      const winners = new Set(
        playerRows
          .filter((row) => row.score === maxScore)
          .map((row) => row.player.id),
      );

      topGapPerGame.push(maxScore - secondScore);

      const monthKey = game.createdAt.toISOString().slice(0, 7);
      const monthEntry = trendByMonth.get(monthKey) ?? {
        games: 0,
        totalScore: 0,
      };
      monthEntry.games += 1;

      for (const { player, score } of playerRows) {
        // When computing personal stats, only aggregate data for the requesting user
        if (filterUserId && player.userId !== filterUserId) continue;

        scorePerGame.push(score);
        monthEntry.totalScore += score;

        const playerKey = player.userId
          ? `user:${player.userId}`
          : `guest:${player.unknownEmail ?? player.id}`;
        const playerEntry = playerAgg.get(playerKey) ?? {
          playerKey,
          userId: player.userId ?? null,
          label: player.name,
          games: 0,
          wins: 0,
          totalScore: 0,
        };
        playerEntry.games += 1;
        playerEntry.totalScore += score;
        if (winners.has(player.id)) {
          playerEntry.wins += 1;
        }
        playerAgg.set(playerKey, playerEntry);

        const wonderEntry = wonderAgg.get(player.wonderId) ?? {
          games: 0,
          totalScore: 0,
          wins: 0,
        };
        wonderEntry.games += 1;
        wonderEntry.totalScore += score;
        if (winners.has(player.id)) {
          wonderEntry.wins += 1;
        }
        wonderAgg.set(player.wonderId, wonderEntry);

        const sideEntry = sideAgg.get(player.side) ?? {
          games: 0,
          totalScore: 0,
          wins: 0,
        };
        sideEntry.games += 1;
        sideEntry.totalScore += score;
        if (winners.has(player.id)) {
          sideEntry.wins += 1;
        }
        sideAgg.set(player.side, sideEntry);

        for (const point of player.points) {
          pointTypeTotals.set(
            point.pointTypeId,
            (pointTypeTotals.get(point.pointTypeId) ?? 0) + point.points,
          );
        }
      }

      trendByMonth.set(monthKey, monthEntry);

      const gameScoreTotal = playerRows.reduce(
        (sum, row) => sum + row.score,
        0,
      );
      for (const gameExtension of game.gameExtensions) {
        const extensionEntry = extensionAgg.get(gameExtension.extensionId) ?? {
          games: 0,
          totalScore: 0,
          winnerCount: 0,
          playerCount: 0,
        };
        extensionEntry.games += 1;
        extensionEntry.totalScore += gameScoreTotal;
        extensionEntry.playerCount += playerRows.length;
        extensionEntry.winnerCount += winners.size;
        extensionAgg.set(gameExtension.extensionId, extensionEntry);
      }
    }

    const byPlayer = Array.from(playerAgg.values()).map((entry) => ({
      playerKey: entry.playerKey,
      userId: entry.userId,
      label: entry.label,
      games: entry.games,
      averageScore: this.round(entry.totalScore / entry.games),
      winRate: this.round((entry.wins / entry.games) * 100),
    }));

    return {
      totalFinishedGames: games.length,
      byPlayer,
      scoreDistribution: this.buildScoreDistribution(scorePerGame),
      pointTypeDistribution: Array.from(pointTypeTotals.entries()).map(
        ([pointTypeId, totalPoints]) => ({
          pointTypeId,
          totalPoints,
        }),
      ),
      wonderPerformance: Array.from(wonderAgg.entries()).map(
        ([wonderId, entry]) => ({
          wonderId,
          games: entry.games,
          averageScore: this.round(entry.totalScore / entry.games),
          winRate: this.round((entry.wins / entry.games) * 100),
        }),
      ),
      sidePerformance: Array.from(sideAgg.entries()).map(([side, entry]) => ({
        side,
        games: entry.games,
        averageScore: this.round(entry.totalScore / entry.games),
        winRate: this.round((entry.wins / entry.games) * 100),
      })),
      extensionImpact: Array.from(extensionAgg.entries()).map(
        ([extensionId, entry]) => ({
          extensionId,
          games: entry.games,
          averageScorePerPlayer: this.round(
            entry.totalScore / entry.playerCount,
          ),
          averageWinnerCount: this.round(entry.winnerCount / entry.games),
        }),
      ),
      trendByMonth: Array.from(trendByMonth.entries())
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([month, entry]) => ({
          month,
          games: entry.games,
          averageScore: this.round(entry.totalScore / entry.games),
        })),
      competitiveness: this.buildGapDistribution(topGapPerGame),
    };
  }

  private buildScoreDistribution(scores: number[]) {
    const buckets = [
      { label: '<30', min: Number.NEGATIVE_INFINITY, max: 29 },
      { label: '30-39', min: 30, max: 39 },
      { label: '40-49', min: 40, max: 49 },
      { label: '50-59', min: 50, max: 59 },
      { label: '60-69', min: 60, max: 69 },
      { label: '70+', min: 70, max: Number.POSITIVE_INFINITY },
    ].map((bucket) => ({ ...bucket, count: 0 }));

    for (const score of scores) {
      const bucket = buckets.find(
        (item) => score >= item.min && score <= item.max,
      );
      if (bucket) {
        bucket.count += 1;
      }
    }

    return buckets.map(({ label, count }) => ({ label, count }));
  }

  private buildGapDistribution(gaps: number[]) {
    const buckets = [
      { label: '0', min: 0, max: 0 },
      { label: '1-3', min: 1, max: 3 },
      { label: '4-7', min: 4, max: 7 },
      { label: '8-12', min: 8, max: 12 },
      { label: '13+', min: 13, max: Number.POSITIVE_INFINITY },
    ].map((bucket) => ({ ...bucket, count: 0 }));

    for (const gap of gaps) {
      const bucket = buckets.find((item) => gap >= item.min && gap <= item.max);
      if (bucket) {
        bucket.count += 1;
      }
    }

    return {
      averageGap: this.round(
        gaps.length
          ? gaps.reduce((sum, value) => sum + value, 0) / gaps.length
          : 0,
      ),
      distribution: buckets.map(({ label, count }) => ({ label, count })),
    };
  }

  private round(value: number) {
    return Math.round(value * 100) / 100;
  }
}
