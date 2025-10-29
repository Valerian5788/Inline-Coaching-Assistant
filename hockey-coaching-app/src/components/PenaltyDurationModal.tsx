import React from 'react';
import { X, Zap, Shield } from 'lucide-react';

interface PenaltyDurationModalProps {
  penaltyType: 'powerplay' | 'penalty_kill';
  onSelect: (duration: number) => void;
  onCancel: () => void;
}

const PenaltyDurationModal: React.FC<PenaltyDurationModalProps> = ({
  penaltyType,
  onSelect,
  onCancel
}) => {
  const isPowerplay = penaltyType === 'powerplay';

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl p-6 max-w-sm w-full">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            {isPowerplay ? (
              <Zap className="w-6 h-6 text-blue-600" />
            ) : (
              <Shield className="w-6 h-6 text-red-600" />
            )}
            <h2 className="text-xl font-bold text-gray-900">
              {isPowerplay ? 'Start Powerplay' : 'Start Penalty Kill'}
            </h2>
          </div>
          <button
            onClick={onCancel}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-gray-600 mb-6 text-center">
          Select penalty duration
        </p>

        <div className="space-y-3">
          <button
            onClick={() => onSelect(120)} // 2 minutes = 120 seconds
            className={`w-full py-4 px-6 rounded-lg border-2 font-semibold text-lg transition-all ${
              isPowerplay
                ? 'border-blue-500 bg-blue-50 hover:bg-blue-100 text-blue-700'
                : 'border-red-500 bg-red-50 hover:bg-red-100 text-red-700'
            }`}
          >
            2 Minutes
          </button>

          <button
            onClick={() => onSelect(300)} // 5 minutes = 300 seconds
            className={`w-full py-4 px-6 rounded-lg border-2 font-semibold text-lg transition-all ${
              isPowerplay
                ? 'border-blue-500 bg-blue-50 hover:bg-blue-100 text-blue-700'
                : 'border-red-500 bg-red-50 hover:bg-red-100 text-red-700'
            }`}
          >
            5 Minutes
          </button>
        </div>

        <button
          onClick={onCancel}
          className="w-full mt-4 py-2 text-gray-600 hover:text-gray-800 font-medium"
        >
          Cancel
        </button>
      </div>
    </div>
  );
};

export default PenaltyDurationModal;
