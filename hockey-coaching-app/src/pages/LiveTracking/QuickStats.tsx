import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGameStore } from '../../stores/gameStore';
import { ArrowLeft, Target, Percent, Shield } from 'lucide-react';
import type { Shot } from '../../types';

const QuickStats: React.FC = () => {
  const navigate = useNavigate();
  const { currentGame, shots: allShots, events, isTracking, getTrackingMode } = useGameStore();
  const [displayedShots, setDisplayedShots] = useState<Shot[]>([]);
  const [displayedOpponentShots, setDisplayedOpponentShots] = useState<Shot[]>([]);
  const [faceoffStats, setFaceoffStats] = useState({ wins: 0, losses: 0 });
  const [selectedPeriod, setSelectedPeriod] = useState<number | 'all'>('all');

  useEffect(() => {
    if (!currentGame) return;

    // Filter shots and faceoffs based on selected period
    let filteredAllShots: Shot[];
    let filteredEvents;

    if (selectedPeriod === 'all') {
      filteredAllShots = allShots;
      filteredEvents = events.filter(event =>
        event.type === 'faceoff_won' || event.type === 'faceoff_lost'
      );
    } else {
      filteredAllShots = allShots.filter(shot => shot.period === selectedPeriod);
      filteredEvents = events.filter(event =>
        event.period === selectedPeriod &&
        (event.type === 'faceoff_won' || event.type === 'faceoff_lost')
      );
    }

    // Separate our shots from opponent shots
    const ourShots = filteredAllShots.filter(shot => !shot.isOpponentShot);
    const opponentShots = filteredAllShots.filter(shot => shot.isOpponentShot);

    setDisplayedShots(ourShots);
    setDisplayedOpponentShots(opponentShots);

    const wins = filteredEvents.filter(event => event.type === 'faceoff_won').length;
    const losses = filteredEvents.filter(event => event.type === 'faceoff_lost').length;
    setFaceoffStats({ wins, losses });
  }, [currentGame, allShots, events, selectedPeriod]);

  // Auto-refresh every 5 seconds if game is live
  useEffect(() => {
    if (!isTracking || !currentGame) return;
    
    const interval = setInterval(() => {
      // Trigger re-render by updating timestamp (this will re-run the effect above)
      // The useGameStore already updates when shots/events change, so this is just for safety
    }, 5000);
    
    return () => clearInterval(interval);
  }, [isTracking, currentGame]);

  if (!currentGame) {
    navigate('/live');
    return null;
  }

  const currentPeriod = currentGame.currentPeriod || 1;
  const trackingMode = getTrackingMode();

  // Our team stats (filter out shots excluded from stats for percentages)
  const ourGoals = displayedShots.filter(shot => shot.result === 'goal').length;
  const ourShotsForStats = displayedShots.filter(shot => !shot.excludeFromStats);
  const ourGoalsForStats = ourShotsForStats.filter(shot => shot.result === 'goal').length;
  const ourTotalShots = displayedShots.length;
  const ourShootingPercentage = ourShotsForStats.length > 0 ? (ourGoalsForStats / ourShotsForStats.length) * 100 : 0;

  // Opponent team stats (filter out shots excluded from stats for percentages)
  const opponentGoals = displayedOpponentShots.filter(shot => shot.result === 'goal').length;
  const opponentShotsForStats = displayedOpponentShots.filter(shot => !shot.excludeFromStats);
  const opponentTotalShots = displayedOpponentShots.length;

  // Save percentage (opponent shots we saved, excluding those marked as excludeFromStats)
  const opponentSaves = opponentShotsForStats.filter(shot => shot.result === 'save').length;
  const savePercentage = opponentShotsForStats.length > 0 ? (opponentSaves / opponentShotsForStats.length) * 100 : 0;

  const faceoffTotal = faceoffStats.wins + faceoffStats.losses;
  const faceoffPercentage = faceoffTotal > 0 ? (faceoffStats.wins / faceoffTotal) * 100 : 0;

  // Helper function to format game time
  const formatGameTime = (gameTimeSeconds?: number): string => {
    if (gameTimeSeconds === undefined || gameTimeSeconds === null) return 'Unknown';
    const mins = Math.floor(gameTimeSeconds / 60);
    const secs = gameTimeSeconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Get all goals with their times
  const ourGoalsWithTime = displayedShots
    .filter(shot => shot.result === 'goal')
    .sort((a, b) => (a.gameTime || 0) - (b.gameTime || 0));

  const opponentGoalsWithTime = displayedOpponentShots
    .filter(shot => shot.result === 'goal')
    .sort((a, b) => (a.gameTime || 0) - (b.gameTime || 0));

  // Powerplay stats
  const ppShots = displayedShots.filter(shot => shot.gameSituation === 'powerplay' && !shot.excludeFromStats);
  const ppGoals = ppShots.filter(shot => shot.result === 'goal').length;
  const ppPercentage = ppShots.length > 0 ? (ppGoals / ppShots.length) * 100 : 0;

  // Penalty kill stats
  const pkShots = displayedOpponentShots.filter(shot => shot.gameSituation === 'penalty_kill' && !shot.excludeFromStats);
  const pkGoalsAgainst = pkShots.filter(shot => shot.result === 'goal').length;
  const pkSaves = pkShots.filter(shot => shot.result === 'save').length;
  const pkSavePercentage = pkShots.length > 0 ? (pkSaves / pkShots.length) * 100 : 0;

  // Create enhanced rink visualization with background image
  const renderEnhancedRink = () => {
    return (
      <div className="relative border-2 border-gray-300 rounded-lg mx-auto overflow-hidden" style={{ width: '100%', maxWidth: '600px', height: '300px' }}>
        {/* Background rink image */}
        <img
          src="/images/rink.png"
          alt="Hockey rink"
          className="absolute inset-0 w-full h-full object-cover"
          style={{ opacity: 0.3 }}
        />

        {/* Rink container for shots */}
        <div className="absolute inset-0">

        {/* Our shots (blue dots, goals are larger) */}
        {displayedShots.map((shot) => {
          return (
            <div
              key={`our-${shot.id}`}
              className={`absolute rounded-full ${
                shot.result === 'goal'
                  ? 'w-4 h-4 bg-blue-700 ring-2 ring-blue-300'
                  : 'w-2.5 h-2.5 bg-blue-500'
              } shadow-lg`}
              style={{
                left: `${shot.x * 100}%`,
                top: `${shot.y * 100}%`,
                transform: 'translate(-50%, -50%)',
                zIndex: shot.result === 'goal' ? 20 : 10
              }}
              title={`Our ${shot.result} - Period ${shot.period}`}
            />
          );
        })}

        {/* Opponent shots (red dots, goals are larger) */}
        {displayedOpponentShots.map((shot) => {
          return (
            <div
              key={`opp-${shot.id}`}
              className={`absolute rounded-full ${
                shot.result === 'goal'
                  ? 'w-4 h-4 bg-red-700 ring-2 ring-red-300'
                  : shot.result === 'save'
                  ? 'w-2.5 h-2.5 bg-green-500'  // Green for saves (good for us)
                  : 'w-2.5 h-2.5 bg-red-500'
              } shadow-lg`}
              style={{
                left: `${shot.x * 100}%`,
                top: `${shot.y * 100}%`,
                transform: 'translate(-50%, -50%)',
                zIndex: shot.result === 'goal' ? 20 : 10
              }}
              title={`Opponent ${shot.result} - Period ${shot.period}`}
            />
          );
        })}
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
          className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-3 rounded-lg font-semibold text-lg hover:bg-blue-700 transition-colors"
        >
          <ArrowLeft className="w-6 h-6" />
          <span>Back to Game</span>
        </button>
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-2">
            {selectedPeriod === 'all' ? 'Game Stats' : `Period ${selectedPeriod} Stats`}
          </h1>
          <div className="flex items-center justify-center space-x-4 text-lg">
            <span className="font-bold text-blue-600">{currentGame.homeScore || 0}</span>
            <span className="text-gray-400">-</span>
            <span className="font-bold text-red-600">{currentGame.awayScore || 0}</span>
            <span className="text-gray-400">•</span>
            <span className="text-gray-600">P{currentPeriod}</span>
          </div>
        </div>
        <div className="w-32"></div> {/* Spacer */}
      </div>

      {/* Period Filter Buttons */}
      <div className="bg-white rounded-lg shadow-lg p-4 mb-6">
        <div className="flex justify-center space-x-2">
          <button
            onClick={() => setSelectedPeriod('all')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              selectedPeriod === 'all'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            All Game
          </button>
          <button
            onClick={() => setSelectedPeriod(1)}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              selectedPeriod === 1
                ? 'bg-blue-600 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            Period 1
          </button>
          <button
            onClick={() => setSelectedPeriod(2)}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              selectedPeriod === 2
                ? 'bg-blue-600 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            Period 2
          </button>
          {currentGame.hasOvertime && currentPeriod > 2 && (
            <button
              onClick={() => setSelectedPeriod(3)}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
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

      {/* Shot Count - Dynamic based on tracking mode */}
      <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
        {trackingMode === 'attack' && (
          <>
            <h2 className="text-xl font-semibold text-center mb-4">
              Our Shots {selectedPeriod === 'all' ? 'This Game' : `Period ${selectedPeriod}`}
            </h2>
            <div className="text-center">
              <div className="text-6xl font-bold text-blue-600 mb-2">{ourTotalShots}</div>
              <div className="text-xl text-gray-600">Total Shots</div>
              <div className="text-lg text-green-600 mt-2">{ourGoals} Goals</div>
            </div>
          </>
        )}

        {trackingMode === 'defense' && (
          <>
            <h2 className="text-xl font-semibold text-center mb-4">
              Opponent Shots {selectedPeriod === 'all' ? 'This Game' : `Period ${selectedPeriod}`}
            </h2>
            <div className="text-center">
              <div className="text-6xl font-bold text-red-600 mb-2">{opponentTotalShots}</div>
              <div className="text-xl text-gray-600">Opponent Shots</div>
              <div className="text-lg text-green-600 mt-2">{opponentSaves} Saves Made</div>
              <div className="text-lg text-red-600 mt-1">{opponentGoals} Goals Against</div>
            </div>
          </>
        )}

        {trackingMode === 'both' && (
          <>
            <h2 className="text-xl font-semibold text-center mb-4">
              Complete Stats {selectedPeriod === 'all' ? 'This Game' : `Period ${selectedPeriod}`}
            </h2>
            <div className="grid grid-cols-2 gap-6 text-center">
              <div>
                <div className="text-4xl font-bold text-blue-600 mb-2">{ourTotalShots}</div>
                <div className="text-lg text-gray-600">Our Shots</div>
                <div className="text-md text-green-600">{ourGoals} Goals</div>
              </div>
              <div>
                <div className="text-4xl font-bold text-red-600 mb-2">{opponentTotalShots}</div>
                <div className="text-lg text-gray-600">Opp Shots</div>
                <div className="text-md text-green-600">{opponentSaves} Saves</div>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Enhanced Rink Visualization */}
      <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
        <h3 className="text-xl font-semibold text-center mb-2">Shot Map</h3>
        <div className="text-center text-sm text-gray-600 mb-4">
          {selectedPeriod === 'all' ? 'All Periods' : `Period ${selectedPeriod}`} • {ourTotalShots + opponentTotalShots} Total Shots
        </div>
        {renderEnhancedRink()}
        <div className="flex flex-wrap justify-center gap-4 mt-6 text-sm">
          <div className="flex items-center space-x-2 bg-blue-50 px-3 py-2 rounded-lg">
            <div className="w-2.5 h-2.5 bg-blue-500 rounded-full"></div>
            <span className="font-medium">Our Shots ({ourTotalShots})</span>
          </div>
          <div className="flex items-center space-x-2 bg-blue-50 px-3 py-2 rounded-lg">
            <div className="w-4 h-4 bg-blue-700 rounded-full ring-2 ring-blue-300"></div>
            <span className="font-medium">Our Goals ({ourGoals})</span>
          </div>
          {(trackingMode === 'defense' || trackingMode === 'both') && (
            <>
              <div className="flex items-center space-x-2 bg-red-50 px-3 py-2 rounded-lg">
                <div className="w-2.5 h-2.5 bg-red-500 rounded-full"></div>
                <span className="font-medium">Opp Shots ({opponentTotalShots})</span>
              </div>
              <div className="flex items-center space-x-2 bg-green-50 px-3 py-2 rounded-lg">
                <div className="w-2.5 h-2.5 bg-green-500 rounded-full"></div>
                <span className="font-medium">Our Saves ({opponentSaves})</span>
              </div>
              <div className="flex items-center space-x-2 bg-red-50 px-3 py-2 rounded-lg">
                <div className="w-4 h-4 bg-red-700 rounded-full ring-2 ring-red-300"></div>
                <span className="font-medium">Goals Against ({opponentGoals})</span>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Goals Timeline */}
      {(ourGoalsWithTime.length > 0 || opponentGoalsWithTime.length > 0) && (
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <h3 className="text-xl font-semibold mb-4">Goals Timeline</h3>
          <div className="space-y-2">
            {/* Combine and sort all goals chronologically */}
            {[
              ...ourGoalsWithTime.map(g => ({ ...g, isOurGoal: true })),
              ...opponentGoalsWithTime.map(g => ({ ...g, isOurGoal: false }))
            ]
              .sort((a, b) => (a.gameTime || 0) - (b.gameTime || 0))
              .map((goal) => (
                goal.isOurGoal ? (
                  <div key={goal.id} className="flex items-center justify-between bg-blue-50 border border-blue-200 rounded-lg p-3">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold">
                        🏒
                      </div>
                      <div>
                        <div className="font-semibold text-blue-900">Our Goal</div>
                        <div className="text-sm text-blue-700">
                          {formatGameTime(goal.gameTime)} • Period {goal.period}
                        </div>
                      </div>
                    </div>
                    <div className="text-2xl font-bold text-blue-600">⚫</div>
                  </div>
                ) : (
                  <div key={goal.id} className="flex items-center justify-between bg-red-50 border border-red-200 rounded-lg p-3">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-red-600 rounded-full flex items-center justify-center text-white font-bold">
                        ⚠️
                      </div>
                      <div>
                        <div className="font-semibold text-red-900">Goal Against</div>
                        <div className="text-sm text-red-700">
                          {formatGameTime(goal.gameTime)} • Period {goal.period}
                        </div>
                      </div>
                    </div>
                    <div className="text-2xl font-bold text-red-600">⚫</div>
                  </div>
                )
              ))
            }
          </div>
          {ourGoalsWithTime.length === 0 && opponentGoalsWithTime.length === 0 && (
            <div className="text-center text-gray-500 py-4">
              No goals scored yet in the selected period(s)
            </div>
          )}
        </div>
      )}

      {/* Dynamic Stats Based on Tracking Mode */}
      {trackingMode === 'attack' && (
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white rounded-lg shadow-lg p-6 text-center">
            <div className="flex items-center justify-center mb-2">
              <Percent className="w-6 h-6 text-green-600 mr-2" />
              <h3 className="text-lg font-semibold">Shooting %</h3>
            </div>
            <div className="text-3xl font-bold text-green-600">
              {ourShootingPercentage.toFixed(0)}%
            </div>
            <div className="text-sm text-gray-600 mt-1">
              {ourGoalsForStats} goals / {ourShotsForStats.length} shots
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-lg p-6 text-center">
            <div className="flex items-center justify-center mb-2">
              <Target className="w-6 h-6 text-purple-600 mr-2" />
              <h3 className="text-lg font-semibold">Faceoffs</h3>
            </div>
            <div className="text-3xl font-bold text-purple-600">
              {faceoffTotal > 0 ? `${faceoffPercentage.toFixed(0)}%` : '0%'}
            </div>
            <div className="text-sm text-gray-600 mt-1">
              {faceoffStats.wins}-{faceoffStats.losses} record
            </div>
          </div>
        </div>
      )}

      {trackingMode === 'defense' && (
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white rounded-lg shadow-lg p-6 text-center">
            <div className="flex items-center justify-center mb-2">
              <Shield className="w-6 h-6 text-blue-600 mr-2" />
              <h3 className="text-lg font-semibold">Save %</h3>
            </div>
            <div className="text-3xl font-bold text-blue-600">
              {savePercentage.toFixed(0)}%
            </div>
            <div className="text-sm text-gray-600 mt-1">
              {opponentSaves} saves / {opponentShotsForStats.length} opp shots
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-lg p-6 text-center">
            <div className="flex items-center justify-center mb-2">
              <Target className="w-6 h-6 text-purple-600 mr-2" />
              <h3 className="text-lg font-semibold">Faceoffs</h3>
            </div>
            <div className="text-3xl font-bold text-purple-600">
              {faceoffTotal > 0 ? `${faceoffPercentage.toFixed(0)}%` : '0%'}
            </div>
            <div className="text-sm text-gray-600 mt-1">
              {faceoffStats.wins}-{faceoffStats.losses} record
            </div>
          </div>
        </div>
      )}

      {trackingMode === 'both' && (
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white rounded-lg shadow-lg p-6 text-center">
            <div className="flex items-center justify-center mb-2">
              <Target className="w-6 h-6 text-green-600 mr-2" />
              <h3 className="text-lg font-semibold">Our Shooting %</h3>
            </div>
            <div className="text-3xl font-bold text-green-600">
              {ourShootingPercentage.toFixed(0)}%
            </div>
            <div className="text-sm text-gray-600 mt-1">
              {ourGoalsForStats} goals / {ourShotsForStats.length} shots
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-lg p-6 text-center">
            <div className="flex items-center justify-center mb-2">
              <Shield className="w-6 h-6 text-blue-600 mr-2" />
              <h3 className="text-lg font-semibold">Our Save %</h3>
            </div>
            <div className="text-3xl font-bold text-blue-600">
              {savePercentage.toFixed(0)}%
            </div>
            <div className="text-sm text-gray-600 mt-1">
              {opponentSaves} saves / {opponentShotsForStats.length} opp shots
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-lg p-6 text-center col-span-2">
            <div className="flex items-center justify-center mb-2">
              <Target className="w-6 h-6 text-purple-600 mr-2" />
              <h3 className="text-lg font-semibold">Faceoffs</h3>
            </div>
            <div className="text-3xl font-bold text-purple-600">
              {faceoffTotal > 0 ? `${faceoffPercentage.toFixed(0)}%` : '0%'}
            </div>
            <div className="text-sm text-gray-600 mt-1">
              {faceoffStats.wins}-{faceoffStats.losses} record
            </div>
          </div>
        </div>
      )}

      {/* Powerplay / Penalty Kill Stats */}
      {(ppShots.length > 0 || pkShots.length > 0) && (
        <>
          <div className="mt-6 mb-4">
            <h2 className="text-xl font-semibold text-center">Special Teams</h2>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {ppShots.length > 0 && (
              <div className="bg-white rounded-lg shadow-lg p-6 text-center">
                <div className="flex items-center justify-center mb-2">
                  <span className="text-2xl mr-2">⚡</span>
                  <h3 className="text-lg font-semibold">Powerplay</h3>
                </div>
                <div className="text-3xl font-bold text-blue-600">
                  {ppPercentage.toFixed(0)}%
                </div>
                <div className="text-sm text-gray-600 mt-1">
                  {ppGoals} goals / {ppShots.length} shots
                </div>
              </div>
            )}

            {pkShots.length > 0 && (
              <div className="bg-white rounded-lg shadow-lg p-6 text-center">
                <div className="flex items-center justify-center mb-2">
                  <span className="text-2xl mr-2">🛡️</span>
                  <h3 className="text-lg font-semibold">Penalty Kill</h3>
                </div>
                <div className="text-3xl font-bold text-green-600">
                  {pkSavePercentage.toFixed(0)}%
                </div>
                <div className="text-sm text-gray-600 mt-1">
                  {pkSaves} saves / {pkShots.length} opp shots
                </div>
                <div className="text-xs text-red-600 mt-1">
                  {pkGoalsAgainst} goals against
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default QuickStats;