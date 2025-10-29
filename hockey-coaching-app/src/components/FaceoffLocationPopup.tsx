import React from 'react';
import type { FaceoffZone } from '../types';
import { Shield, Crosshair, Circle } from 'lucide-react';

interface FaceoffLocationPopupProps {
  onSelect: (zone: FaceoffZone) => void;
  onCancel?: () => void;
}

const FaceoffLocationPopup: React.FC<FaceoffLocationPopupProps> = ({ onSelect, onCancel }) => {
  const handleZoneClick = (zone: FaceoffZone) => {
    // Immediate feedback
    onSelect(zone);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full p-6 animate-fade-in">
        {/* Header */}
        <div className="text-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Faceoff Location</h2>
          <p className="text-sm text-gray-600">Where is the faceoff being taken?</p>
        </div>

        {/* Zone Selection Grid */}
        <div className="grid grid-cols-3 gap-3 mb-4">
          {/* Top Row - Defensive Zones */}
          <button
            onClick={() => handleZoneClick('defensive_left')}
            className="flex flex-col items-center justify-center bg-blue-50 hover:bg-blue-100 border-2 border-blue-300 rounded-lg p-4 transition-all hover:scale-105 active:scale-95"
          >
            <Shield className="w-8 h-8 text-blue-600 mb-2" />
            <span className="text-sm font-semibold text-blue-900">DEF LEFT</span>
            <span className="text-xs text-blue-600 mt-1">◀️ Our Zone</span>
          </button>

          <button
            onClick={() => handleZoneClick('center_ice')}
            className="flex flex-col items-center justify-center bg-gray-50 hover:bg-gray-100 border-2 border-gray-400 rounded-lg p-4 transition-all hover:scale-105 active:scale-95"
          >
            <Circle className="w-8 h-8 text-gray-700 mb-2" />
            <span className="text-sm font-semibold text-gray-900">CENTER</span>
            <span className="text-xs text-gray-600 mt-1">⚫ Neutral</span>
          </button>

          <button
            onClick={() => handleZoneClick('defensive_right')}
            className="flex flex-col items-center justify-center bg-blue-50 hover:bg-blue-100 border-2 border-blue-300 rounded-lg p-4 transition-all hover:scale-105 active:scale-95"
          >
            <Shield className="w-8 h-8 text-blue-600 mb-2" />
            <span className="text-sm font-semibold text-blue-900">DEF RIGHT</span>
            <span className="text-xs text-blue-600 mt-1">Our Zone ▶️</span>
          </button>

          {/* Bottom Row - Offensive Zones + Spacer */}
          <button
            onClick={() => handleZoneClick('offensive_left')}
            className="flex flex-col items-center justify-center bg-green-50 hover:bg-green-100 border-2 border-green-300 rounded-lg p-4 transition-all hover:scale-105 active:scale-95"
          >
            <Crosshair className="w-8 h-8 text-green-600 mb-2" />
            <span className="text-sm font-semibold text-green-900">ATT LEFT</span>
            <span className="text-xs text-green-600 mt-1">◀️ Their Zone</span>
          </button>

          {/* Empty spacer for layout */}
          <div className="invisible"></div>

          <button
            onClick={() => handleZoneClick('offensive_right')}
            className="flex flex-col items-center justify-center bg-green-50 hover:bg-green-100 border-2 border-green-300 rounded-lg p-4 transition-all hover:scale-105 active:scale-95"
          >
            <Crosshair className="w-8 h-8 text-green-600 mb-2" />
            <span className="text-sm font-semibold text-green-900">ATT RIGHT</span>
            <span className="text-xs text-green-600 mt-1">Their Zone ▶️</span>
          </button>
        </div>

        {/* Optional cancel button (if needed) */}
        {onCancel && (
          <button
            onClick={onCancel}
            className="w-full mt-3 px-4 py-2 text-sm text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors"
          >
            Cancel
          </button>
        )}

        {/* Visual Guide */}
        <div className="mt-4 pt-4 border-t border-gray-200">
          <p className="text-xs text-gray-500 text-center">
            Tap a zone to record the faceoff location
          </p>
        </div>
      </div>
    </div>
  );
};

export default FaceoffLocationPopup;
