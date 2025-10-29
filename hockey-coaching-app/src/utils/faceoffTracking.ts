/**
 * Faceoff Tracking Utilities
 *
 * Handles faceoff tracking separate from generic game events.
 * Provides better analytics with zone-specific data and game situation context.
 *
 * FLOW:
 * 1. Play pauses (whistle)
 * 2. Determine faceoff location (auto for goals, manual otherwise)
 * 3. Play resumes
 * 4. Record faceoff winner (our team or opponent)
 * 5. System captures game situation automatically
 */

import type { Faceoff, FaceoffZone, GameSituation } from '../types';

/**
 * Faceoff statistics for a team
 */
export interface FaceoffStats {
  total: number;
  won: number;
  lost: number;
  winPercentage: number;

  // By zone
  byZone: {
    defensive_left: ZoneFaceoffStats;
    defensive_right: ZoneFaceoffStats;
    center_ice: ZoneFaceoffStats;
    offensive_left: ZoneFaceoffStats;
    offensive_right: ZoneFaceoffStats;
  };

  // By game situation
  bySituation: {
    even_strength: SituationFaceoffStats;
    powerplay: SituationFaceoffStats;
    penalty_kill: SituationFaceoffStats;
  };
}

export interface ZoneFaceoffStats {
  total: number;
  won: number;
  lost: number;
  winPercentage: number;
}

export interface SituationFaceoffStats {
  total: number;
  won: number;
  lost: number;
  winPercentage: number;
}

/**
 * Determines faceoff zone after a goal
 * Always center ice after goals
 */
export function getFaceoffZoneAfterGoal(): FaceoffZone {
  return 'center_ice';
}

/**
 * Gets friendly display name for faceoff zone
 */
export function getFaceoffZoneDisplayName(zone: FaceoffZone): string {
  const names: Record<FaceoffZone, string> = {
    defensive_left: 'Defensive Left',
    defensive_right: 'Defensive Right',
    center_ice: 'Center Ice',
    offensive_left: 'Offensive Left',
    offensive_right: 'Offensive Right'
  };
  return names[zone];
}

/**
 * Gets short display name for faceoff zone
 */
export function getFaceoffZoneShortName(zone: FaceoffZone): string {
  const names: Record<FaceoffZone, string> = {
    defensive_left: 'Def L',
    defensive_right: 'Def R',
    center_ice: 'Center',
    offensive_left: 'Off L',
    offensive_right: 'Off R'
  };
  return names[zone];
}

/**
 * Gets emoji for faceoff zone (visual indicator)
 */
export function getFaceoffZoneEmoji(zone: FaceoffZone): string {
  const emojis: Record<FaceoffZone, string> = {
    defensive_left: '🛡️◀️',
    defensive_right: '🛡️▶️',
    center_ice: '⚫',
    offensive_left: '⚔️◀️',
    offensive_right: '⚔️▶️'
  };
  return emojis[zone];
}

/**
 * Calculates comprehensive faceoff statistics for a team
 *
 * @param faceoffs - All faceoffs from games
 * @param teamId - Team to calculate stats for (null = opponent in COACH mode)
 * @returns Complete faceoff statistics
 */
