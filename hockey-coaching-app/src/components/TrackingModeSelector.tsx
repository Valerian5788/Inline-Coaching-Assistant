import React, { useState } from 'react';
import { Shield, Target, Users, Info, CheckCircle } from 'lucide-react';
import type { TrackingScope } from '../types';

interface TrackingModeSelectorProps {
  currentMode?: TrackingScope;
  onModeSelect: (mode: TrackingScope) => void;
  onCancel?: () => void;
  showCancel?: boolean;
}

const TrackingModeSelector: React.FC<TrackingModeSelectorProps> = ({
  currentMode = 'attack',
  onModeSelect,
  onCancel,
  showCancel = false
}) => {
  const [selectedMode, setSelectedMode] = useState<TrackingScope>(currentMode);
  const [showConfirmation, setShowConfirmation] = useState(false);

  const modes = [
    {
      id: 'attack' as TrackingScope,
      name: 'Attack Tracking',
      description: 'Track our shots and opponent goals against us',
      icon: Target,
      color: 'blue',
      details: [
        'Single tap: Our shot (Goal/Save/Miss/Blocked)',
        'Double tap: Goal against us',
        'Track faceoffs won/lost',
        'Focus on offensive performance'
      ]
    },
    {
      id: 'defense' as TrackingScope,
      name: 'Defense Tracking',
      description: 'Track opponent shots and our goals',
      icon: Shield,
      color: 'red',
      details: [
        'Single tap: Opponent shot (Goal/Save/Miss/Blocked)',
        'Double tap: Our goal (excluded from shooting %)',
        'Track faceoffs won/lost',
        'Focus on defensive performance'
      ]
    },
    {
      id: 'both' as TrackingScope,
      name: 'Complete Tracking',
      description: 'Track everything - both offense and defense',
      icon: Users,
      color: 'green',
      details: [
        'Single tap: Our shot (Goal/Save/Miss/Blocked)',
        'Double tap: Opponent shot (Goal/Save/Miss/Blocked)',
        'Track faceoffs won/lost',
        'Complete game analysis with all stats'
      ]
    }
  ];

  const handleConfirm = () => {
    onModeSelect(selectedMode);
    setShowConfirmation(false);
  };

  const getColorClasses = (color: string, isSelected: boolean) => {
    const colorMap = {
      blue: {
        border: isSelected ? 'border-blue-500 ring-2 ring-blue-200' : 'border-blue-200 hover:border-blue-300',
        bg: isSelected ? 'bg-blue-50' : 'bg-white hover:bg-blue-25',
        icon: 'text-blue-600',
        button: 'bg-blue-600 hover:bg-blue-700'
      },
      red: {
        border: isSelected ? 'border-red-500 ring-2 ring-red-200' : 'border-red-200 hover:border-red-300',
        bg: isSelected ? 'bg-red-50' : 'bg-white hover:bg-red-25',
        icon: 'text-red-600',
        button: 'bg-red-600 hover:bg-red-700'
      },
      green: {
        border: isSelected ? 'border-green-500 ring-2 ring-green-200' : 'border-green-200 hover:border-green-300',
        bg: isSelected ? 'bg-green-50' : 'bg-white hover:bg-green-25',
        icon: 'text-green-600',
        button: 'bg-green-600 hover:bg-green-700'
      }
    };
    return colorMap[color as keyof typeof colorMap];
  };

  if (showConfirmation) {
    const selectedModeData = modes.find(m => m.id === selectedMode)!;
    const colors = getColorClasses(selectedModeData.color, true);

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-lg shadow-xl p-6 max-w-md w-full">
          <div className="text-center mb-6">
            <div className={`mx-auto w-16 h-16 ${colors.bg} rounded-full flex items-center justify-center mb-4`}>
              <selectedModeData.icon className={`w-8 h-8 ${colors.icon}`} />
            </div>
            <h3 className="text-xl font-bold text-gray-900">Confirm Tracking Mode</h3>
            <p className="text-gray-600 mt-2">
              You've selected <span className="font-semibold">{selectedModeData.name}</span>
            </p>
          </div>

          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <h4 className="font-semibold text-gray-900 mb-2">How it works:</h4>
            <ul className="text-sm text-gray-700 space-y-1">
              {selectedModeData.details.map((detail, index) => (
                <li key={index} className="flex items-center">
                  <CheckCircle className="w-4 h-4 text-green-500 mr-2 flex-shrink-0" />
                  {detail}
                </li>
              ))}
            </ul>
          </div>

          <div className="flex space-x-3">
            <button
              onClick={() => setShowConfirmation(false)}
              className="flex-1 bg-gray-500 hover:bg-gray-600 text-white font-bold py-3 px-4 rounded-lg"
            >
              Back
            </button>
            <button
              onClick={handleConfirm}
              className={`flex-1 ${colors.button} text-white font-bold py-3 px-4 rounded-lg`}
            >
              Start Tracking
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl p-6 max-w-2xl w-full max-h-screen overflow-y-auto">
        <div className="text-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Select Tracking Mode</h2>
          <p className="text-gray-600">
            Choose how you want to track data during this game.
          </p>
          <p className="text-sm text-orange-600 font-semibold mt-2">
            ⚠️ Cannot be changed once the game starts
          </p>
        </div>

        <div className="space-y-4 mb-6">
          {modes.map((mode) => {
            const isSelected = selectedMode === mode.id;
            const colors = getColorClasses(mode.color, isSelected);

            return (
              <div
                key={mode.id}
                onClick={() => setSelectedMode(mode.id)}
                className={`border-2 rounded-lg p-4 cursor-pointer transition-all ${colors.border} ${colors.bg}`}
              >
                <div className="flex items-start space-x-4">
                  <div className={`flex-shrink-0 w-12 h-12 ${isSelected ? colors.bg : 'bg-gray-100'} rounded-lg flex items-center justify-center`}>
                    <mode.icon className={`w-6 h-6 ${colors.icon}`} />
                  </div>

                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <h3 className="text-lg font-semibold text-gray-900">{mode.name}</h3>
                      {isSelected && (
                        <CheckCircle className="w-5 h-5 text-green-500" />
                      )}
                    </div>
                    <p className="text-gray-600 mb-3">{mode.description}</p>

                    <div className="text-sm text-gray-700">
                      {mode.details.map((detail, index) => (
                        <div key={index} className="flex items-center mb-1">
                          <div className="w-1 h-1 bg-gray-400 rounded-full mr-2 flex-shrink-0"></div>
                          {detail}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <div className="flex items-start space-x-2">
            <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-blue-800">
              <p className="font-semibold mb-1">Pro Tip:</p>
              <p>
                Start with <strong>Attack Tracking</strong> if you're new to this system.
                You can review and change your selection on the next screen before starting the game.
              </p>
            </div>
          </div>
        </div>

        <div className="flex space-x-3">
          {showCancel && (
            <button
              onClick={onCancel}
              className="flex-1 bg-gray-500 hover:bg-gray-600 text-white font-bold py-3 px-4 rounded-lg"
            >
              Cancel
            </button>
          )}
          <button
            onClick={() => setShowConfirmation(true)}
            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg"
          >
            Continue with {modes.find(m => m.id === selectedMode)?.name}
          </button>
        </div>
      </div>
    </div>
  );
};

export default TrackingModeSelector;