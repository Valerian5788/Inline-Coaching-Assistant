import React, { useState, useRef, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGameStore } from '../../stores/gameStore';
import TrackingModeSelector from '../../components/TrackingModeSelector';
import PenaltyDurationModal from '../../components/PenaltyDurationModal';
import FaceoffLocationPopup from '../../components/FaceoffLocationPopup';
import {
  ArrowLeft,
  Play,
  Pause,
  Target,
  RotateCcw,
  X,
  Undo,
  Settings,
  Shield,
  Users,
  Zap
} from 'lucide-react';
import type { ShotResult, TeamSide, TrackingScope, RinkSide, Team, FaceoffZone } from '../../types';
import { dbHelpers } from '../../db';

const GameAnalysisShotTracking: React.FC = () => {
  const navigate = useNavigate();
  const rinkRef = useRef<HTMLDivElement>(null);
  const lastClickTimeRef = useRef<number>(0);

  const [homeTeam, setHomeTeam] = useState<Team | null>(null);
  const [awayTeam, setAwayTeam] = useState<Team | null>(null);
  const [showShotPopup, setShowShotPopup] = useState(false);
  const [showGoalAgainstPopup, setShowGoalAgainstPopup] = useState(false);
  const [showGoalReasonPopup, setShowGoalReasonPopup] = useState(false);
  const [clickPosition, setClickPosition] = useState({ x: 0, y: 0 });
  const [normalizedCoords, setNormalizedCoords] = useState({ x: 0, y: 0 });
  const [capturedGameTime, setCapturedGameTime] = useState<number>(0);
  const [isAwayTeamShot, setIsAwayTeamShot] = useState(false);
  const [pendingShotData, setPendingShotData] = useState<{isAwayTeamShot: boolean} | null>(null);
  const [showFaceoffButtons, setShowFaceoffButtons] = useState(false);
  const [showFaceoffLocationPopup, setShowFaceoffLocationPopup] = useState(false);
  const [selectedFaceoffZone, setSelectedFaceoffZone] = useState<FaceoffZone | null>(null);
  const [showStartTrackingButton, setShowStartTrackingButton] = useState(true);
  const [showTimeAdjust, setShowTimeAdjust] = useState(false);
  const [timeAdjustInput, setTimeAdjustInput] = useState('');
  const [timeAdjustMode, setTimeAdjustMode] = useState<'+' | '-'>('+');
  const [showModeSelector, setShowModeSelector] = useState(false);
  const [showModeChangeDialog, setShowModeChangeDialog] = useState(false);
  const [showSideSelector, setShowSideSelector] = useState(false);
  const [showPenaltyModal, setShowPenaltyModal] = useState(false);
  const [pendingPenaltyType, setPendingPenaltyType] = useState<'powerplay' | 'penalty_kill'>('powerplay');

  const {
    currentGame,
    isTracking,
    isPaused,
    gameTime,
    events,
    startTracking,
    pauseTracking,
    resumeTracking,
    addShot,
    addGoalAgainst,
    undoLastAction,
    canUndo,
    adjustTime,
    addFaceoff,
    setTrackingMode,
    getTrackingMode,
    setCurrentGame,
    getCurrentSituation,
    getActivePenalty,
    startPenalty,
    endPenalty
  } = useGameStore();

  // Load team data for game analysis
  useEffect(() => {
    const loadTeams = async () => {
      if (currentGame?.homeTeamId) {
        const home = await dbHelpers.getTeamById(currentGame.homeTeamId);
        setHomeTeam(home || null);
      }
      if (currentGame?.awayTeamId) {
        const away = await dbHelpers.getTeamById(currentGame.awayTeamId);
        setAwayTeam(away || null);
      }
    };
    loadTeams();
  }, [currentGame]);

  // Keyboard handler for undo
  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === 'z' && !showShotPopup && !showGoalAgainstPopup && !showGoalReasonPopup && canUndo()) {
        handleUndo();
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [showShotPopup, showGoalAgainstPopup, showGoalReasonPopup, canUndo]);

  // Check if tracking scope and side are set, if not show selectors
  useEffect(() => {
    if (currentGame && !currentGame.trackingScope) {
      setShowModeSelector(true);
    } else if (currentGame && currentGame.trackingScope && !currentGame.initialTeamSide) {
      setShowSideSelector(true);
    }
  }, [currentGame]);

  // Manage start tracking button and faceoff ribbon
  useEffect(() => {
    if (currentGame && !isTracking && currentGame.trackingScope) {
      setShowStartTrackingButton(true);
      setShowFaceoffButtons(false);
    } else {
      setShowStartTrackingButton(false);
    }
  }, [currentGame, isTracking]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handlePlayPause = () => {
    if (isTracking && !isPaused) {
      pauseTracking();
      setShowFaceoffLocationPopup(true); // Show zone selector when pausing
    } else if (isTracking && isPaused) {
      resumeTracking();
      setShowFaceoffButtons(false); // Hide faceoff ribbon when resuming
    } else {
      startTracking();
    }
  };

  // Calculate which side team is defending based on period and initialTeamSide
  const getCurrentTeamSide = (): { defending: 'left' | 'right', teamSide: TeamSide } => {
    if (!currentGame || !currentGame.initialTeamSide) {
      return { defending: 'left', teamSide: 'home' };
    }

    const currentPeriod = currentGame.currentPeriod || 1;
    
    // Teams alternate sides each period
    // Period 1: initial side, Period 2: opposite side, Period 3: initial side, etc.
    const isOddPeriod = currentPeriod % 2 === 1;
    const defending = isOddPeriod ? currentGame.initialTeamSide : (currentGame.initialTeamSide === 'left' ? 'right' : 'left');
    
    // For coordinate conversion: defending left = 'home', defending right = 'away'
    const teamSide: TeamSide = defending === 'left' ? 'home' : 'away';
    
    return { defending, teamSide };
  };

  const handleUndo = async () => {
    if (!currentGame || !canUndo()) return;

    const success = await undoLastAction();
    if (success) {
      // Show toast notification
      const toast = document.createElement('div');
      toast.className = 'fixed top-20 left-1/2 transform -translate-x-1/2 bg-green-500 text-white px-4 py-2 rounded-lg shadow-lg z-50';
      toast.textContent = 'Last action undone';
      document.body.appendChild(toast);

      setTimeout(() => {
        document.body.removeChild(toast);
      }, 2000);
    }
  };

  const getCurrentPeriodTime = () => {
    if (!currentGame) return { remaining: 0 };
    const periodLength = currentGame.periodMinutes * 60;
    const currentPeriod = currentGame.currentPeriod || 1;
    const periodStartTime = (currentPeriod - 1) * periodLength;
    const periodElapsed = gameTime - periodStartTime;
    const periodRemaining = Math.max(0, periodLength - periodElapsed);
    return { remaining: periodRemaining };
  };

  // Convert screen coordinates to normalized rink coordinates (0-1)
  const convertToNormalizedCoords = useCallback((clientX: number, clientY: number) => {
    if (!rinkRef.current) return { x: 0, y: 0 };

    const rect = rinkRef.current.getBoundingClientRect();
    const relativeX = clientX - rect.left;
    const relativeY = clientY - rect.top;

    // Normalize to 0-1 based on rink dimensions
    let normalizedX = relativeX / rect.width;
    let normalizedY = relativeY / rect.height;

    // Ensure coordinates are within bounds
    normalizedX = Math.max(0, Math.min(1, normalizedX));
    normalizedY = Math.max(0, Math.min(1, normalizedY));

    console.log('Recording:', {x: normalizedX, y: normalizedY});

    return { x: normalizedX, y: normalizedY };
  }, [currentGame]);

  const handleModeSelect = async (mode: TrackingScope) => {
    await setTrackingMode(mode);
    setShowModeSelector(false);
    // After setting mode, check if side needs to be selected
    if (currentGame && !currentGame.initialTeamSide) {
      setShowSideSelector(true);
    }
  };

  const handleSideSelection = async (side: RinkSide) => {
    if (!currentGame) return;

    // Update game with initial team side
    await dbHelpers.updateGame(currentGame.id, { initialTeamSide: side });

    // Update local state
    const updatedGame = { ...currentGame, initialTeamSide: side };
    setCurrentGame(updatedGame);

    setShowSideSelector(false);
  };

  const handleRinkClick = useCallback((event: React.MouseEvent<HTMLDivElement>) => {
    if (showShotPopup || showGoalAgainstPopup || showGoalReasonPopup || !currentGame?.trackingScope) return;

    const trackingMode = getTrackingMode();
    const trackedTeam = currentGame.trackedTeam || 'both';
    const clientX = event.clientX;
    const clientY = event.clientY;
    const normalizedCoords = convertToNormalizedCoords(clientX, clientY);

    setClickPosition({ x: clientX, y: clientY });
    setNormalizedCoords(normalizedCoords);

    // Capture gameTime when the shot happens
    const currentGameTime = useGameStore.getState().gameTime;
    setCapturedGameTime(currentGameTime);

    // Determine if this is a double click
    const now = Date.now();
    const timeSinceLastClick = now - lastClickTimeRef.current;
    const isDoubleClick = timeSinceLastClick < 300;
    lastClickTimeRef.current = now;

    // Handle based on tracked team configuration
    if (trackedTeam === 'both') {
      // Both teams tracked - use tracking mode logic
      switch (trackingMode) {
        case 'attack':
          // 1 click = home shot, 2 clicks = away goal against
          if (isDoubleClick) {
            setShowGoalAgainstPopup(true);
            pauseTracking();
          } else {
            setIsAwayTeamShot(false);
            setShowShotPopup(true);
          }
          break;

        case 'defense':
          // 1 click = away shot, 2 clicks = home goal
          if (isDoubleClick) {
            setIsAwayTeamShot(false);
            setShowShotPopup(true);
          } else {
            setIsAwayTeamShot(true);
            setShowShotPopup(true);
          }
          break;

        case 'both':
          // 1 click = home shot, 2 clicks = away shot
          setIsAwayTeamShot(isDoubleClick);
          setShowShotPopup(true);
          break;
      }
    } else {
      // Single team tracked
      const trackingHome = trackedTeam === 'home';

      if (isDoubleClick) {
        // Double click = goal against tracked team
        setShowGoalAgainstPopup(true);
        pauseTracking();
      } else {
        // Single click = tracked team shot
        setIsAwayTeamShot(!trackingHome);
        setShowShotPopup(true);
      }
    }
  }, [showShotPopup, showGoalAgainstPopup, showGoalReasonPopup, convertToNormalizedCoords, pauseTracking, currentGame, getTrackingMode]);

  const handleShotResult = async (result: ShotResult) => {
    if (!currentGame) return;

    // If goal is selected, show goal reason popup instead of recording immediately
    if (result === 'goal') {
      setPendingShotData({ isAwayTeamShot });
      setShowShotPopup(false);
      setShowGoalReasonPopup(true);
      return;
    }

    // Get the current teamSide for coordinate normalization (from HOME team's perspective)
    const { teamSide } = getCurrentTeamSide();

    // Determine which team took the shot
    const shootingTeamId = isAwayTeamShot ? currentGame.awayTeamId : currentGame.homeTeamId;

    // Calculate shooting team's defending side
    // If shooting team is away, they defend opposite side from home team
    const shootingTeamSide = isAwayTeamShot
      ? (teamSide === 'home' ? 'right' : 'left')
      : (teamSide === 'home' ? 'left' : 'right');

    const shotData: any = {
      period: currentGame.currentPeriod || 1,
      x: normalizedCoords.x,
      y: normalizedCoords.y,
      result,
      teamSide, // Coordinate normalization from HOME team's perspective
      shootingTeamId: shootingTeamId,
      shootingTeamSide, // NEW: Track which side shooting team defended
      gameTime: capturedGameTime,
      gameSituation: getCurrentSituation()
    };

    await addShot(shotData);

    // Auto-pause on save and show zone selector
    if (result === 'save') {
      pauseTracking();
      setShowFaceoffLocationPopup(true);
    }

    setShowShotPopup(false);
    setIsAwayTeamShot(false); // Reset away team shot state
  };

  const handleGoalReasonSelect = async (goalReason: string) => {
    if (!currentGame || !pendingShotData) return;

    // Get the current teamSide for coordinate normalization
    const { teamSide } = getCurrentTeamSide();

    // Determine which team took the shot
    const shootingTeamId = pendingShotData.isAwayTeamShot ? currentGame.awayTeamId : currentGame.homeTeamId;

    // Calculate shooting team's defending side
    // If shooting team is away, they defend opposite side from home team
    const shootingTeamSide = pendingShotData.isAwayTeamShot
      ? (teamSide === 'home' ? 'right' : 'left')
      : (teamSide === 'home' ? 'left' : 'right');

    const shotData: any = {
      period: currentGame.currentPeriod || 1,
      x: normalizedCoords.x,
      y: normalizedCoords.y,
      result: 'goal' as ShotResult,
      goalReason, // Add the goal reason
      teamSide,
      shootingTeamId: shootingTeamId,
      shootingTeamSide, // NEW: Track which side shooting team defended
      gameTime: capturedGameTime,
      gameSituation: getCurrentSituation()
    };

    await addShot(shotData);

    // Handle goal scoring
    const gameStore = useGameStore.getState();
    if (pendingShotData.isAwayTeamShot) {
      await gameStore.addAwayGoal();
    } else {
      await gameStore.addHomeGoal();
    }

    // Auto-pause and auto-record center faceoff (goals always result in center ice faceoff)
    pauseTracking();
    setSelectedFaceoffZone('center_ice');
    setShowFaceoffButtons(true);

    setShowGoalReasonPopup(false);
    setPendingShotData(null);
    setIsAwayTeamShot(false); // Reset away team shot state
  };

  const handleGoalAgainst = async (reason: string) => {
    if (!currentGame) return;

    await addGoalAgainst({
      period: currentGame.currentPeriod || 1,
      x: normalizedCoords.x,
      y: normalizedCoords.y,
      gameTime: capturedGameTime,
      reason
    });

    // Goal against tracked team - increment the OTHER team's score
    const gameStore = useGameStore.getState();
    const trackedTeam = currentGame.trackedTeam || 'both';

    if (trackedTeam === 'home') {
      // Goal against home team = away team scores
      await gameStore.addAwayGoal();
    } else if (trackedTeam === 'away') {
      // Goal against away team = home team scores
      await gameStore.addHomeGoal();
    }

    // Auto-pause and auto-record center faceoff after goal against
    pauseTracking();
    setSelectedFaceoffZone('center_ice');
    setShowFaceoffButtons(true);

    setShowGoalAgainstPopup(false);
  };

  const closePopups = () => {
    setShowShotPopup(false);
    setShowGoalAgainstPopup(false);
    setShowGoalReasonPopup(false);
    setPendingShotData(null);
    setIsAwayTeamShot(false); // Reset away team shot state
  };

  // Faceoff tracking handlers
  const handleStartTracking = () => {
    setShowStartTrackingButton(false);
    // Auto-set center ice for period start
    setSelectedFaceoffZone('center_ice');
    setShowFaceoffButtons(true);
  };

  const handleFaceoffWon = async () => {
    if (!selectedFaceoffZone) return;

    await addFaceoff(selectedFaceoffZone, true);

    // Reset state
    setShowFaceoffButtons(false);
    setSelectedFaceoffZone(null);
  };

  const handleFaceoffLost = async () => {
    if (!selectedFaceoffZone) return;

    await addFaceoff(selectedFaceoffZone, false);

    // Reset state
    setShowFaceoffButtons(false);
    setSelectedFaceoffZone(null);
  };

  const handleFaceoffZoneSelect = (zone: FaceoffZone) => {
    // Store the zone and show faceoff buttons
    setSelectedFaceoffZone(zone);
    setShowFaceoffLocationPopup(false);
    setShowFaceoffButtons(true);
  };

  const handleFaceoffPlayPause = () => {
    if (isTracking && !isPaused) {
      pauseTracking();
    } else if (isTracking && isPaused) {
      resumeTracking();
    } else {
      startTracking();
    }
    // Keep faceoff buttons visible - they decide when to record result
  };

  const handleTimeAdjust = () => {
    const seconds = parseInt(timeAdjustInput);
    if (!isNaN(seconds) && seconds > 0) {
      const adjustment = timeAdjustMode === '+' ? seconds : -seconds;
      adjustTime(adjustment);
      setTimeAdjustInput('');
      setShowTimeAdjust(false);
    }
  };

  // Penalty handlers
  const handleStartPenaltyClick = (type: 'powerplay' | 'penalty_kill') => {
    setPendingPenaltyType(type);
    setShowPenaltyModal(true);
  };

  const handlePenaltyDurationSelect = async (duration: number) => {
    await startPenalty(pendingPenaltyType, duration);
    setShowPenaltyModal(false);
  };

  const handleEndPenalty = async () => {
    const penalty = getActivePenalty();
    if (penalty) {
      await endPenalty(penalty.id);
    }
  };

  // Calculate current period faceoff stats
  const getCurrentPeriodFaceoffs = () => {
    if (!currentGame) return { wins: 0, losses: 0, percentage: 0 };
    
    const currentPeriod = currentGame.currentPeriod || 1;
    const periodFaceoffs = events.filter(event => 
      event.period === currentPeriod && 
      (event.type === 'faceoff_won' || event.type === 'faceoff_lost')
    );
    
    const wins = periodFaceoffs.filter(event => event.type === 'faceoff_won').length;
    const losses = periodFaceoffs.filter(event => event.type === 'faceoff_lost').length;
    const total = wins + losses;
    const percentage = total > 0 ? (wins / total) * 100 : 0;
    
    return { wins, losses, percentage, total };
  };

  if (!currentGame) {
    navigate('/live');
    return null;
  }

  const periodTime = getCurrentPeriodTime();
  const faceoffStats = getCurrentPeriodFaceoffs();

  return (
    <div className="fixed inset-0 bg-black">
      {/* Full-screen rink background */}
      <div
        ref={rinkRef}
        className={`absolute inset-0 bg-center bg-contain bg-no-repeat cursor-crosshair transition-all duration-300 ${
          showStartTrackingButton ? 'blur-sm' : ''
        }`}
        style={{
          backgroundImage: 'url(/images/rink.png), url(/images/rink-placeholder.svg)',
          backgroundSize: 'contain'
        }}
        onClick={showStartTrackingButton ? undefined : handleRinkClick}
      />

      {/* Semi-transparent overlay UI */}
      <div className={`absolute inset-0 pointer-events-none transition-all duration-300 ${
        showStartTrackingButton ? 'blur-sm opacity-50' : ''
      }`}>
        {/* Top bar */}
        <div className="absolute top-4 left-4 right-4 flex justify-between items-center pointer-events-auto">
          {/* Back button */}
          <button
            onClick={() => navigate('/live')}
            className="bg-black bg-opacity-50 text-white p-3 rounded-full hover:bg-opacity-70 transition-opacity"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>

          {/* Game info */}
          <div className="bg-black bg-opacity-50 text-white px-4 py-2 rounded-lg text-center">
            <div className="text-lg font-bold">
              Period {currentGame.currentPeriod || 1} - {formatTime(periodTime.remaining)}
            </div>
            <div className="text-sm opacity-90">
              {currentGame.homeScore || 0} - {currentGame.awayScore || 0}
            </div>
            <div className="text-xs text-blue-300 mt-1">
              Faceoffs: {faceoffStats.wins}-{faceoffStats.losses} ({faceoffStats.percentage.toFixed(0)}%)
            </div>
          </div>

          {/* Penalty buttons - compact */}
          <div className="flex space-x-2">
            {getCurrentSituation() === 'even_strength' ? (
              <>
                <button
                  onClick={() => handleStartPenaltyClick('powerplay')}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-lg text-xs font-bold flex items-center space-x-1"
                  title="Start Powerplay"
                >
                  <Zap className="w-3 h-3" />
                  <span>PP</span>
                </button>
                <button
                  onClick={() => handleStartPenaltyClick('penalty_kill')}
                  className="bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded-lg text-xs font-bold flex items-center space-x-1"
                  title="Start Penalty Kill"
                >
                  <Shield className="w-3 h-3" />
                  <span>PK</span>
                </button>
              </>
            ) : (
              <button
                onClick={handleEndPenalty}
                className="bg-gray-700 hover:bg-gray-800 text-white px-3 py-2 rounded-lg text-xs font-bold"
                title="End Penalty"
              >
                END
              </button>
            )}
          </div>

          {/* Play/Pause button */}
          <button
            onClick={handlePlayPause}
            className={`p-3 rounded-full transition-colors ${
              isTracking && !isPaused
                ? 'bg-orange-500 hover:bg-orange-600'
                : 'bg-green-500 hover:bg-green-600'
            } text-white`}
          >
            {isTracking && !isPaused ? (
              <Pause className="w-6 h-6" />
            ) : (
              <Play className="w-6 h-6" />
            )}
          </button>
        </div>

        {/* Team side indicator and tracking mode */}
        <div className="absolute bottom-4 left-4 pointer-events-auto space-y-2">
          <div className="bg-black bg-opacity-50 text-white p-3 rounded-lg">
            <div className="text-sm mb-1">Defending:</div>
            <div className={`px-3 py-1 text-sm rounded font-medium ${
              getCurrentTeamSide().defending === 'left'
                ? 'bg-blue-500'
                : 'bg-red-500'
            }`}>
              {getCurrentTeamSide().defending.toUpperCase()}
            </div>
          </div>

          {/* Tracking Mode Indicator */}
          <button
            onClick={() => {
              if (currentGame?.status === 'live') {
                // Show locked message
                const toast = document.createElement('div');
                toast.className = 'fixed top-20 left-1/2 transform -translate-x-1/2 bg-red-500 text-white px-6 py-3 rounded-lg shadow-lg z-50 text-center';
                toast.textContent = 'Tracking mode cannot be changed after game start';
                document.body.appendChild(toast);
                setTimeout(() => {
                  document.body.removeChild(toast);
                }, 3000);
              } else {
                setShowModeChangeDialog(true);
              }
            }}
            className={`bg-black bg-opacity-50 text-white p-3 rounded-lg transition-opacity text-sm ${
              currentGame?.status === 'live' ? 'cursor-not-allowed' : 'hover:bg-opacity-70'
            }`}
          >
            <div className="flex items-center space-x-2 mb-1">
              <Settings className="w-4 h-4" />
              <span>Mode: {getTrackingMode().charAt(0).toUpperCase() + getTrackingMode().slice(1)}</span>
            </div>
            <div className="text-xs opacity-75">
              {currentGame?.status === 'live' ? '🔒 Locked' : 'Tap to change'}
            </div>
          </button>

          {/* Penalty Situation Indicator */}
          {getCurrentSituation() !== 'even_strength' && (
            <div className={`p-3 rounded-lg text-sm font-bold ${
              getCurrentSituation() === 'powerplay'
                ? 'bg-blue-600 text-white'
                : 'bg-red-600 text-white'
            }`}>
              <div className="flex items-center space-x-2 mb-1">
                {getCurrentSituation() === 'powerplay' ? '⚡' : '🛡️'}
                <span>{getCurrentSituation() === 'powerplay' ? 'PP' : 'PK'}</span>
              </div>
              <div className="text-xs opacity-90">
                {(() => {
                  const penalty = getActivePenalty();
                  if (penalty) {
                    const remaining = Math.max(0, penalty.expiresAt - gameTime);
                    const mins = Math.floor(remaining / 60);
                    const secs = remaining % 60;
                    return `${mins}:${secs.toString().padStart(2, '0')}`;
                  }
                  return '';
                })()}
              </div>
            </div>
          )}
        </div>

        {/* Undo button - show if can undo within time window */}
        {canUndo() && (
          <div className="absolute bottom-24 left-4 pointer-events-auto">
            <button
              onClick={handleUndo}
              className="bg-orange-500 hover:bg-orange-600 text-white p-3 rounded-full shadow-lg transition-colors"
              title="Undo last action (Z key) - 30 sec window"
            >
              <Undo className="w-6 h-6" />
            </button>
          </div>
        )}

        {/* Team Click Indicator - Game Analysis Mode */}
        {homeTeam && awayTeam && (
          <div className="absolute top-20 left-1/2 transform -translate-x-1/2 bg-white rounded-lg shadow-lg p-3 pointer-events-auto z-10">
            <div className="flex items-center space-x-4">
              <div className="text-center">
                <div className="text-xs text-gray-600 mb-1">1 CLICK</div>
                <div
                  className="font-bold text-lg px-3 py-1 rounded"
                  style={{ backgroundColor: homeTeam.color, color: '#fff' }}
                >
                  {homeTeam.shortName}
                </div>
              </div>
              <div className="text-gray-400 text-2xl">|</div>
              <div className="text-center">
                <div className="text-xs text-gray-600 mb-1">2 CLICKS</div>
                <div
                  className="font-bold text-lg px-3 py-1 rounded"
                  style={{ backgroundColor: awayTeam.color, color: '#fff' }}
                >
                  {awayTeam.shortName}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Instructions - Dynamic based on tracking mode */}
        <div className="absolute bottom-4 right-4 pointer-events-auto">
          <div className="bg-black bg-opacity-50 text-white p-3 rounded-lg text-sm">
            {(() => {
              const trackingMode = getTrackingMode();
              const trackedTeam = currentGame?.trackedTeam || 'both';

              if (trackedTeam !== 'both') {
                const trackedTeamName = trackedTeam === 'home' ? homeTeam?.shortName : awayTeam?.shortName;
                return (
                  <>
                    <div className="flex items-center space-x-2 mb-1">
                      <Target className="w-4 h-4" />
                      <span>Tracking: {trackedTeamName} only</span>
                    </div>
                    <div className="text-xs opacity-75">
                      1 click = {trackedTeamName} shot | 2 clicks = Goal against
                    </div>
                  </>
                );
              }

              switch (trackingMode) {
                case 'attack':
                  return (
                    <>
                      <div className="flex items-center space-x-2 mb-1">
                        <Target className="w-4 h-4" />
                        <span>Single tap: {homeTeam?.shortName || 'Home'} shot</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RotateCcw className="w-4 h-4" />
                        <span>Double tap: {awayTeam?.shortName || 'Away'} goal</span>
                      </div>
                    </>
                  );
                case 'defense':
                  return (
                    <>
                      <div className="flex items-center space-x-2 mb-1">
                        <Shield className="w-4 h-4" />
                        <span>Single tap: {awayTeam?.shortName || 'Away'} shot</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Target className="w-4 h-4" />
                        <span>Double tap: {homeTeam?.shortName || 'Home'} goal</span>
                      </div>
                    </>
                  );
                case 'both':
                  return (
                    <>
                      <div className="flex items-center space-x-2 mb-1">
                        <Target className="w-4 h-4" />
                        <span>Single tap: {homeTeam?.shortName || 'Home'} shot</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Shield className="w-4 h-4" />
                        <span>Double tap: {awayTeam?.shortName || 'Away'} shot</span>
                      </div>
                    </>
                  );
                default:
                  return null;
              }
            })()}
          </div>
        </div>
      </div>

      {/* Shot Result Popup */}
      {showShotPopup && (() => {
        const teamName = isAwayTeamShot ? awayTeam?.shortName : homeTeam?.shortName;
        const title = `${teamName} Shot Result`;

        return (
          <div
            className="absolute pointer-events-auto bg-white rounded-lg shadow-lg p-4"
            style={{
              left: Math.min(clickPosition.x - 100, window.innerWidth - 220),
              top: Math.min(clickPosition.y - 100, window.innerHeight - 180),
              width: '200px'
            }}
          >
            <div className="flex justify-between items-center mb-3">
              <h3 className="font-semibold">{title}</h3>
              <button onClick={closePopups} className="text-gray-400 hover:text-gray-600">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2">
              {/* Top row - 3 most common results */}
              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={() => handleShotResult('goal')}
                  className="bg-green-500 hover:bg-green-600 text-white font-bold py-3 px-2 rounded text-sm"
                >
                  Goal
                </button>
                <button
                  onClick={() => handleShotResult('save')}
                  className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-3 px-2 rounded text-sm"
                >
                  Save
                </button>
                <button
                  onClick={() => handleShotResult('rebound')}
                  className="bg-cyan-500 hover:bg-cyan-600 text-white font-bold py-3 px-2 rounded text-sm"
                >
                  Rebound
                </button>
              </div>
              {/* Bottom row - 2 less common results */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => handleShotResult('miss')}
                  className="bg-gray-500 hover:bg-gray-600 text-white font-bold py-3 px-2 rounded text-sm"
                >
                  Miss
                </button>
                <button
                  onClick={() => handleShotResult('blocked')}
                  className="bg-orange-500 hover:bg-orange-600 text-white font-bold py-3 px-2 rounded text-sm"
                >
                  Blocked
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Goal Against Popup */}
      {showGoalAgainstPopup && (
        <div 
          className="absolute pointer-events-auto bg-white rounded-lg shadow-lg p-4"
          style={{
            left: Math.min(clickPosition.x - 125, window.innerWidth - 270),
            top: Math.min(clickPosition.y - 140, window.innerHeight - 320),
            width: '250px'
          }}
        >
          <div className="flex justify-between items-center mb-3">
            <h3 className="font-semibold text-red-600">Goal Against</h3>
            <button onClick={closePopups} className="text-gray-400 hover:text-gray-600">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="space-y-2">
            <button
              onClick={() => handleGoalAgainst('Breakaway')}
              className="w-full bg-red-500 hover:bg-red-600 text-white font-bold py-3 px-4 rounded text-sm"
            >
              Breakaway
            </button>
            <button
              onClick={() => handleGoalAgainst('Duel lost')}
              className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold py-3 px-4 rounded text-sm"
            >
              Duel Lost
            </button>
            <button
              onClick={() => handleGoalAgainst('Screened shot')}
              className="w-full bg-yellow-500 hover:bg-yellow-600 text-white font-bold py-3 px-4 rounded text-sm"
            >
              Screened Shot
            </button>
            <button
              onClick={() => handleGoalAgainst('Other')}
              className="w-full bg-gray-500 hover:bg-gray-600 text-white font-bold py-3 px-4 rounded text-sm"
            >
              Other
            </button>
          </div>
        </div>
      )}

      {/* Goal Reason Popup */}
      {showGoalReasonPopup && (
        <div
          className="absolute pointer-events-auto bg-white rounded-lg shadow-lg p-4"
          style={{
            left: Math.min(clickPosition.x - 125, window.innerWidth - 270),
            top: Math.min(clickPosition.y - 140, window.innerHeight - 320),
            width: '250px'
          }}
        >
          <div className="flex justify-between items-center mb-3">
            <h3 className="font-semibold text-green-600">Goal Reason</h3>
            <button onClick={closePopups} className="text-gray-400 hover:text-gray-600">
              <X className="w-4 h-4" />
            </button>
          </div>
          <p className="text-sm text-gray-600 mb-3">How was the goal scored?</p>
          <div className="space-y-2">
            <button
              onClick={() => handleGoalReasonSelect('Breakaway')}
              className="w-full bg-green-500 hover:bg-green-600 text-white font-bold py-3 px-4 rounded text-sm"
            >
              Breakaway
            </button>
            <button
              onClick={() => handleGoalReasonSelect('Screen/deflect')}
              className="w-full bg-blue-500 hover:bg-blue-600 text-white font-bold py-3 px-4 rounded text-sm"
            >
              Screen/Deflect
            </button>
            <button
              onClick={() => handleGoalReasonSelect('Duel won')}
              className="w-full bg-purple-500 hover:bg-purple-600 text-white font-bold py-3 px-4 rounded text-sm"
            >
              Duel Won
            </button>
            <button
              onClick={() => handleGoalReasonSelect('Other')}
              className="w-full bg-gray-500 hover:bg-gray-600 text-white font-bold py-3 px-4 rounded text-sm"
            >
              Other
            </button>
          </div>
        </div>
      )}

      {/* Faceoff Location Popup */}
      {showFaceoffLocationPopup && (
        <FaceoffLocationPopup
          onSelect={handleFaceoffZoneSelect}
        />
      )}

      {/* Start Game Button - Centered */}
      {showStartTrackingButton && (
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-auto space-y-4">
          {/* Current Tracking Mode Display - Compact */}
          <div className="bg-white rounded-xl shadow-2xl p-6 max-w-md">
            <div className="text-center mb-4">
              <h3 className="text-lg font-semibold text-gray-900 mb-1">Current Tracking Mode</h3>
              <div className="inline-flex items-center space-x-2 bg-blue-100 text-blue-800 px-4 py-2 rounded-lg font-bold text-xl">
                {getTrackingMode() === 'attack' && <Target className="w-6 h-6" />}
                {getTrackingMode() === 'defense' && <Shield className="w-6 h-6" />}
                {getTrackingMode() === 'both' && <Users className="w-6 h-6" />}
                <span>{getTrackingMode().charAt(0).toUpperCase() + getTrackingMode().slice(1)}</span>
              </div>
            </div>

            <div className="bg-orange-50 border border-orange-200 rounded-lg p-3 mb-4">
              <p className="text-sm text-orange-800 text-center">
                ⚠️ Last chance to change! Mode locks when game starts.
              </p>
            </div>

            {/* Quick Mode Switcher - Compact Pills */}
            <div className="flex justify-center space-x-2">
              {[
                { id: 'attack' as TrackingScope, name: 'Attack', icon: Target },
                { id: 'defense' as TrackingScope, name: 'Defense', icon: Shield },
                { id: 'both' as TrackingScope, name: 'Both', icon: Users }
              ].map((mode) => {
                const isSelected = getTrackingMode() === mode.id;
                return (
                  <button
                    key={mode.id}
                    onClick={() => setTrackingMode(mode.id)}
                    className={`flex items-center space-x-1 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                      isSelected
                        ? 'bg-blue-600 text-white shadow-lg'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    <mode.icon className="w-4 h-4" />
                    <span>{mode.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Start Game Button */}
          <button
            onClick={handleStartTracking}
            className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-6 px-8 rounded-lg shadow-2xl text-xl border-4 border-white"
          >
            🏒 Start Game
          </button>
        </div>
      )}

      {/* Faceoff Tracking Ribbon */}
      {showFaceoffButtons && (
        <div className="absolute top-20 left-1/2 transform -translate-x-1/2 bg-white rounded-lg shadow-lg border-2 border-blue-500 p-3 z-50 pointer-events-auto">
          {currentGame?.analysisMode === 'game_analysis' ? (
            // Game Analysis Mode - Show team-specific buttons
            <div className="flex items-center space-x-3">
              <div className="text-xs font-semibold text-gray-600">FACEOFF:</div>

              {/* Home Team Won */}
              <button
                onClick={() => handleFaceoffWon()}
                disabled={!isTracking || isPaused}
                style={{ backgroundColor: homeTeam?.color || '#3B82F6' }}
                className={`font-bold py-2 px-3 rounded-lg flex items-center space-x-1 text-sm transition-opacity ${
                  isTracking && !isPaused
                    ? 'text-white cursor-pointer hover:opacity-80'
                    : 'opacity-50 cursor-not-allowed'
                }`}
              >
                <span>✓</span>
                <span>{homeTeam?.shortName || 'HOME'}</span>
              </button>

              {/* Play/Pause Button */}
              <button
                onClick={handleFaceoffPlayPause}
                className={`font-bold py-2 px-3 rounded-lg flex items-center space-x-1 text-sm ${
                  isTracking && !isPaused
                    ? 'bg-orange-500 hover:bg-orange-600 text-white'
                    : 'bg-blue-500 hover:bg-blue-600 text-white'
                }`}
              >
                {isTracking && !isPaused ? (
                  <>
                    <Pause className="w-3 h-3" />
                    <span>PAUSE</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3 h-3" />
                    <span>PLAY</span>
                  </>
                )}
              </button>

              {/* Away Team Won */}
              <button
                onClick={() => handleFaceoffWon()}
                disabled={!isTracking || isPaused}
                style={{ backgroundColor: awayTeam?.color || '#EF4444' }}
                className={`font-bold py-2 px-3 rounded-lg flex items-center space-x-1 text-sm transition-opacity ${
                  isTracking && !isPaused
                    ? 'text-white cursor-pointer hover:opacity-80'
                    : 'opacity-50 cursor-not-allowed'
                }`}
              >
                <span>✓</span>
                <span>{awayTeam?.shortName || 'AWAY'}</span>
              </button>
            </div>
          ) : (
            // Own Team Mode - Original buttons
            <div className="flex items-center space-x-2">
              {/* Win Button */}
              <button
                onClick={() => handleFaceoffWon()}
                disabled={!isTracking || isPaused}
                className={`font-bold py-2 px-3 rounded-lg flex items-center space-x-1 text-sm transition-colors ${
                  isTracking && !isPaused
                    ? 'bg-green-500 hover:bg-green-600 text-white cursor-pointer'
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }`}
              >
                <span>✓</span>
                <span>WIN</span>
              </button>

              {/* Play/Pause Button */}
              <button
                onClick={handleFaceoffPlayPause}
                className={`font-bold py-2 px-3 rounded-lg flex items-center space-x-1 text-sm ${
                  isTracking && !isPaused
                    ? 'bg-orange-500 hover:bg-orange-600 text-white'
                    : 'bg-blue-500 hover:bg-blue-600 text-white'
                }`}
              >
                {isTracking && !isPaused ? (
                  <>
                    <Pause className="w-3 h-3" />
                    <span>PAUSE</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3 h-3" />
                    <span>PLAY</span>
                  </>
                )}
              </button>

              {/* Lost Button */}
              <button
                onClick={() => handleFaceoffLost()}
                disabled={!isTracking || isPaused}
                className={`font-bold py-2 px-3 rounded-lg flex items-center space-x-1 text-sm transition-colors ${
                  isTracking && !isPaused
                    ? 'bg-red-500 hover:bg-red-600 text-white cursor-pointer'
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }`}
              >
                <span>✗</span>
                <span>LOST</span>
              </button>
            </div>
          )}

          {/* Time Adjust - Available for both modes */}
          <div className="relative ml-2">
            <button
              onClick={() => setShowTimeAdjust(!showTimeAdjust)}
              className="bg-yellow-500 hover:bg-yellow-600 text-white px-2 py-2 rounded-lg text-xs font-mono"
              title="Adjust time"
            >
              ±T
            </button>

            {showTimeAdjust && (
              <div className="absolute top-full mt-1 right-0 bg-white border rounded-lg shadow-lg p-2 z-10 min-w-24">
                <div className="flex items-center space-x-1 text-xs">
                  {/* +/- Toggle */}
                  <button
                    onClick={() => setTimeAdjustMode(timeAdjustMode === '+' ? '-' : '+')}
                    className={`px-2 py-1 rounded font-bold ${
                      timeAdjustMode === '+'
                        ? 'bg-green-500 text-white'
                        : 'bg-red-500 text-white'
                    }`}
                  >
                    {timeAdjustMode}
                  </button>

                  {/* Number Input */}
                  <input
                    type="number"
                    value={timeAdjustInput}
                    onChange={(e) => setTimeAdjustInput(e.target.value)}
                    placeholder="sec"
                    min="1"
                    className="w-12 px-1 py-1 border rounded text-center text-xs"
                  />

                  {/* Apply Button */}
                  <button
                    onClick={handleTimeAdjust}
                    className="bg-blue-500 text-white px-2 py-1 rounded text-xs font-bold"
                  >
                    ✓
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Escape Button - Available for both modes */}
          <button
            onClick={() => setShowFaceoffButtons(false)}
            className="bg-gray-400 hover:bg-gray-500 text-white p-2 rounded-lg ml-2"
            title="Skip faceoff tracking"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      )}

      {/* Tracking Mode Selector */}
      {showModeSelector && (
        <TrackingModeSelector
          currentMode={getTrackingMode()}
          onModeSelect={handleModeSelect}
        />
      )}

      {/* Mode Change Dialog */}
      {showModeChangeDialog && (
        <TrackingModeSelector
          currentMode={getTrackingMode()}
          onModeSelect={async (mode) => {
            await setTrackingMode(mode);
            setShowModeChangeDialog(false);
          }}
          onCancel={() => setShowModeChangeDialog(false)}
          showCancel={true}
        />
      )}

      {/* Side Selection Modal */}
      {showSideSelector && (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-2xl p-8 max-w-2xl w-full">
            <h3 className="text-2xl font-bold mb-4 text-center">Which Side is {homeTeam?.name || 'Home Team'} Defending?</h3>
            <p className="text-gray-600 text-center mb-8">
              Select which side of the rink the home team is defending in Period 1. This ensures shot coordinates are tracked correctly.
            </p>

            <div className="grid grid-cols-2 gap-6 mb-8">
              {/* Left Side */}
              <button
                onClick={() => handleSideSelection('left')}
                className="group relative bg-gradient-to-br from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white rounded-xl p-8 transition-all transform hover:scale-105 shadow-lg"
              >
                <div className="text-center">
                  <div className="text-6xl mb-4">👈</div>
                  <div className="text-2xl font-bold mb-2">LEFT SIDE</div>
                  <div className="text-sm opacity-90">{homeTeam?.shortName || 'Home'} defending left goal</div>
                </div>
              </button>

              {/* Right Side */}
              <button
                onClick={() => handleSideSelection('right')}
                className="group relative bg-gradient-to-br from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white rounded-xl p-8 transition-all transform hover:scale-105 shadow-lg"
              >
                <div className="text-center">
                  <div className="text-6xl mb-4">👉</div>
                  <div className="text-2xl font-bold mb-2">RIGHT SIDE</div>
                  <div className="text-sm opacity-90">{homeTeam?.shortName || 'Home'} defending right goal</div>
                </div>
              </button>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm text-blue-800">
              <strong>Note:</strong> The home team will automatically switch sides between periods (standard hockey rules). This only sets the initial defending side for Period 1.
            </div>
          </div>
        </div>
      )}

      {/* Penalty Duration Modal */}
      {showPenaltyModal && (
        <PenaltyDurationModal
          penaltyType={pendingPenaltyType}
          onSelect={handlePenaltyDurationSelect}
          onCancel={() => setShowPenaltyModal(false)}
        />
      )}
    </div>
  );
};

export default GameAnalysisShotTracking;