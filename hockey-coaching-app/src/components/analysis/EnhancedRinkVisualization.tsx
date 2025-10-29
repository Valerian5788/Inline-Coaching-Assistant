import React, { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import type { Shot } from '../../types';

interface EnhancedRinkVisualizationProps {
  ourShots: Shot[];
  opponentShots: Shot[];
  selectedZone?: string | null;
  onZoneClick?: (zone: string) => void;
}

const EnhancedRinkVisualization: React.FC<EnhancedRinkVisualizationProps> = ({
  ourShots,
  opponentShots,
  selectedZone,
  onZoneClick
}) => {
  const [showZones, setShowZones] = useState(false);
  const [heatmapMode, setHeatmapMode] = useState<'off' | 'density' | 'efficiency'>('off');
  const [showOurShots, setShowOurShots] = useState(true);
  const [showOpponentShots, setShowOpponentShots] = useState(true);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rinkRef = useRef<HTMLDivElement>(null);

  // Zone definitions based on your zones.png
  const zones = [
    // Defensive zones (red in image)
    { id: 'def_left', name: 'Def. Left', color: '#ef4444', x: 12.5, y: 25, width: 25, height: 50 },
    { id: 'def_center', name: 'Def. Center', color: '#ef4444', x: 12.5, y: 75, width: 25, height: 50 },
    { id: 'def_right', name: 'Def. Right', color: '#ef4444', x: 12.5, y: 125, width: 25, height: 50 },

    // Center zones (blue in image)
    { id: 'center_left', name: 'Center Left', color: '#3b82f6', x: 37.5, y: 25, width: 25, height: 50 },
    { id: 'center', name: 'Center', color: '#3b82f6', x: 37.5, y: 75, width: 25, height: 50 },
    { id: 'center_right', name: 'Center Right', color: '#3b82f6', x: 37.5, y: 125, width: 25, height: 50 },

    // Offensive zones (green in image)
    { id: 'off_left', name: 'Off. Left', color: '#22c55e', x: 62.5, y: 25, width: 25, height: 50 },
    { id: 'off_center', name: 'Off. Center', color: '#22c55e', x: 62.5, y: 75, width: 25, height: 50 },
    { id: 'off_right', name: 'Off. Right', color: '#22c55e', x: 62.5, y: 125, width: 25, height: 50 }
  ];

  // Estimate zone based on x,y coordinates - MUST BE BEFORE useMemo
  const estimateZone = useCallback((x: number, y: number): string => {
    // Convert normalized coordinates to zone
    const rinkX = x; // 0 = left (defensive), 1 = right (offensive)
    const rinkY = y; // 0 = top, 1 = bottom

    let zoneX = 'center';
    if (rinkX < 0.33) zoneX = 'def';
    else if (rinkX > 0.67) zoneX = 'off';

    let zoneY = 'center';
    if (rinkY < 0.33) zoneY = 'left';
    else if (rinkY > 0.67) zoneY = 'right';

    return `${zoneX}_${zoneY}`;
  }, []);

  // Calculate zone statistics
  const zoneStats = useMemo(() => {
    const stats: Record<string, { our: number, ourGoals: number, opp: number, oppGoals: number }> = {};

    zones.forEach(zone => {
      stats[zone.id] = { our: 0, ourGoals: 0, opp: 0, oppGoals: 0 };
    });

    // Count our shots by estimated zone
    ourShots.forEach(shot => {
      const zone = estimateZone(shot.x, shot.y);
      if (stats[zone]) {
        stats[zone].our++;
        if (shot.result === 'goal') {
          stats[zone].ourGoals++;
        }
      }
    });

    // Count opponent shots by estimated zone
    opponentShots.forEach(shot => {
      const zone = estimateZone(shot.x, shot.y);
      if (stats[zone]) {
        stats[zone].opp++;
        if (shot.result === 'goal') {
          stats[zone].oppGoals++;
        }
      }
    });

    return stats;
  }, [ourShots, opponentShots, estimateZone]);

  // Generate heatmap
  const generateHeatmap = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size
    canvas.width = 600;
    canvas.height = 300;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (heatmapMode === 'off') return;

    const shots = [...(showOurShots ? ourShots : []), ...(showOpponentShots ? opponentShots : [])];
    if (shots.length === 0) return;

    // Create heatmap data
    const gridSize = 20;
    const grid: number[][] = Array(Math.ceil(canvas.height / gridSize))
      .fill(null)
      .map(() => Array(Math.ceil(canvas.width / gridSize)).fill(0));

    shots.forEach(shot => {
      const x = Math.floor((shot.x * canvas.width) / gridSize);
      const y = Math.floor((shot.y * canvas.height) / gridSize);

      if (x >= 0 && x < grid[0].length && y >= 0 && y < grid.length) {
        if (heatmapMode === 'density') {
          grid[y][x] += 1;
        } else if (heatmapMode === 'efficiency' && shot.result === 'goal') {
          grid[y][x] += 2; // Goals weight more
        }
      }
    });

    // Find max value for normalization
    const maxValue = Math.max(...grid.flat());
    if (maxValue === 0) return;

    // Draw heatmap
    grid.forEach((row, y) => {
      row.forEach((value, x) => {
        if (value > 0) {
          const intensity = value / maxValue;
          const alpha = Math.min(intensity * 0.7, 0.7);

          const color = heatmapMode === 'efficiency'
            ? `rgba(34, 197, 94, ${alpha})` // Green for goals
            : `rgba(59, 130, 246, ${alpha})`; // Blue for density

          ctx.fillStyle = color;
          ctx.fillRect(x * gridSize, y * gridSize, gridSize, gridSize);
        }
      });
    });
  };

  useEffect(() => {
    generateHeatmap();
  }, [heatmapMode, showOurShots, showOpponentShots, ourShots, opponentShots]);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200">
      {/* Controls */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h3 className="text-lg font-semibold">Rink Analysis</h3>

          <div className="flex flex-wrap items-center gap-3">
            {/* Zone Toggle */}
            <button
              onClick={() => setShowZones(!showZones)}
              className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                showZones
                  ? 'bg-blue-100 text-blue-700'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {showZones ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
              <span>Zones</span>
            </button>

            {/* Heatmap Mode */}
            <select
              value={heatmapMode}
              onChange={(e) => setHeatmapMode(e.target.value as any)}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="off">No Heatmap</option>
              <option value="density">Shot Density</option>
              <option value="efficiency">Goal Efficiency</option>
            </select>

            {/* Shot Type Toggles */}
            {ourShots.length > 0 && (
              <button
                onClick={() => setShowOurShots(!showOurShots)}
                className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  showOurShots
                    ? 'bg-blue-100 text-blue-700'
                    : 'bg-gray-100 text-gray-600'
                }`}
              >
                <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                <span>Our Shots</span>
              </button>
            )}

            {opponentShots.length > 0 && (
              <button
                onClick={() => setShowOpponentShots(!showOpponentShots)}
                className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  showOpponentShots
                    ? 'bg-red-100 text-red-700'
                    : 'bg-gray-100 text-gray-600'
                }`}
              >
                <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                <span>Opp Shots</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Rink Visualization */}
      <div className="p-6">
        <div
          ref={rinkRef}
          className="relative bg-white border-2 border-gray-300 rounded-lg mx-auto"
          style={{ width: '600px', height: '300px' }}
        >
          {/* Heatmap Canvas */}
          <canvas
            ref={canvasRef}
            className="absolute inset-0 rounded-lg"
            style={{ width: '600px', height: '300px' }}
          />

          {/* Zone Overlays */}
          {showZones && zones.map(zone => (
            <div
              key={zone.id}
              onClick={() => onZoneClick?.(zone.id)}
              className={`absolute border-2 border-dashed cursor-pointer transition-all duration-200 ${
                selectedZone === zone.id
                  ? 'bg-opacity-30 border-opacity-100'
                  : 'bg-opacity-10 border-opacity-50 hover:bg-opacity-20'
              }`}
              style={{
                left: `${(zone.x / 100) * 600}px`,
                top: `${(zone.y / 300) * 300}px`,
                width: `${(zone.width / 100) * 600}px`,
                height: `${(zone.height / 300) * 300}px`,
                backgroundColor: zone.color,
                borderColor: zone.color
              }}
            >
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="bg-white bg-opacity-90 px-2 py-1 rounded text-xs font-medium">
                  {zone.name}
                  <div className="text-xs text-gray-600">
                    {zoneStats[zone.id]?.our || 0} / {zoneStats[zone.id]?.opp || 0}
                  </div>
                </div>
              </div>
            </div>
          ))}

          {/* Rink outline and details */}
          <div className="absolute inset-2 border border-gray-400 rounded-lg">
            {/* Center line */}
            <div className="absolute top-0 bottom-0 left-1/2 w-0.5 bg-gray-400"></div>

            {/* Goal creases */}
            <div className="absolute top-1/2 left-2 w-8 h-16 border border-gray-400 rounded-r-lg transform -translate-y-1/2"></div>
            <div className="absolute top-1/2 right-2 w-8 h-16 border border-gray-400 rounded-l-lg transform -translate-y-1/2"></div>

            {/* Center circle */}
            <div className="absolute top-1/2 left-1/2 w-20 h-20 border border-gray-400 rounded-full transform -translate-x-1/2 -translate-y-1/2"></div>
          </div>

          {/* Shot dots */}
          {showOurShots && ourShots.map((shot) => (
            <div
              key={`our-${shot.id}`}
              className={`absolute rounded-full ${
                shot.result === 'goal'
                  ? 'w-3 h-3 bg-blue-700 ring-2 ring-blue-300'
                  : 'w-2 h-2 bg-blue-500'
              }`}
              style={{
                left: `${shot.x * 596 + 2}px`,
                top: `${shot.y * 296 + 2}px`,
                transform: 'translate(-50%, -50%)'
              }}
              title={`Our ${shot.result} - Period ${shot.period}`}
            />
          ))}

          {showOpponentShots && opponentShots.map((shot) => (
            <div
              key={`opp-${shot.id}`}
              className={`absolute rounded-full ${
                shot.result === 'goal'
                  ? 'w-3 h-3 bg-red-700 ring-2 ring-red-300'
                  : shot.result === 'save'
                  ? 'w-2 h-2 bg-green-500'
                  : 'w-2 h-2 bg-red-500'
              }`}
              style={{
                left: `${shot.x * 596 + 2}px`,
                top: `${shot.y * 296 + 2}px`,
                transform: 'translate(-50%, -50%)'
              }}
              title={`Opponent ${shot.result} - Period ${shot.period}`}
            />
          ))}
        </div>

        {/* Legend */}
        <div className="flex justify-center space-x-6 mt-4 text-sm">
          {showOurShots && (
            <>
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                <span>Our Shots</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-blue-700 rounded-full ring-2 ring-blue-300"></div>
                <span>Our Goals</span>
              </div>
            </>
          )}
          {showOpponentShots && (
            <>
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                <span>Opp Shots</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span>Our Saves</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-red-700 rounded-full ring-2 ring-red-300"></div>
                <span>Goals Against</span>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default EnhancedRinkVisualization;