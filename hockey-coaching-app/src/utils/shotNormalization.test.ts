import { describe, it, expect } from 'vitest';
import {
  normalizeShot,
  normalizeMultiGameShot,
  getTeamSideForPeriod,
  normalizeShotsArray,
  normalizeShotsArrayForMultiGame,
  normalizeGoalAgainst
} from './shotNormalization';
import type { Shot, Game, GoalAgainst } from '../types';

/**
 * SHOT NORMALIZATION UNIT TESTS
 *
 * Purpose: Ensure all shots normalize correctly so heat maps and analysis
 * show consistent data with the analyzed team always attacking right
 */

describe('shotNormalization', () => {
  // Helper to create mock game
  const createMockGame = (initialTeamSide: 'left' | 'right', homeTeamId: string = 'team-home'): Game => ({
    id: 'game-1',
    homeTeamId,
    awayTeamId: 'team-away',
    date: '2025-01-01',
    status: 'live',
    periods: 3,
    periodMinutes: 15,
    hasOvertime: false,
    initialTeamSide,
    homeScore: 0,
    awayScore: 0,
    userId: 'user-1'
  });

  // Helper to create mock shot
  const createMockShot = (
    x: number,
    y: number,
    period: number,
    shootingTeamId: string | null,
    shootingTeamSide?: 'left' | 'right'
  ): Shot => ({
    id: 'shot-1',
    gameId: 'game-1',
    period,
    timestamp: Date.now(),
    x,
    y,
    result: 'goal',
    shootingTeamId,
    shootingTeamSide,
    gameTime: 300,
    userId: 'user-1'
  });

  describe('getTeamSideForPeriod', () => {
    it('should return initialTeamSide for odd periods', () => {
      const game = createMockGame('left');
      expect(getTeamSideForPeriod(game, 1)).toBe('left');
      expect(getTeamSideForPeriod(game, 3)).toBe('left');
      expect(getTeamSideForPeriod(game, 5)).toBe('left');
    });

    it('should return opposite side for even periods', () => {
      const game = createMockGame('left');
      expect(getTeamSideForPeriod(game, 2)).toBe('right');
      expect(getTeamSideForPeriod(game, 4)).toBe('right');
    });

    it('should alternate correctly when starting right', () => {
      const game = createMockGame('right');
      expect(getTeamSideForPeriod(game, 1)).toBe('right');
      expect(getTeamSideForPeriod(game, 2)).toBe('left');
      expect(getTeamSideForPeriod(game, 3)).toBe('right');
    });
  });

  describe('normalizeShot - Single Game', () => {
    describe('Period 1 - Defending LEFT (attacking RIGHT)', () => {
      it('should NOT flip coordinates when defending left (already attacking right)', () => {
        const game = createMockGame('left'); // Period 1: defend LEFT
        const shot = createMockShot(0.8, 0.5, 1, 'team-home');

        const normalized = normalizeShot(shot, game);

        expect(normalized.normalizedX).toBe(0.8); // No change
        expect(normalized.normalizedY).toBe(0.5); // No change
      });

      it('should handle opponent shots correctly in period 1', () => {
        const game = createMockGame('left'); // Period 1: defend LEFT
        const opponentShot = createMockShot(0.2, 0.3, 1, null); // Opponent shoots from left side

        const normalized = normalizeShot(opponentShot, game);

        expect(normalized.normalizedX).toBe(0.2); // No flip - shot is on defensive side
        expect(normalized.normalizedY).toBe(0.3);
      });
    });

    describe('Period 2 - Defending RIGHT (attacking LEFT)', () => {
      it('should flip coordinates when defending right (to show attacking right)', () => {
        const game = createMockGame('left'); // Period 2: defend RIGHT
        const shot = createMockShot(0.2, 0.4, 2, 'team-home');

        const normalized = normalizeShot(shot, game);

        // 180° rotation
        expect(normalized.normalizedX).toBe(0.8); // 1 - 0.2
        expect(normalized.normalizedY).toBe(0.6); // 1 - 0.4
      });

      it('should flip opponent shots correctly in period 2', () => {
        const game = createMockGame('left'); // Period 2: defend RIGHT
        const opponentShot = createMockShot(0.8, 0.7, 2, null); // Opponent shoots from right

        const normalized = normalizeShot(opponentShot, game);

        // Should flip to show on defensive side (left)
        expect(normalized.normalizedX).toBeCloseTo(0.2, 10); // 1 - 0.8
        expect(normalized.normalizedY).toBeCloseTo(0.3, 10); // 1 - 0.7
      });
    });

    describe('Corner shots - 180° rotation verification', () => {
      const game = createMockGame('left');

      it('should flip top-left corner to bottom-right', () => {
        const shot = createMockShot(0.1, 0.1, 2, 'team-home');
        const normalized = normalizeShot(shot, game);

        expect(normalized.normalizedX).toBe(0.9); // 1 - 0.1
        expect(normalized.normalizedY).toBe(0.9); // 1 - 0.1
      });

      it('should flip bottom-right corner to top-left', () => {
        const shot = createMockShot(0.9, 0.9, 2, 'team-home');
        const normalized = normalizeShot(shot, game);

        expect(normalized.normalizedX).toBeCloseTo(0.1, 10); // 1 - 0.9
        expect(normalized.normalizedY).toBeCloseTo(0.1, 10); // 1 - 0.9
      });

      it('should keep center point at center', () => {
        const shot = createMockShot(0.5, 0.5, 2, 'team-home');
        const normalized = normalizeShot(shot, game);

        expect(normalized.normalizedX).toBe(0.5); // 1 - 0.5
        expect(normalized.normalizedY).toBe(0.5); // 1 - 0.5
      });
    });
  });

  describe('normalizeMultiGameShot - Multi Game Analysis', () => {
    describe('Using shootingTeamSide field (new data)', () => {
      it('should use shootingTeamSide when available', () => {
        const game = createMockGame('left', 'team-home');
        const shot = createMockShot(0.2, 0.3, 1, 'team-home', 'right');

        const normalized = normalizeMultiGameShot(shot, game);

        // shootingTeamSide = 'right' means defending right, so flip
        expect(normalized.normalizedX).toBe(0.8); // 1 - 0.2
        expect(normalized.normalizedY).toBe(0.7); // 1 - 0.3
      });

      it('should NOT flip when shootingTeamSide is left', () => {
        const game = createMockGame('left', 'team-home');
        const shot = createMockShot(0.8, 0.5, 1, 'team-home', 'left');

        const normalized = normalizeMultiGameShot(shot, game);

        // shootingTeamSide = 'left' means defending left, so no flip
        expect(normalized.normalizedX).toBe(0.8);
        expect(normalized.normalizedY).toBe(0.5);
      });
    });

    describe('Fallback calculation (old data without shootingTeamSide)', () => {
      it('should calculate shootingTeamSide from context for home team', () => {
        const game = createMockGame('left', 'team-home');
        // Period 1: home team defends left
        const shot = createMockShot(0.8, 0.5, 1, 'team-home'); // No shootingTeamSide

        const normalized = normalizeMultiGameShot(shot, game);

        // Should infer: home team defends left in period 1, so no flip
        expect(normalized.normalizedX).toBe(0.8);
        expect(normalized.normalizedY).toBe(0.5);
      });

      it('should calculate shootingTeamSide from context for away team', () => {
        const game = createMockGame('left', 'team-home');
        // Period 1: home defends left, away defends right
        const shot = createMockShot(0.3, 0.4, 1, 'team-away'); // No shootingTeamSide

        const normalized = normalizeMultiGameShot(shot, game);

        // Should infer: away team defends right in period 1, so flip
        expect(normalized.normalizedX).toBe(0.7); // 1 - 0.3
        expect(normalized.normalizedY).toBe(0.6); // 1 - 0.4
      });

      it('should handle opponent shots (null shootingTeamId)', () => {
        const game = createMockGame('left', 'team-home');
        const shot = createMockShot(0.2, 0.3, 1, null); // Opponent shot

        const normalized = normalizeMultiGameShot(shot, game);

        // Opponent defends opposite of home (right), so flip
        expect(normalized.normalizedX).toBe(0.8); // 1 - 0.2
        expect(normalized.normalizedY).toBe(0.7); // 1 - 0.3
      });
    });

    describe('Multi-game scenario: Team as HOME and AWAY', () => {
      it('should normalize Team X shots consistently across games', () => {
        // Game 1: Team X is HOME, Period 1, defends LEFT
        const game1 = createMockGame('left', 'team-x');
        const shot1 = createMockShot(0.8, 0.5, 1, 'team-x', 'left');
        const norm1 = normalizeMultiGameShot(shot1, game1);

        // Game 2: Team X is AWAY, Period 1, defends RIGHT
        const game2 = createMockGame('left', 'team-other');
        const shot2 = createMockShot(0.2, 0.5, 1, 'team-x', 'right');
        const norm2 = normalizeMultiGameShot(shot2, game2);

        // Both shots should appear on the RIGHT side (attacking)
        expect(norm1.normalizedX).toBe(0.8); // Team X attacking right
        expect(norm2.normalizedX).toBe(0.8); // 1 - 0.2, also attacking right

        // Both shots should be in same Y position
        expect(norm1.normalizedY).toBe(0.5);
        expect(norm2.normalizedY).toBe(0.5);
      });
    });
  });

  describe('normalizeGoalAgainst', () => {
    it('should NOT flip when defending left', () => {
      const game = createMockGame('left');
      const goal: GoalAgainst = {
        id: 'goal-1',
        gameId: 'game-1',
        period: 1,
        timestamp: Date.now(),
        x: 0.1,
        y: 0.5,
        reason: 'Breakaway',
        gameTime: 300
      };

      const normalized = normalizeGoalAgainst(goal, game);

      expect(normalized.normalizedX).toBe(0.1);
      expect(normalized.normalizedY).toBe(0.5);
    });

    it('should flip when defending right', () => {
      const game = createMockGame('left'); // Period 2: defend RIGHT
      const goal: GoalAgainst = {
        id: 'goal-1',
        gameId: 'game-1',
        period: 2,
        timestamp: Date.now(),
        x: 0.9,
        y: 0.6,
        reason: 'Duel lost',
        gameTime: 600
      };

      const normalized = normalizeGoalAgainst(goal, game);

      expect(normalized.normalizedX).toBeCloseTo(0.1, 10); // 1 - 0.9
      expect(normalized.normalizedY).toBeCloseTo(0.4, 10); // 1 - 0.6
    });
  });

  describe('normalizeShotsArray', () => {
    it('should normalize multiple shots correctly', () => {
      const game = createMockGame('left');
      const shots: Shot[] = [
        createMockShot(0.8, 0.5, 1, 'team-home'), // Period 1: no flip
        createMockShot(0.2, 0.3, 2, 'team-home'), // Period 2: flip
      ];

      const normalized = normalizeShotsArray(shots, [game]);

      expect(normalized[0].normalizedX).toBe(0.8);
      expect(normalized[0].normalizedY).toBe(0.5);

      expect(normalized[1].normalizedX).toBe(0.8); // 1 - 0.2
      expect(normalized[1].normalizedY).toBe(0.7); // 1 - 0.3
    });

    it('should add danger level to normalized shots', () => {
      const game = createMockGame('left');
      const shots: Shot[] = [
        createMockShot(0.85, 0.5, 1, 'team-home'), // High danger (slot)
        createMockShot(0.6, 0.5, 1, 'team-home'),  // Medium danger
        createMockShot(0.3, 0.5, 1, 'team-home'),  // Low danger
      ];

      const normalized = normalizeShotsArray(shots, [game]);

      expect(normalized[0].dangerLevel).toBe('high');
      expect(normalized[1].dangerLevel).toBe('medium');
      expect(normalized[2].dangerLevel).toBe('low');
    });
  });

  describe('normalizeShotsArrayForMultiGame', () => {
    it('should normalize shots from multiple games consistently', () => {
      const game1 = createMockGame('left', 'team-x');
      const game2 = createMockGame('right', 'team-y'); // Team Y is different home team

      const shots: Shot[] = [
        createMockShot(0.8, 0.5, 1, 'team-x', 'left'), // Team X, Game 1
        createMockShot(0.2, 0.5, 1, 'team-x', 'right'), // Team X, Game 2 (as away)
      ];

      const normalized = normalizeShotsArrayForMultiGame(shots, [game1, game2]);

      // Both shots should normalize to attacking right
      expect(normalized[0].normalizedX).toBe(0.8);
      expect(normalized[1].normalizedX).toBe(0.8); // 1 - 0.2
    });
  });

  describe('Edge cases', () => {
    it('should handle shots at boundaries (0 and 1)', () => {
      const game = createMockGame('left');
      const shotLeft = createMockShot(0, 0, 2, 'team-home');
      const shotRight = createMockShot(1, 1, 2, 'team-home');

      const normLeft = normalizeShot(shotLeft, game);
      const normRight = normalizeShot(shotRight, game);

      expect(normLeft.normalizedX).toBe(1);
      expect(normLeft.normalizedY).toBe(1);
      expect(normRight.normalizedX).toBe(0);
      expect(normRight.normalizedY).toBe(0);
    });

    it('should handle game without initialTeamSide (fallback to left)', () => {
      const game: Game = {
        id: 'game-1',
        homeTeamId: 'team-home',
        date: '2025-01-01',
        status: 'live',
        periods: 3,
        periodMinutes: 15,
        hasOvertime: false,
        userId: 'user-1'
      };

      const side = getTeamSideForPeriod(game, 1);
      expect(side).toBe('left'); // Default fallback
    });
  });
});
