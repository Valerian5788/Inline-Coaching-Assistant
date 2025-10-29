import React, { useState, useEffect } from 'react';
import { X, Plus, Search, Tag as TagIcon, Calendar, Clock, Shield, Target, Users } from 'lucide-react';
import type { Team, TrackedTeam, TrackingScope } from '../types';
import { dbHelpers } from '../db';
import { useAuth } from '../contexts/AuthContext';

interface GameAnalysisFormProps {
  teams: Team[];
  onSubmit: (formData: GameAnalysisFormData) => Promise<void>;
  onCancel: () => void;
  onTeamCreated?: () => Promise<void>; // Callback to reload teams
}

export interface GameAnalysisFormData {
  homeTeamId: string;
  awayTeamId: string;
  date: string;
  time: string;
  tags: string[];
  league: string;
  trackedTeam: TrackedTeam;
  trackingScope: TrackingScope; // RENAMED: trackingMode -> trackingScope ('attack' | 'defense' | 'both')
  periods: number;
  periodMinutes: number;
  hasOvertime: boolean;
}

interface QuickTeamFormData {
  name: string;
  shortName: string;
  color: string;
}

const PRESET_COLORS = [
  '#3B82F6', // Blue
  '#EF4444', // Red
  '#10B981', // Green
  '#F59E0B', // Amber
  '#8B5CF6', // Purple
  '#EC4899', // Pink
  '#14B8A6', // Teal
  '#F97316', // Orange
];

