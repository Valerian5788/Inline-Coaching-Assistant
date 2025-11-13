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
import type { ShotResult, TeamSide, TrackingScope, RinkSide, FaceoffZone } from '../../types';
import { dbHelpers } from '../../db';

const ShotTracking: React.FC = () => {
  const navigate = useNavigate();
  const rinkRef = useRef<HTMLDivElement>(null);
  const tapTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  
  const [showShotPopup, setShowShotPopup] = useState(false);
  const [showGoalAgainstPopup, setShowGoalAgainstPopup] = useState(false);
  const [showGoalReasonPopup, setShowGoalReasonPopup] = useState(false);
  const [clickPosition, setClickPosition] = useState({ x: 0, y: 0 });
  const [normalizedCoords, setNormalizedCoords] = useState({ x: 0, y: 0 });
  const [capturedGameTime, setCapturedGameTime] = useState<number>(0); // Capture gameTime when shot happens
  const [isDoubleTap, setIsDoubleTap] = useState(false);
  const [pendingShotData, setPendingShotData] = useState<{isOpponentShot: boolean} | null>(null);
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
    const clientX = event.clientX;
    const clientY = event.clientY;
    const normalizedCoords = convertToNormalizedCoords(clientX, clientY);

    setClickPosition({ x: clientX, y: clientY });
    setNormalizedCoords(normalizedCoords);

    // ✅ Capture gameTime RIGHT NOW when the shot happens (not later when result is selected)
    const currentGameTime = useGameStore.getState().gameTime;
    setCapturedGameTime(currentGameTime);

    // Handle different tracking modes
    switch (trackingMode) {
      case 'attack':
        // Single tap = our shot, Double tap = goal against us
        if (tapTimeoutRef.current) {
          clearTimeout(tapTimeoutRef.current);
          tapTimeoutRef.current = null;
          setShowGoalAgainstPopup(true);
          pauseTracking();
        } else {
          tapTimeoutRef.current = setTimeout(() => {
            tapTimeoutRef.current = null;
            setShowShotPopup(true);
          }, 300);
        }
        break;

      case 'defense':
        // Single tap = opponent shot, Double tap = our goal (excluded from shooting stats)
        if (tapTimeoutRef.current) {
          clearTimeout(tapTimeoutRef.current);
          tapTimeoutRef.current = null;
          // Double tap - our goal (will be marked as excludeFromStats)
          setIsDoubleTap(true);
          setShowShotPopup(true);
        } else {
          tapTimeoutRef.current = setTimeout(() => {
            tapTimeoutRef.current = null;
            // Single tap - opponent shot
            setIsDoubleTap(false);
            setShowShotPopup(true);
          }, 300);
        }
        break;

      case 'both':
        // Single tap = our shot, Double tap = opponent shot
        if (tapTimeoutRef.current) {
          clearTimeout(tapTimeoutRef.current);
          tapTimeoutRef.current = null;
          // Double tap - opponent shot
          setIsDoubleTap(true);
          setShowShotPopup(true);
        } else {
          tapTimeoutRef.current = setTimeout(() => {
            tapTimeoutRef.current = null;
            // Single tap - our shot
            setIsDoubleTap(false);
            setShowShotPopup(true);
          }, 300);
        }
        break;
    }
  }, [showShotPopup, showGoalAgainstPopup, showGoalReasonPopup, convertToNormalizedCoords, pauseTracking, currentGame, getTrackingMode]);

  const handleShotResult = async (result: ShotResult, isOpponentShot: boolean = false) => {
    if (!currentGame) return;

    // If goal is selected, show goal reason popup instead of recording immediately
    if (result === 'goal') {
      setPendingShotData({ isOpponentShot });
      setShowShotPopup(false);
      setShowGoalReasonPopup(true);
      return;
    }

    const trackingMode = getTrackingMode();
    const { teamSide } = getCurrentTeamSide();

    // Determine if this is an opponent shot based on tracking mode
    let shotIsOpponentShot = isOpponentShot;
    let excludeFromStats = false;

    if (trackingMode === 'defense') {
      // In defense mode, check if this is a double tap (our goal)
      if (isDoubleTap) {
        // Double tap in defense mode = our goal, exclude from stats
        shotIsOpponentShot = false;
        excludeFromStats = true;
      } else {
        // Single tap in defense mode = opponent shot
        shotIsOpponentShot = true;
      }
    } else if (trackingMode === 'attack') {
      shotIsOpponentShot = false; // In attack mode, all shots are our shots
    }
    // For 'both' mode, use the isOpponentShot parameter

    // Calculate shooting team's defending side for normalization
    // If opponent shot, they defend opposite side from us
    const shootingTeamSide = shotIsOpponentShot
      ? (teamSide === 'home' ? 'right' : 'left')
      : (teamSide === 'home' ? 'left' : 'right');

    const shotData: any = {
      period: currentGame.currentPeriod || 1,
      x: normalizedCoords.x,
      y: normalizedCoords.y,
      result,
      teamSide,
      shootingTeamId: shotIsOpponentShot ? null : currentGame.homeTeamId,
      shootingTeamSide, // NEW: Track which side shooting team defended
      gameTime: capturedGameTime, // ✅ Use the gameTime captured when rink was clicked
      gameSituation: getCurrentSituation() // ✅ Add current game situation (PP/PK/Even)
    };

    // Only add excludeFromStats if it's true (Firebase doesn't accept undefined)
    if (excludeFromStats) {
      shotData.excludeFromStats = true;
    }

    await addShot(shotData);

    // Auto-pause on save and show zone selector
    if (result === 'save') {
      pauseTracking();
      setShowFaceoffLocationPopup(true);
    }

    setShowShotPopup(false);
    setIsDoubleTap(false); // Reset double tap state
  };

  const handleGoalReasonSelect = async (goalReason: string) => {
    if (!currentGame || !pendingShotData) return;

    const trackingMode = getTrackingMode();
    const { teamSide } = getCurrentTeamSide();

    // Determine if this is an opponent shot based on tracking mode
    let shotIsOpponentShot = pendingShotData.isOpponentShot;
    let excludeFromStats = false;

    if (trackingMode === 'defense') {
      // In defense mode, check if this is a double tap (our goal)
      if (isDoubleTap) {
        // Double tap in defense mode = our goal, exclude from stats
        shotIsOpponentShot = false;
        excludeFromStats = true;
      } else {
        // Single tap in defense mode = opponent shot
        shotIsOpponentShot = true;
      }
    } else if (trackingMode === 'attack') {
      shotIsOpponentShot = false; // In attack mode, all shots are our shots
    }
    // For 'both' mode, use the isOpponentShot parameter

    // Calculate shooting team's defending side for normalization
    // If opponent shot, they defend opposite side from us
    const shootingTeamSide = shotIsOpponentShot
      ? (teamSide === 'home' ? 'right' : 'left')
      : (teamSide === 'home' ? 'left' : 'right');

    const shotData: any = {
      period: currentGame.currentPeriod || 1,
      x: normalizedCoords.x,
      y: normalizedCoords.y,
      result: 'goal' as ShotResult,
      goalReason, // Add the goal reason
      teamSide,
      shootingTeamId: shotIsOpponentShot ? null : currentGame.homeTeamId,
      shootingTeamSide, // NEW: Track which side shooting team defended
      gameTime: capturedGameTime,
      gameSituation: getCurrentSituation()
    };

    // Only add excludeFromStats if it's true
    if (excludeFromStats) {
      shotData.excludeFromStats = true;
    }

    await addShot(shotData);

    // Handle goal scoring based on whose shot it was
    const gameStore = useGameStore.getState();
    if (shotIsOpponentShot) {
      await gameStore.addAwayGoal(); // Opponent goal
    } else {
      await gameStore.addHomeGoal(); // Our goal
    }

    // Auto-pause and auto-record center faceoff (goals always result in center ice faceoff)
    pauseTracking();
    setSelectedFaceoffZone('center_ice');
    setShowFaceoffButtons(true);

    setShowGoalReasonPopup(false);
    setPendingShotData(null);
    setIsDoubleTap(false); // Reset double tap state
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

    // Double tap = goal against us, so increment away team score
    const gameStore = useGameStore.getState();
    await gameStore.addAwayGoal();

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
    setIsDoubleTap(false); // Reset double tap state
    if (tapTimeoutRef.current) {
      clearTimeout(tapTimeoutRef.current);
      tapTimeoutRef.current = null;
    }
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
          <div className="bg-black bg-opacity-50 text-white px-4 py-2 rounded-lg text-center pointer-events-none">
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
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-3 rounded-lg text-xs font-bold flex items-center space-x-1"
                  title="Start Powerplay"
                >
                  <Zap className="w-4 h-4" />
                  <span>PP</span>
                </button>
                <button
                  onClick={() => handleStartPenaltyClick('penalty_kill')}
                  className="bg-red-600 hover:bg-red-700 text-white px-4 py-3 rounded-lg text-xs font-bold flex items-center space-x-1"
                  title="Start Penalty Kill"
                >
                  <Shield className="w-4 h-4" />
                  <span>PK</span>
                </button>
              </>
            ) : (
              <button
                onClick={handleEndPenalty}
                className="bg-gray-700 hover:bg-gray-800 text-white px-4 py-3 rounded-lg text-xs font-bold"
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
        <div className="absolute bottom-4 left-4 space-y-2">
          <div className="bg-black bg-opacity-50 text-white p-3 rounded-lg pointer-events-none">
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
            className={`bg-black bg-opacity-50 text-white p-3 rounded-lg transition-opacity text-sm pointer-events-auto ${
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
            <div className={`p-3 rounded-lg text-sm font-bold pointer-events-none ${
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

        {/* Instructions - Dynamic based on tracking mode */}
        <div className="absolute bottom-4 right-4">
          <div className="bg-black bg-opacity-50 text-white p-3 rounded-lg text-sm pointer-events-none">
            {(() => {
              const trackingMode = getTrackingMode();
              switch (trackingMode) {
                case 'attack':
                  return (
                    <>
                      <div className="flex items-center space-x-2 mb-1">
                        <Target className="w-4 h-4" />
                        <span>Single tap: Our shot</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RotateCcw className="w-4 h-4" />
                        <span>Double tap: Goal against</span>
                      </div>
                    </>
                  );
                case 'defense':
                  return (
                    <>
                      <div className="flex items-center space-x-2 mb-1">
                        <Shield className="w-4 h-4" />
                        <span>Single tap: Opponent shot</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Target className="w-4 h-4" />
                        <span>Double tap: Our goal</span>
                      </div>
                    </>
                  );
                case 'both':
                  return (
                    <>
                      <div className="flex items-center space-x-2 mb-1">
                        <Target className="w-4 h-4" />
                        <span>Single tap: Our shot</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Shield className="w-4 h-4" />
                        <span>Double tap: Opponent shot</span>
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
        const trackingMode = getTrackingMode();
        let title = "Shot Result";
        let isOpponentShot = false;

        if (trackingMode === 'defense') {
          if (isDoubleTap) {
            title = "Our Goal";
            isOpponentShot = false;
          } else {
            title = "Opponent Shot Result";
            isOpponentShot = true;
          }
        } else if (trackingMode === 'attack') {
          title = "Our Shot Result";
          isOpponentShot = false;
        } else if (trackingMode === 'both') {
          // Use isDoubleTap state to determine
          if (isDoubleTap) {
            title = "Opponent Shot Result";
            isOpponentShot = true;
          } else {
            title = "Our Shot Result";
            isOpponentShot = false;
          }
        }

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
            {/* In defense mode double-tap, only show Goal button (it's always a goal) */}
            {trackingMode === 'defense' && isDoubleTap ? (
              <div className="text-center">
                <p className="text-sm text-gray-600 mb-3">Confirm goal scored by our team</p>
                <button
                  onClick={() => handleShotResult('goal', isOpponentShot)}
                  className="w-full bg-green-500 hover:bg-green-600 text-white font-bold py-4 px-4 rounded-lg text-lg"
                >
                  ✓ Confirm Goal
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                {/* Top row - 3 most common results */}
                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={() => handleShotResult('goal', isOpponentShot)}
                    className="bg-green-500 hover:bg-green-600 text-white font-bold py-3 px-2 rounded text-sm"
                  >
                    Goal
                  </button>
                  <button
                    onClick={() => handleShotResult('save', isOpponentShot)}
                    className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-3 px-2 rounded text-sm"
                  >
                    Save
                  </button>
                  <button
                    onClick={() => handleShotResult('rebound', isOpponentShot)}
                    className="bg-cyan-500 hover:bg-cyan-600 text-white font-bold py-3 px-2 rounded text-sm"
                  >
                    Rebound
                  </button>
                </div>
                {/* Bottom row - 2 less common results */}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => handleShotResult('miss', isOpponentShot)}
                    className="bg-gray-500 hover:bg-gray-600 text-white font-bold py-3 px-2 rounded text-sm"
                  >
                    Miss
                  </button>
                  <button
                    onClick={() => handleShotResult('blocked', isOpponentShot)}
                    className="bg-orange-500 hover:bg-orange-600 text-white font-bold py-3 px-2 rounded text-sm"
                  >
                    Blocked
                  </button>
                </div>
              </div>
            )}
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
          <div className="flex items-center space-x-2">
            {/* Win Button */}
            <button
              onClick={handleFaceoffWon}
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
              onClick={handleFaceoffLost}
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

            {/* Time Adjust */}
            <div className="relative">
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

            {/* Escape Button */}
            <button
              onClick={() => setShowFaceoffButtons(false)}
              className="bg-gray-400 hover:bg-gray-500 text-white p-2 rounded-lg"
              title="Skip faceoff tracking"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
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
            <h3 className="text-2xl font-bold mb-4 text-center">Which Side Are You Defending?</h3>
            <p className="text-gray-600 text-center mb-8">
              Select which side of the rink your team is defending in Period 1. This ensures shot coordinates are tracked correctly.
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
                  <div className="text-sm opacity-90">Defending left goal</div>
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
                  <div className="text-sm opacity-90">Defending right goal</div>
                </div>
              </button>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm text-blue-800">
              <strong>Note:</strong> Your team will automatically switch sides between periods (standard hockey rules). This only sets your initial defending side for Period 1.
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

export default ShotTracking;