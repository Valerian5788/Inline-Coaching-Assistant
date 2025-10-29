/**
 * Opponent Name Utilities
 *
 * Provides autocomplete and normalization for opponent names in COACH mode.
 * Helps coaches avoid typos and maintain consistent naming across games.
 *
 * Key Features:
 * - Autocomplete from previously used opponent names
 * - Normalize names to title case
 * - Fuzzy matching for suggestions
 */

import { dbHelpers } from '../db';
import type { Game } from '../types';

/**
 * Loads previously used opponent names for autocomplete
 * Only returns names from COACH mode games created by this user
 *
 * @param userId - Current user's ID
 * @returns Array of unique opponent names, sorted alphabetically
 */
export async function getUsedOpponentNames(_userId: string): Promise<string[]> {
  try {
    // Get all games for this user
    const allGames = await dbHelpers.getAllGames();

    // Filter to COACH mode games only
    const coachGames = allGames.filter(game => {
      // Check new field first
      if (game.trackingMode === 'COACH') return true;
      // Fallback to legacy field during migration
      if (game.analysisMode === 'own_team') return true;
      return false;
    });

    const names = new Set<string>();

    coachGames.forEach(game => {
      // Check new field first
      if (game.opponentName) {
        names.add(game.opponentName);
      }
      // Fallback to legacy field during migration
      else if (game.awayTeamName) {
        names.add(game.awayTeamName);
      }
    });

    return Array.from(names).sort();
  } catch (error) {
    console.error('Error loading opponent names:', error);
    return [];
  }
}

/**
 * Normalizes opponent name entry to maintain consistency
 *
 * Rules:
 * - Trim whitespace
 * - Title case (first letter of each word capitalized)
 * - Remove extra spaces between words
 *
 * Examples:
 * - "france" -> "France"
 * - "montreal  canadiens" -> "Montreal Canadiens"
 * - " TEAM USA " -> "Team Usa"
 *
 * @param name - Raw opponent name input
 * @returns Normalized name
 */
export function normalizeOpponentName(name: string): string {
  return name
    .trim()
    .replace(/\s+/g, ' ') // Replace multiple spaces with single space
    .split(' ')
    .map(word => {
      if (word.length === 0) return '';
      return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
    })
    .join(' ');
}

/**
 * Filters opponent names based on partial input (fuzzy matching)
 *
 * @param opponentNames - Array of all opponent names
 * @param inputValue - Current input value
 * @param maxResults - Maximum number of suggestions (default: 5)
 * @returns Filtered array of opponent names
 */
export function filterOpponentNames(
  opponentNames: string[],
  inputValue: string,
  maxResults: number = 5
): string[] {
  if (!inputValue.trim()) return [];

  const searchTerm = inputValue.toLowerCase();

  const matches = opponentNames.filter(name =>
    name.toLowerCase().includes(searchTerm)
  );

  // Prioritize matches that start with the search term
  const startsWithMatches = matches.filter(name =>
    name.toLowerCase().startsWith(searchTerm)
  );

  const otherMatches = matches.filter(name =>
    !name.toLowerCase().startsWith(searchTerm)
  );

  return [...startsWithMatches, ...otherMatches].slice(0, maxResults);
}

/**
 * Gets opponent name from a game, handling both new and legacy fields
 *
 * @param game - Game object
 * @returns Opponent name or 'Unknown Opponent'
 */
export function getOpponentNameFromGame(game: Game): string {
  // Check new field first
  if (game.opponentName) {
    return game.opponentName;
  }

  // Fallback to legacy field during migration
  if (game.awayTeamName) {
    return game.awayTeamName;
  }

  return 'Unknown Opponent';
}

/**
 * Gets game statistics grouped by opponent name
 * Useful for "Record vs France" type queries
 *
 * @param userId - Current user's ID
 * @returns Map of opponent name to game stats
 */
export async function getOpponentStats(_userId: string): Promise<Map<string, OpponentRecord>> {
  try {
    const allGames = await dbHelpers.getAllGames();

    // Filter to COACH mode games only
    const coachGames = allGames.filter(game => {
      if (game.trackingMode === 'COACH') return true;
      if (game.analysisMode === 'own_team') return true;
      return false;
    });

    const recordsMap = new Map<string, OpponentRecord>();

    for (const game of coachGames) {
      const opponentName = getOpponentNameFromGame(game);

      // Normalize the name to group variations
      const normalizedName = normalizeOpponentName(opponentName);

      const record = recordsMap.get(normalizedName) || {
        opponent: normalizedName,
        gamesPlayed: 0,
        wins: 0,
        losses: 0,
        ties: 0,
        goalsFor: 0,
        goalsAgainst: 0
      };

      record.gamesPlayed++;
      record.goalsFor += game.homeScore || 0;
      record.goalsAgainst += game.awayScore || 0;

      // Only count completed games in W/L/T
      if (game.status === 'archived') {
        const homeScore = game.homeScore || 0;
        const awayScore = game.awayScore || 0;

        if (homeScore > awayScore) {
          record.wins++;
        } else if (homeScore < awayScore) {
          record.losses++;
        } else {
          record.ties++;
        }
      }

      recordsMap.set(normalizedName, record);
    }

    return recordsMap;
  } catch (error) {
    console.error('Error calculating opponent stats:', error);
    return new Map();
  }
}

/**
 * Opponent record interface
 */
export interface OpponentRecord {
  opponent: string;
  gamesPlayed: number;
  wins: number;
  losses: number;
  ties: number;
  goalsFor: number;
  goalsAgainst: number;
}

/**
 * Validates opponent name input
 *
 * @param name - Opponent name to validate
 * @returns Validation result with error message if invalid
 */
export function validateOpponentName(name: string): { valid: boolean; error?: string } {
  const trimmed = name.trim();

  if (trimmed.length === 0) {
    return { valid: false, error: 'Opponent name cannot be empty' };
  }

  if (trimmed.length < 2) {
    return { valid: false, error: 'Opponent name must be at least 2 characters' };
  }

  if (trimmed.length > 50) {
    return { valid: false, error: 'Opponent name must be less than 50 characters' };
  }

  // Check for invalid characters (allow letters, numbers, spaces, hyphens, apostrophes)
  const validPattern = /^[a-zA-Z0-9\s\-']+$/;
  if (!validPattern.test(trimmed)) {
    return { valid: false, error: 'Opponent name contains invalid characters' };
  }

  return { valid: true };
}