export function calculateFaceoffStats(
  faceoffs: Faceoff[],
  teamId: string | null
): FaceoffStats {
  // Initialize stats structure
  const stats: FaceoffStats = {
    total: 0,
    won: 0,
    lost: 0,
    winPercentage: 0,
    byZone: {
      defensive_left: { total: 0, won: 0, lost: 0, winPercentage: 0 },
      defensive_right: { total: 0, won: 0, lost: 0, winPercentage: 0 },
      center_ice: { total: 0, won: 0, lost: 0, winPercentage: 0 },
      offensive_left: { total: 0, won: 0, lost: 0, winPercentage: 0 },
      offensive_right: { total: 0, won: 0, lost: 0, winPercentage: 0 }
    },
    bySituation: {
      even_strength: { total: 0, won: 0, lost: 0, winPercentage: 0 },
      powerplay: { total: 0, won: 0, lost: 0, winPercentage: 0 },
      penalty_kill: { total: 0, won: 0, lost: 0, winPercentage: 0 }
    }
  };

  // Process each faceoff
  for (const faceoff of faceoffs) {
    const weWon = faceoff.winningTeamId === teamId;

    // Overall stats
    stats.total++;
    if (weWon) {
      stats.won++;
    } else {
      stats.lost++;
    }

    // By zone
    const zoneStats = stats.byZone[faceoff.zone];
    zoneStats.total++;
    if (weWon) {
      zoneStats.won++;
    } else {
      zoneStats.lost++;
    }

    // By situation
    const situationStats = stats.bySituation[faceoff.gameSituation];
    situationStats.total++;
    if (weWon) {
      situationStats.won++;
    } else {
      situationStats.lost++;
    }
  }

  // Calculate percentages
  stats.winPercentage = stats.total > 0 ? (stats.won / stats.total) * 100 : 0;

  // Zone percentages
  for (const zone of Object.keys(stats.byZone) as FaceoffZone[]) {
    const zoneStats = stats.byZone[zone];
    zoneStats.winPercentage = zoneStats.total > 0
      ? (zoneStats.won / zoneStats.total) * 100
      : 0;
  }

  // Situation percentages
  for (const situation of Object.keys(stats.bySituation) as GameSituation[]) {
    const situationStats = stats.bySituation[situation];
    situationStats.winPercentage = situationStats.total > 0
      ? (situationStats.won / situationStats.total) * 100
      : 0;
  }

  return stats;
}

/**
 * Gets faceoff trend over time (by period or game)
 *
 * Useful for seeing if team gets better/worse at faceoffs as game progresses
 */
export function getFaceoffTrendByPeriod(faceoffs: Faceoff[], teamId: string | null): {
  period: number;
  won: number;
  lost: number;
  winPercentage: number;
}[] {
  const periodMap = new Map<number, { won: number; lost: number }>();

  for (const faceoff of faceoffs) {
    const existing = periodMap.get(faceoff.period) || { won: 0, lost: 0 };
    const weWon = faceoff.winningTeamId === teamId;

    if (weWon) {
      existing.won++;
    } else {
      existing.lost++;
    }

    periodMap.set(faceoff.period, existing);
  }

  return Array.from(periodMap.entries())
    .map(([period, stats]) => ({
      period,
      won: stats.won,
      lost: stats.lost,
      winPercentage: (stats.won + stats.lost) > 0
        ? (stats.won / (stats.won + stats.lost)) * 100
        : 0
    }))
    .sort((a, b) => a.period - b.period);
}

/**
 * Gets best and worst faceoff zones for a team
 */
export function getBestWorstZones(stats: FaceoffStats): {
  best: { zone: FaceoffZone; winPercentage: number } | null;
  worst: { zone: FaceoffZone; winPercentage: number } | null;
} {
  const zones = Object.entries(stats.byZone)
    .filter(([_, zoneStats]) => zoneStats.total >= 3) // Minimum 3 faceoffs
    .map(([zone, zoneStats]) => ({
      zone: zone as FaceoffZone,
      winPercentage: zoneStats.winPercentage
    }));

  if (zones.length === 0) {
    return { best: null, worst: null };
  }

  zones.sort((a, b) => b.winPercentage - a.winPercentage);

  return {
    best: zones[0] || null,
    worst: zones[zones.length - 1] || null
  };
}

/**
 * Validates faceoff data
 */