const GameAnalysisForm: React.FC<GameAnalysisFormProps> = ({ teams, onSubmit, onCancel, onTeamCreated }) => {
  const { currentUser } = useAuth();
  const [allTags, setAllTags] = useState<string[]>([]);
  const [showQuickTeamModal, setShowQuickTeamModal] = useState<'home' | 'away' | null>(null);
  const [searchHome, setSearchHome] = useState('');
  const [searchAway, setSearchAway] = useState('');
  const [showHomeDropdown, setShowHomeDropdown] = useState(false);
  const [showAwayDropdown, setShowAwayDropdown] = useState(false);
  const [tagInput, setTagInput] = useState('');
  const [showTagSuggestions, setShowTagSuggestions] = useState(false);

  const [formData, setFormData] = useState<GameAnalysisFormData>({
    homeTeamId: '',
    awayTeamId: '',
    date: new Date().toISOString().split('T')[0],
    time: '19:00',
    tags: [],
    league: '',
    trackedTeam: 'both',
    trackingScope: 'both', // RENAMED: trackingMode -> trackingScope
    periods: 2,
    periodMinutes: 25,
    hasOvertime: true
  });

  const [quickTeamForm, setQuickTeamForm] = useState<QuickTeamFormData>({
    name: '',
    shortName: '',
    color: PRESET_COLORS[0]
  });

  // Load all unique tags from existing games
  useEffect(() => {
    const loadTags = async () => {
      try {
        const allGames = await dbHelpers.getAllGames();
        const tagSet = new Set<string>();
        allGames.forEach(game => {
          if (game.tags) {
            game.tags.forEach(tag => tagSet.add(tag));
          }
        });
        setAllTags(Array.from(tagSet).sort());
      } catch (error) {
        console.error('Error loading tags:', error);
      }
    };
    loadTags();
  }, []);

  // Filter analyzed teams
  const analyzedTeams = teams.filter(t => t.teamType === 'analyzed');

  // Filtered teams based on search
  const filteredHomeTeams = analyzedTeams.filter(t =>
    t.name.toLowerCase().includes(searchHome.toLowerCase()) ||
    t.shortName.toLowerCase().includes(searchHome.toLowerCase())
  );

  const filteredAwayTeams = analyzedTeams.filter(t =>
    t.name.toLowerCase().includes(searchAway.toLowerCase()) ||
    t.shortName.toLowerCase().includes(searchAway.toLowerCase())
  );

  // Tag suggestions based on input (case-insensitive, exclude already selected)
  const tagSuggestions = allTags.filter(tag => {
    const matchesInput = tag.toLowerCase().includes(tagInput.toLowerCase());
    const notAlreadySelected = !formData.tags.some(
      selectedTag => selectedTag.toLowerCase() === tag.toLowerCase()
    );
    return matchesInput && notAlreadySelected;
  });

  const handleQuickTeamCreate = async () => {
    if (!quickTeamForm.name.trim() || !currentUser) return;

    try {
      const newTeam: Team = {
        id: crypto.randomUUID(),
        name: quickTeamForm.name.trim(),
        shortName: quickTeamForm.shortName.trim() || quickTeamForm.name.substring(0, 4).toUpperCase(),
        color: quickTeamForm.color,
        players: [],
        teamType: 'analyzed',
        userId: currentUser.uid
      };

      await dbHelpers.createTeam(newTeam);

      // Set the newly created team in the form
      if (showQuickTeamModal === 'home') {
        setFormData(prev => ({ ...prev, homeTeamId: newTeam.id }));
        setSearchHome(newTeam.name);
      } else if (showQuickTeamModal === 'away') {
        setFormData(prev => ({ ...prev, awayTeamId: newTeam.id }));
        setSearchAway(newTeam.name);
      }

      // Reset and close modal
      setQuickTeamForm({
        name: '',
        shortName: '',
        color: PRESET_COLORS[0]
      });
      setShowQuickTeamModal(null);

      // Reload teams list via callback (no page refresh!)
      if (onTeamCreated) {
        await onTeamCreated();
      }
    } catch (error) {
      console.error('Error creating team:', error);
      alert('Failed to create team');
    }
  };

  const handleAddTag = (tag: string) => {
    const trimmedTag = tag.trim();
    if (!trimmedTag) return;

    // Check for case-insensitive duplicates in current tags
    const isDuplicate = formData.tags.some(
      existingTag => existingTag.toLowerCase() === trimmedTag.toLowerCase()
    );

    if (!isDuplicate) {
      // Check if this exact tag exists in allTags (for consistency)
      const existingTag = allTags.find(t => t.toLowerCase() === trimmedTag.toLowerCase());
      const tagToAdd = existingTag || trimmedTag; // Use existing tag if found, otherwise new tag

      setFormData(prev => ({ ...prev, tags: [...prev.tags, tagToAdd] }));
      setTagInput('');
      setShowTagSuggestions(false);
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove)
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.homeTeamId || !formData.awayTeamId) {
      alert('Please select both home and away teams');
      return;
    }

    if (formData.homeTeamId === formData.awayTeamId) {
      alert('Home and away teams must be different');
      return;
    }

    await onSubmit(formData);
  };

  return (
    <>
      <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-md p-6 space-y-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-bold text-gray-900">Create Game Analysis</h3>
          <button
            type="button"
            onClick={onCancel}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tracking Mode Selection */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <label className="block text-sm font-semibold text-gray-900 mb-3">
            Tracking Mode
          </label>
          <div className="grid grid-cols-3 gap-3">
            <button
              type="button"
              onClick={() => setFormData(prev => ({ ...prev, trackedTeam: 'home', trackingScope: 'attack' }))}
              className={`p-3 rounded-lg border-2 transition-all ${
                formData.trackedTeam === 'home'
                  ? 'border-blue-500 bg-blue-100'
                  : 'border-gray-300 bg-white hover:border-blue-300'
              }`}
            >
              <Target className="w-5 h-5 mx-auto mb-1 text-blue-600" />
              <div className="text-sm font-medium">Home Only</div>
              <div className="text-xs text-gray-600">Track home team</div>
            </button>

            <button
              type="button"
              onClick={() => setFormData(prev => ({ ...prev, trackedTeam: 'away', trackingScope: 'attack' }))}
              className={`p-3 rounded-lg border-2 transition-all ${
                formData.trackedTeam === 'away'
                  ? 'border-red-500 bg-red-100'
                  : 'border-gray-300 bg-white hover:border-red-300'
              }`}
            >
              <Shield className="w-5 h-5 mx-auto mb-1 text-red-600" />
              <div className="text-sm font-medium">Away Only</div>
              <div className="text-xs text-gray-600">Track away team</div>
            </button>

            <button
              type="button"
              onClick={() => setFormData(prev => ({ ...prev, trackedTeam: 'both', trackingScope: 'both' }))}
              className={`p-3 rounded-lg border-2 transition-all ${
                formData.trackedTeam === 'both'
                  ? 'border-green-500 bg-green-100'
                  : 'border-gray-300 bg-white hover:border-green-300'
              }`}
            >
              <Users className="w-5 h-5 mx-auto mb-1 text-green-600" />
              <div className="text-sm font-medium">Both Teams</div>
              <div className="text-xs text-gray-600">Complete data</div>
            </button>
          </div>
        </div>

        {/* Team Selection */}
        <div className="grid grid-cols-2 gap-4">
          {/* Home Team */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Home Team *
            </label>
            <div className="relative">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  value={searchHome}
                  onChange={(e) => {
                    setSearchHome(e.target.value);
                    setShowHomeDropdown(true);
                  }}
                  onFocus={() => setShowHomeDropdown(true)}
                  onBlur={() => setTimeout(() => setShowHomeDropdown(false), 200)}
                  placeholder="Search teams..."
                  className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              {searchHome && showHomeDropdown && (
                <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-48 overflow-y-auto">
                  {filteredHomeTeams.length > 0 ? (
                    filteredHomeTeams.map(team => (
                      <button
                        key={team.id}
                        type="button"
                        onClick={() => {
                          setFormData(prev => ({ ...prev, homeTeamId: team.id }));
                          setSearchHome(team.name);
                          setShowHomeDropdown(false);
                        }}
                        className="w-full text-left px-4 py-2 hover:bg-gray-100 flex items-center space-x-2"
                      >
                        <div
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: team.color }}
                        />
                        <span className="font-medium">{team.name}</span>
                        <span className="text-sm text-gray-500">({team.shortName})</span>
                      </button>
                    ))
                  ) : (
                    <div className="px-4 py-2 text-sm text-gray-500">No teams found</div>
                  )}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setShowQuickTeamModal('home')}
              className="mt-2 text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center"
            >
              <Plus className="w-4 h-4 mr-1" />
              Create New Team
            </button>
          </div>

          {/* Away Team */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Away Team *
            </label>
            <div className="relative">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  value={searchAway}
                  onChange={(e) => {
                    setSearchAway(e.target.value);
                    setShowAwayDropdown(true);
                  }}
                  onFocus={() => setShowAwayDropdown(true)}
                  onBlur={() => setTimeout(() => setShowAwayDropdown(false), 200)}
                  placeholder="Search teams..."
                  className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              {searchAway && showAwayDropdown && (
                <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-48 overflow-y-auto">
                  {filteredAwayTeams.length > 0 ? (
                    filteredAwayTeams.map(team => (
                      <button
                        key={team.id}
                        type="button"
                        onClick={() => {
                          setFormData(prev => ({ ...prev, awayTeamId: team.id }));
                          setSearchAway(team.name);
                          setShowAwayDropdown(false);
                        }}
                        className="w-full text-left px-4 py-2 hover:bg-gray-100 flex items-center space-x-2"
                      >
                        <div
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: team.color }}
                        />
                        <span className="font-medium">{team.name}</span>
                        <span className="text-sm text-gray-500">({team.shortName})</span>
                      </button>
                    ))
                  ) : (
                    <div className="px-4 py-2 text-sm text-gray-500">No teams found</div>
                  )}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setShowQuickTeamModal('away')}
              className="mt-2 text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center"
            >
              <Plus className="w-4 h-4 mr-1" />
              Create New Team
            </button>
          </div>
        </div>

        {/* Date and Time */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Calendar className="w-4 h-4 inline mr-1" />
              Date *
            </label>
            <input
              type="date"
              value={formData.date}
              onChange={(e) => setFormData(prev => ({ ...prev, date: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
            <p className="text-xs text-gray-500 mt-1">Past dates allowed for historical games</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Clock className="w-4 h-4 inline mr-1" />
              Time *
            </label>
            <input
              type="time"
              value={formData.time}
              onChange={(e) => setFormData(prev => ({ ...prev, time: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>
        </div>

        {/* Tags */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <TagIcon className="w-4 h-4 inline mr-1" />
            Tags (for filtering)
          </label>
          <div className="relative">
            <input
              type="text"
              value={tagInput}
              onChange={(e) => {
                setTagInput(e.target.value);
                setShowTagSuggestions(true);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddTag(tagInput);
                }
              }}
              placeholder="Type tag and press Enter..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />

            {/* Tag Suggestions */}
            {showTagSuggestions && tagInput && tagSuggestions.length > 0 && (
              <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-48 overflow-y-auto">
                {tagSuggestions.map(tag => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => handleAddTag(tag)}
                    className="w-full text-left px-4 py-2 hover:bg-gray-100 text-sm"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Selected Tags */}
          {formData.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-2">
              {formData.tags.map(tag => (
                <span
                  key={tag}
                  className="inline-flex items-center bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm"
                >
                  {tag}
                  <button
                    type="button"
                    onClick={() => handleRemoveTag(tag)}
                    className="ml-2 text-blue-600 hover:text-blue-800"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* League (Optional) */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            League / Competition (Optional)
          </label>
          <input
            type="text"
            value={formData.league}
            onChange={(e) => setFormData(prev => ({ ...prev, league: e.target.value }))}
            placeholder="e.g., Ligue Elite, NHL, etc."
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        {/* Game Parameters */}
        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Periods
            </label>
            <select
              value={formData.periods}
              onChange={(e) => setFormData(prev => ({ ...prev, periods: Number(e.target.value) }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value={2}>2 Periods</option>
              <option value={3}>3 Periods</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Duration (min)
            </label>
            <select
              value={formData.periodMinutes}
              onChange={(e) => setFormData(prev => ({ ...prev, periodMinutes: Number(e.target.value) }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value={15}>15 min</option>
              <option value={20}>20 min</option>
              <option value={25}>25 min</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Overtime
            </label>
            <div className="flex items-center h-10">
              <input
                type="checkbox"
                checked={formData.hasOvertime}
                onChange={(e) => setFormData(prev => ({ ...prev, hasOvertime: e.target.checked }))}
                className="w-5 h-5 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
              />
              <span className="ml-2 text-sm text-gray-700">Yes</span>
            </div>
          </div>
        </div>

        {/* Submit Buttons */}
        <div className="flex space-x-3 pt-4 border-t">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 bg-gray-500 hover:bg-gray-600 text-white font-bold py-3 px-4 rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg transition-colors"
          >
            Create Game
          </button>
        </div>
      </form>

      {/* Quick Team Creation Modal */}
      {showQuickTeamModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl p-6 max-w-md w-full">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-gray-900">
                Create {showQuickTeamModal === 'home' ? 'Home' : 'Away'} Team
              </h3>
              <button
                onClick={() => setShowQuickTeamModal(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Team Name *
                </label>
                <input
                  type="text"
                  value={quickTeamForm.name}
                  onChange={(e) => {
                    const name = e.target.value;
                    setQuickTeamForm(prev => ({
                      ...prev,
                      name,
                      shortName: name.substring(0, 4).toUpperCase()
                    }));
                  }}
                  placeholder="e.g., Boston Bruins"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  autoFocus
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Short Name (Max 4 chars) *
                </label>
                <input
                  type="text"
                  value={quickTeamForm.shortName}
                  onChange={(e) => setQuickTeamForm(prev => ({ ...prev, shortName: e.target.value.substring(0, 4).toUpperCase() }))}
                  placeholder="e.g., BOS"
                  maxLength={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Team Color
                </label>
                <div className="grid grid-cols-8 gap-2">
                  {PRESET_COLORS.map(color => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setQuickTeamForm(prev => ({ ...prev, color }))}
                      className={`w-8 h-8 rounded-full border-2 transition-all ${
                        quickTeamForm.color === color ? 'border-gray-900 scale-110' : 'border-gray-300'
                      }`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="flex space-x-3 mt-6">
              <button
                onClick={() => setShowQuickTeamModal(null)}
                className="flex-1 bg-gray-500 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded-lg"
              >
                Cancel
              </button>
              <button
                onClick={handleQuickTeamCreate}
                disabled={!quickTeamForm.name.trim() || !quickTeamForm.shortName.trim()}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Create Team
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default GameAnalysisForm;
