import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGameStore } from '../../stores/gameStore';
import { ArrowLeft, TrendingUp, AlertTriangle, Target, CheckCircle } from 'lucide-react';
import { normalizeShot } from '../../utils/shotNormalization';
import { calculateNormalizedFaceoffStats, getBestWorstZones, getFaceoffZoneShortName } from '../../utils/faceoffTracking';
import type { Shot } from '../../types';

const QuickStats: React.FC = () => {
  const navigate = useNavigate();
  const { currentGame, shots: allShots, faceoffs: allFaceoffs, getTrackingMode } = useGameStore();
  const [selectedPeriod, setSelectedPeriod] = useState<number | 'all'>('all');

  if (!currentGame) {
    navigate('/live');
    return null;
  }

  const trackingMode = getTrackingMode();

  // Filter shots based on selected period
  const filteredShots = useMemo(() => {
    return selectedPeriod === 'all'
      ? allShots
      : allShots.filter(shot => shot.period === selectedPeriod);
  }, [allShots, selectedPeriod]);

  // Filter faceoffs based on selected period
  const filteredFaceoffs = useMemo(() => {
    return selectedPeriod === 'all'
      ? allFaceoffs
      : allFaceoffs.filter(faceoff => faceoff.period === selectedPeriod);
  }, [allFaceoffs, selectedPeriod]);

  // Separate and normalize our shots and opponent shots
  const { normalizedOurShots, normalizedOpponentShots } = useMemo(() => {
    const ourShots: Shot[] = [];
    const opponentShots: Shot[] = [];

    filteredShots.forEach(shot => {
      // Use shootingTeamId to determine ownership
      if (shot.shootingTeamId === currentGame.homeTeamId) {
        ourShots.push(shot);
      } else if (shot.shootingTeamId === null) {
        // Opponent shot (shootingTeamId is null for opponent)
        opponentShots.push(shot);
      }
    });

    return {
      normalizedOurShots: ourShots.map(shot => normalizeShot(shot, currentGame)),
      normalizedOpponentShots: opponentShots.map(shot => normalizeShot(shot, currentGame))
    };
  }, [filteredShots, currentGame]);

  // Calculate key stats
  const stats = useMemo(() => {
    // Our shots stats (exclude shots marked excludeFromStats)
    const ourShotsForStats = normalizedOurShots.filter(s => !s.excludeFromStats);
    const ourGoals = ourShotsForStats.filter(s => s.result === 'goal').length;
    const ourShootingPct = ourShotsForStats.length > 0
      ? (ourGoals / ourShotsForStats.length) * 100
      : 0;

    // Opponent shots stats
    const opponentShotsForStats = normalizedOpponentShots.filter(s => !s.excludeFromStats);
    const opponentGoals = opponentShotsForStats.filter(s => s.result === 'goal').length;
    const saves = opponentShotsForStats.filter(s => s.result === 'save').length;
    const savePct = opponentShotsForStats.length > 0
      ? (saves / opponentShotsForStats.length) * 100
      : 0;

    // Faceoff stats using new zone tracking system
    const faceoffStats = filteredFaceoffs.length > 0
      ? calculateNormalizedFaceoffStats(filteredFaceoffs, currentGame.homeTeamId)
      : null;
    const faceoffWins = faceoffStats?.won || 0;
    const faceoffTotal = faceoffStats?.total || 0;
    const faceoffPct = faceoffStats?.winPercentage || 0;

    // Zone analysis - where are we shooting from?
    const highDangerShots = ourShotsForStats.filter(s => {
      const x = s.normalizedX;
      const y = s.normalizedY;
      // High danger: close to goal (x > 0.7) and centered (0.35 < y < 0.65)
      return x > 0.7 && y > 0.35 && y < 0.65;
    }).length;

    const highDangerPct = ourShotsForStats.length > 0
      ? (highDangerShots / ourShotsForStats.length) * 100
      : 0;

    // Where is opponent scoring?
    const opponentHighDangerGoals = normalizedOpponentShots.filter(s => {
      if (s.result !== 'goal') return false;
      const x = s.normalizedX;
      const y = s.normalizedY;
      return x > 0.7 && y > 0.35 && y < 0.65;
    }).length;

    // Get best/worst faceoff zones
    const bestWorstZones = faceoffStats ? getBestWorstZones(faceoffStats) : { best: null, worst: null };

    return {
      ourShots: normalizedOurShots.length,
      ourGoals,
      ourShootingPct,
      opponentShots: normalizedOpponentShots.length,
      opponentGoals,
      saves,
      savePct,
      faceoffWins,
      faceoffTotal,
      faceoffPct,
      faceoffStats,
      bestWorstZones,
      highDangerShots,
      highDangerPct,
      opponentHighDangerGoals
    };
  }, [normalizedOurShots, normalizedOpponentShots, filteredFaceoffs, currentGame]);

  // Generate actionable insights
  const insights = useMemo(() => {
    const insights: Array<{ type: 'success' | 'warning' | 'danger', message: string }> = [];

    // Faceoff insights
    if (stats.faceoffTotal > 5) {
      if (stats.faceoffPct < 40) {
        insights.push({
          type: 'danger',
          message: `Faceoff struggles (${stats.faceoffPct.toFixed(0)}%) - Consider changing faceoff takers or adjusting positioning`
        });
      } else if (stats.faceoffPct > 60) {
        insights.push({
          type: 'success',
          message: `Dominating faceoffs (${stats.faceoffPct.toFixed(0)}%) - Keep winning puck possession`
        });
      }

      // Zone-specific insights
      if (stats.bestWorstZones.worst && stats.bestWorstZones.worst.winPercentage < 35) {
        insights.push({
          type: 'warning',
          message: `Weak in ${getFaceoffZoneShortName(stats.bestWorstZones.worst.zone)} faceoffs (${stats.bestWorstZones.worst.winPercentage.toFixed(0)}%) - Adjust strategy in this zone`
        });
      }
      if (stats.bestWorstZones.best && stats.bestWorstZones.best.winPercentage > 70) {
        insights.push({
          type: 'success',
          message: `Strong in ${getFaceoffZoneShortName(stats.bestWorstZones.best.zone)} (${stats.bestWorstZones.best.winPercentage.toFixed(0)}%) - Use this zone to your advantage`
        });
      }
    }

    // Shot quality insights
    if (stats.ourShots >= 5) {
      if (stats.highDangerPct < 30) {
        insights.push({
          type: 'warning',
          message: `Only ${stats.highDangerPct.toFixed(0)}% high-danger shots - Need to get closer to net`
        });
      } else if (stats.highDangerPct > 50) {
        insights.push({
          type: 'success',
          message: `Great shot selection (${stats.highDangerPct.toFixed(0)}% high-danger) - Keep attacking the slot`
        });
      }
    }

    // Shooting percentage insights
    if (stats.ourShots >= 5) {
      if (stats.ourShootingPct < 10) {
        insights.push({
          type: 'warning',
          message: `Low shooting % (${stats.ourShootingPct.toFixed(0)}%) - Look for better shooting lanes or rebounds`
        });
      } else if (stats.ourShootingPct > 20) {
        insights.push({
          type: 'success',
          message: `Hot shooting (${stats.ourShootingPct.toFixed(0)}%) - Offense is clicking`
        });
      }
    }

    // Defense insights
    if (stats.opponentShots >= 5) {
      if (stats.opponentHighDangerGoals > stats.opponentGoals * 0.6) {
        insights.push({
          type: 'danger',
          message: `Allowing too many slot shots - Tighten up defensive coverage in front of net`
        });
      }

      if (stats.savePct < 70) {
        insights.push({
          type: 'danger',
          message: `Low save % (${stats.savePct.toFixed(0)}%) - Check goalie or defensive breakdowns`
        });
      }
    }

    // Score differential insight
    const scoreDiff = (currentGame.homeScore ?? 0) - (currentGame.awayScore ?? 0);
    if (scoreDiff <= -2) {
      insights.push({
        type: 'danger',
        message: `Down by ${Math.abs(scoreDiff)} - Need more shots and better chances`
      });
    } else if (scoreDiff >= 2) {
      insights.push({
        type: 'success',
        message: `Leading by ${scoreDiff} - Maintain defensive structure`
      });
    }

    return insights;
  }, [stats, currentGame]);

  // Render rink with shots
  const renderRink = () => {
    return (
      <div className="relative border-2 border-gray-300 rounded-lg mx-auto overflow-hidden"
           style={{ width: '100%', maxWidth: '600px', height: '300px' }}>
        {/* Background rink image */}
        <img
          src="/images/rink.png"
          alt="Hockey rink"
          className="absolute inset-0 w-full h-full object-cover"
          style={{ opacity: 0.3 }}
        />

        {/* Shot overlay */}
        <div className="absolute inset-0">
          {/* Our shots - always attacking right */}
          {normalizedOurShots.map((shot, idx) => (
            <div
              key={`our-${shot.id || idx}`}
              className={`absolute rounded-full ${
                shot.result === 'goal'
                  ? 'w-4 h-4 bg-green-600 ring-2 ring-green-300'
                  : shot.result === 'save'
                  ? 'w-2.5 h-2.5 bg-blue-500'
                  : 'w-2.5 h-2.5 bg-blue-400'
              } shadow-lg`}
              style={{
                left: `${shot.normalizedX * 100}%`,
                top: `${shot.normalizedY * 100}%`,
                transform: 'translate(-50%, -50%)',
                zIndex: shot.result === 'goal' ? 20 : 10
              }}
              title={`Our ${shot.result} - P${shot.period} ${(shot as any).zone || ''}`}
            />
          ))}

          {/* Opponent shots - attacking left (our defense) */}
          {normalizedOpponentShots.map((shot, idx) => (
            <div
              key={`opp-${shot.id || idx}`}
              className={`absolute rounded-full ${
                shot.result === 'goal'
                  ? 'w-4 h-4 bg-red-700 ring-2 ring-red-300'
                  : 'w-2.5 h-2.5 bg-red-400'
              } shadow-lg`}
              style={{
                left: `${shot.normalizedX * 100}%`,
                top: `${shot.normalizedY * 100}%`,
                transform: 'translate(-50%, -50%)',
                zIndex: shot.result === 'goal' ? 20 : 10
              }}
              title={`Opponent ${shot.result} - P${shot.period}`}
            />
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-100 p-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={() => navigate('/live')}
          className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Back to Game</span>
        </button>
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-1">Live Stats</h1>
          <div className="flex items-center justify-center space-x-3 text-xl">
            <span className="font-bold text-blue-600">{currentGame.homeScore || 0}</span>
            <span className="text-gray-400">-</span>
            <span className="font-bold text-red-600">{currentGame.awayScore || 0}</span>
            <span className="text-gray-400">•</span>
            <span className="text-gray-600">P{currentGame.currentPeriod || 1}</span>
          </div>
        </div>
        <div className="w-32"></div>
      </div>

      {/* Period Filter */}
      <div className="bg-white rounded-lg shadow-lg p-3 mb-6">
        <div className="flex justify-center space-x-2">
          <button
            onClick={() => setSelectedPeriod('all')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              selectedPeriod === 'all'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            Full Game
          </button>
          <button
            onClick={() => setSelectedPeriod(1)}
            className={`px-3 py-2 rounded-lg font-medium transition-colors ${
              selectedPeriod === 1
                ? 'bg-blue-600 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            P1
          </button>
          <button
            onClick={() => setSelectedPeriod(2)}
            className={`px-3 py-2 rounded-lg font-medium transition-colors ${
              selectedPeriod === 2
                ? 'bg-blue-600 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            P2
          </button>
          {currentGame.hasOvertime && currentGame.currentPeriod && currentGame.currentPeriod > 2 && (
            <button
              onClick={() => setSelectedPeriod(3)}
              className={`px-3 py-2 rounded-lg font-medium transition-colors ${
                selectedPeriod === 3
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              OT
            </button>
          )}
        </div>
      </div>

      {/* Actionable Insights */}
      {insights.length > 0 && (
        <div className="bg-white rounded-lg shadow-lg p-4 mb-6">
          <div className="flex items-center mb-3">
            <TrendingUp className="w-5 h-5 text-blue-600 mr-2" />
            <h2 className="text-lg font-bold">Live Insights</h2>
          </div>
          <div className="space-y-2">
            {insights.map((insight, idx) => (
              <div
                key={idx}
                className={`flex items-start space-x-2 p-3 rounded-lg ${
                  insight.type === 'success'
                    ? 'bg-green-50 border border-green-200'
                    : insight.type === 'warning'
                    ? 'bg-yellow-50 border border-yellow-200'
                    : 'bg-red-50 border border-red-200'
                }`}
              >
                {insight.type === 'success' && <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />}
                {insight.type === 'warning' && <AlertTriangle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />}
                {insight.type === 'danger' && <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />}
                <p className={`text-sm font-medium ${
                  insight.type === 'success'
                    ? 'text-green-900'
                    : insight.type === 'warning'
                    ? 'text-yellow-900'
                    : 'text-red-900'
                }`}>
                  {insight.message}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Shot Map */}
      <div className="bg-white rounded-lg shadow-lg p-4 mb-6">
        <h3 className="text-lg font-bold text-center mb-3">Shot Map</h3>
        <div className="text-center text-sm text-gray-600 mb-3">
          {selectedPeriod === 'all' ? 'Full Game' : `Period ${selectedPeriod}`}
        </div>
        {renderRink()}

        {/* Legend */}
        <div className="flex flex-wrap justify-center gap-3 mt-4 text-xs">
          <div className="flex items-center space-x-1.5 bg-blue-50 px-2 py-1 rounded">
            <div className="w-2.5 h-2.5 bg-blue-500 rounded-full"></div>
            <span>Our Shot ({stats.ourShots})</span>
          </div>
          <div className="flex items-center space-x-1.5 bg-green-50 px-2 py-1 rounded">
            <div className="w-4 h-4 bg-green-600 rounded-full ring-2 ring-green-300"></div>
            <span>Our Goal ({stats.ourGoals})</span>
          </div>
          {(trackingMode === 'defense' || trackingMode === 'both') && (
            <>
              <div className="flex items-center space-x-1.5 bg-red-50 px-2 py-1 rounded">
                <div className="w-2.5 h-2.5 bg-red-400 rounded-full"></div>
                <span>Opp Shot ({stats.opponentShots})</span>
              </div>
              <div className="flex items-center space-x-1.5 bg-red-50 px-2 py-1 rounded">
                <div className="w-4 h-4 bg-red-700 rounded-full ring-2 ring-red-300"></div>
                <span>Goal Against ({stats.opponentGoals})</span>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Key Stats Grid */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        {/* Shooting % */}
        {(trackingMode === 'attack' || trackingMode === 'both') && (
          <div className="bg-white rounded-lg shadow-lg p-4 text-center">
            <div className="text-xs font-semibold text-gray-600 mb-1">SHOOTING %</div>
            <div className="text-3xl font-bold text-blue-600">
              {stats.ourShootingPct.toFixed(0)}%
            </div>
            <div className="text-xs text-gray-500 mt-1">
              {stats.ourGoals}/{stats.ourShots}
            </div>
          </div>
        )}

        {/* Faceoffs */}
        <div className="bg-white rounded-lg shadow-lg p-4 text-center">
          <div className="text-xs font-semibold text-gray-600 mb-1">FACEOFFS</div>
          <div className="text-3xl font-bold text-purple-600">
            {stats.faceoffPct.toFixed(0)}%
          </div>
          <div className="text-xs text-gray-500 mt-1">
            {stats.faceoffWins}-{stats.faceoffTotal - stats.faceoffWins}
          </div>
        </div>

        {/* Save % or High Danger */}
        {(trackingMode === 'defense' || trackingMode === 'both') ? (
          <div className="bg-white rounded-lg shadow-lg p-4 text-center">
            <div className="text-xs font-semibold text-gray-600 mb-1">SAVE %</div>
            <div className="text-3xl font-bold text-green-600">
              {stats.savePct.toFixed(0)}%
            </div>
            <div className="text-xs text-gray-500 mt-1">
              {stats.saves}/{stats.opponentShots}
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-lg p-4 text-center">
            <div className="text-xs font-semibold text-gray-600 mb-1">HIGH DANGER</div>
            <div className="text-3xl font-bold text-orange-600">
              {stats.highDangerPct.toFixed(0)}%
            </div>
            <div className="text-xs text-gray-500 mt-1">
              {stats.highDangerShots} shots
            </div>
          </div>
        )}
      </div>

      {/* Faceoff Zone Breakdown */}
      {stats.faceoffStats && stats.faceoffTotal >= 3 && (
        <div className="bg-white rounded-lg shadow-lg p-4 mb-6">
          <h3 className="text-lg font-bold mb-3 text-gray-900">Faceoff Zone Breakdown</h3>
          <div className="grid grid-cols-5 gap-2">
            {Object.entries(stats.faceoffStats.byZone).map(([zone, zoneStats]) => {
              if (zoneStats.total === 0) return null;
              const winPct = zoneStats.winPercentage;
              const colorClass =
                winPct >= 60 ? 'bg-green-50 border-green-300 text-green-900' :
                winPct >= 40 ? 'bg-yellow-50 border-yellow-300 text-yellow-900' :
                'bg-red-50 border-red-300 text-red-900';

              return (
                <div key={zone} className={`border-2 rounded-lg p-2 text-center ${colorClass}`}>
                  <div className="text-xs font-semibold mb-1">
                    {getFaceoffZoneShortName(zone as any)}
                  </div>
                  <div className="text-xl font-bold">
                    {winPct.toFixed(0)}%
                  </div>
                  <div className="text-xs opacity-75 mt-0.5">
                    {zoneStats.won}-{zoneStats.lost}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* What to Focus On */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-lg shadow-lg p-4 text-white">
        <h3 className="text-lg font-bold mb-3 flex items-center">
          <Target className="w-5 h-5 mr-2" />
          Focus Right Now
        </h3>
        <div className="space-y-2 text-sm">
          {stats.ourShots < 5 && (
            <div className="bg-white/10 rounded p-2">
              • Get more shots on net - Need volume to score
            </div>
          )}
          {stats.highDangerPct < 40 && stats.ourShots >= 5 && (
            <div className="bg-white/10 rounded p-2">
              • Attack the slot more - Low percentage of high-danger chances
            </div>
          )}
          {stats.faceoffPct < 45 && stats.faceoffTotal >= 5 && (
            <div className="bg-white/10 rounded p-2">
              • Win more faceoffs - Losing puck possession battles
            </div>
          )}
          {stats.opponentHighDangerGoals > stats.opponentGoals * 0.5 && stats.opponentGoals > 0 && (
            <div className="bg-white/10 rounded p-2">
              • Block passing lanes to slot - Opponents scoring from prime areas
            </div>
          )}
          {insights.length === 0 && stats.ourShots >= 5 && (
            <div className="bg-white/10 rounded p-2">
              • Keep playing your game - Stats look solid
            </div>
          )}
          {stats.ourShots < 5 && stats.opponentShots < 5 && stats.faceoffTotal < 5 && (
            <div className="bg-white/10 rounded p-2 text-gray-300">
              Not enough data yet - Keep tracking!
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default QuickStats;
