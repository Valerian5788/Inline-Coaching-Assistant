/**
 * Feature Flags Configuration
 *
 * Use these flags to enable/disable features during development.
 * Set to `false` to hide features from the UI while keeping code intact.
 */

export const FEATURE_FLAGS = {
  // Training & Practice Features
  ENABLE_TRAINING: false,           // Drill Designer, Practice Planner
  ENABLE_TACTICAL_DRAWINGS: false,  // Draw Play / Tactical Board in Live Tracking

  // Core Features (Always enabled for MVP)
  ENABLE_LIVE_TRACKING: true,
  ENABLE_QUICK_STATS: true,
  ENABLE_DATA_ANALYSIS: true,
  ENABLE_TEAMS: true,
  ENABLE_GAMES: true,
  ENABLE_SEASONS: true,
} as const;

// Helper function to check if a feature is enabled
export const isFeatureEnabled = (feature: keyof typeof FEATURE_FLAGS): boolean => {
  return FEATURE_FLAGS[feature];
};