export function validateFaceoff(faceoff: Partial<Faceoff>): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!faceoff.zone) {
    errors.push('Faceoff zone is required');
  }

  if (faceoff.winningTeamId === undefined) {
    errors.push('Winning team must be specified (use null for opponent)');
  }

  if (!faceoff.gameSituation) {
    errors.push('Game situation is required');
  }

  if (faceoff.period === undefined || faceoff.period < 1) {
    errors.push('Valid period is required');
  }

  if (faceoff.gameTime === undefined || faceoff.gameTime < 0) {
    errors.push('Valid game time is required');
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

/**
 * Formats faceoff stats for display
 */
export function formatFaceoffStats(stats: FaceoffStats): string {
  const overall = `Overall: ${stats.won}-${stats.lost} (${stats.winPercentage.toFixed(1)}%)`;

  const zones = Object.entries(stats.byZone)
    .filter(([_, zoneStats]) => zoneStats.total > 0)
    .map(([zone, zoneStats]) =>
      `${getFaceoffZoneShortName(zone as FaceoffZone)}: ${zoneStats.winPercentage.toFixed(0)}%`
    )
    .join(', ');

  return zones ? `${overall}\n${zones}` : overall;
}

/**
 * Compares faceoff performance between two teams (ANALYST mode)
 */
export function compareFaceoffPerformance(
  team1Faceoffs: Faceoff[],
  team1Id: string,
  team2Faceoffs: Faceoff[],
  team2Id: string
): {
  team1Stats: FaceoffStats;
  team2Stats: FaceoffStats;
  comparison: {
    overallDiff: number;
    bestZoneTeam1: FaceoffZone | null;
    bestZoneTeam2: FaceoffZone | null;
  };
} {
  const team1Stats = calculateFaceoffStats(team1Faceoffs, team1Id);
  const team2Stats = calculateFaceoffStats(team2Faceoffs, team2Id);

  const bestWorst1 = getBestWorstZones(team1Stats);
  const bestWorst2 = getBestWorstZones(team2Stats);

  return {
    team1Stats,
    team2Stats,
    comparison: {
      overallDiff: team1Stats.winPercentage - team2Stats.winPercentage,
      bestZoneTeam1: bestWorst1.best?.zone || null,
      bestZoneTeam2: bestWorst2.best?.zone || null
    }
  };
}

/**
 * Normalizes a faceoff zone to always show from team's attacking-right perspective
 *
 * Similar to shot normalization - ensures zones are displayed consistently
 * regardless of which side the team defended in that period.
 *
 * @param faceoff - The faceoff to normalize
 * @returns Faceoff with normalized zone (team always attacks right)
 */
export interface NormalizedFaceoff extends Faceoff {
  normalizedZone: FaceoffZone;
}

export function normalizeFaceoff(faceoff: Faceoff): NormalizedFaceoff {
  // If team defended left (attacked right), zones are already correct
  if (faceoff.teamSide === 'left' || faceoff.zone === 'center_ice') {
    return {
      ...faceoff,
      normalizedZone: faceoff.zone
    };
  }

  // Team defended right (attacked left) - flip zones to show attacking right
  const flipMap: Record<FaceoffZone, FaceoffZone> = {
    'defensive_left': 'offensive_right',
    'defensive_right': 'offensive_left',
    'offensive_left': 'defensive_right',
    'offensive_right': 'defensive_left',
    'center_ice': 'center_ice'
  };

  return {
    ...faceoff,
    normalizedZone: flipMap[faceoff.zone]
  };
}

/**
 * Normalizes an array of faceoffs
 *
 * @param faceoffs - Array of faceoffs to normalize
 * @returns Array of normalized faceoffs
 */
export function normalizeFaceoffs(faceoffs: Faceoff[]): NormalizedFaceoff[] {
  return faceoffs.map(faceoff => normalizeFaceoff(faceoff));
}

/**
 * Calculates faceoff stats with normalization
 * Ensures stats are calculated from team's perspective (always attacking right)
 *
 * @param faceoffs - Faceoffs to analyze (will be normalized)
 * @param teamId - Team to calculate stats for
 * @returns Faceoff stats with normalized zones
 */
export function calculateNormalizedFaceoffStats(
  faceoffs: Faceoff[],
  teamId: string | null
): FaceoffStats {
  const normalized = normalizeFaceoffs(faceoffs);

  // Convert normalized faceoffs back to regular format for calculation
  // (calculateFaceoffStats uses the 'zone' field)
  const denormalized: Faceoff[] = normalized.map(nf => ({
    ...nf,
    zone: nf.normalizedZone
  }));

  return calculateFaceoffStats(denormalized, teamId);
}
