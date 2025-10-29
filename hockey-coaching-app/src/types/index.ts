export type Position = 'D' | 'F' | 'G';
export type AnalysisMode = 'own_team' | 'game_analysis';
export type TeamType = 'own' | 'analyzed';
export type TrackedTeam = 'home' | 'away' | 'both';

// Refactor: Renamed from TrackingMode to TrackingScope to avoid conflict with new trackingMode field
export type TrackingScope = 'attack' | 'defense' | 'both';

// New types for data architecture refactor
export type TrackingMode = 'COACH' | 'ANALYST';
export type DataVisibility = 'PRIVATE' | 'SHARED';


export interface Team {
  id: string;
  name: string;
  shortName: string;
  color: string;
  players: Player[];
  teamType?: TeamType; // 'own' for coached teams, 'analyzed' for scouted teams
  userId: string; // Owner of this team
}

export interface Player {
  id: string;
  firstName: string;
  lastName: string;
  jerseyNumber: number;
  position: Position;
  teamId: string;
  userId: string; // Owner of this player
}

export type SeasonType = 'regular' | 'playoffs' | 'tournament';
export type SeasonStatus = 'upcoming' | 'active' | 'completed';

export interface Season {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  type: SeasonType;
  status: SeasonStatus;
  description?: string;
  userId: string; // Owner of this season
}

export type GameStatus = 'planned' | 'live' | 'archived';
export type TeamSide = 'home' | 'away';
export type RinkSide = 'left' | 'right';
export type GameSituation = 'even_strength' | 'powerplay' | 'penalty_kill';

export interface Game {
  id: string;

  // ==========================================
  // CORE TEAM REFERENCES (Refactored Architecture)
  // ==========================================
  homeTeamId: string;              // ALWAYS a real team ID (both COACH and ANALYST)
  awayTeamId?: string | null;      // Real team ID ONLY for ANALYST mode, NULL/undefined for COACH
  opponentName?: string | null;    // String ONLY for COACH mode, NULL/undefined for ANALYST

  // ==========================================
  // DATA ARCHITECTURE (New Fields)
  // ==========================================
  trackingMode?: TrackingMode;           // 'COACH' | 'ANALYST' - Which mode was used
  dataVisibility?: DataVisibility;       // 'PRIVATE' | 'SHARED' - Who can see this data
  perspectiveTeamId?: string | null;     // homeTeamId for COACH, null for ANALYST

  // ==========================================
  // LEGACY FIELDS (For backward compatibility during migration)
  // ==========================================
  awayTeamName?: string;           // DEPRECATED: Use opponentName instead
  analysisMode?: AnalysisMode;     // DEPRECATED: Use trackingMode instead ('own_team' -> 'COACH', 'game_analysis' -> 'ANALYST')

  // ==========================================
  // GAME CONFIGURATION
  // ==========================================
  date: string;
  status: GameStatus;

  // Mode and tracking
  trackedTeam?: TrackedTeam;       // Which team's shots we're tracking ('home', 'away', or 'both')
  trackingScope?: TrackingScope;   // 'attack' | 'defense' | 'both' - What aspects are being tracked (RENAMED from trackingMode)

  // Season vs Tags
  seasonId?: string;               // For COACH mode / own_team mode
  tags?: string[];                 // For ANALYST mode / game_analysis mode - flexible filtering tags
  league?: string;                 // Optional league/competition name

  // Game structure
  periods: number;
  periodMinutes: number;
  hasOvertime: boolean;

  // Live game state
  currentPeriod?: number;
  timeRemaining?: number;
  homeScore?: number;
  awayScore?: number;
  teamSide?: TeamSide;             // Which side our team defends in current period
  initialTeamSide?: RinkSide;      // Which side of rink team defends first period
  timeoutUsed?: boolean;           // Whether timeout has been used

  // Ownership
  userId: string;                  // Owner of this game (coach or analyst)
}

export type ShotResult = 'goal' | 'save' | 'miss' | 'blocked' | 'rebound';

export interface Shot {
  id: string;
  gameId: string;
  period: number;
  timestamp: number;
  gameTime?: number; // Time in seconds from game start when shot was taken

  // ==========================================
  // ABSOLUTE TEAM REFERENCE (Refactored Architecture)
  // ==========================================
  shootingTeamId?: string | null;  // NULL for opponent shots in COACH mode, real team ID otherwise

  // Position & result
  x: number; // Rink coordinates (normalized)
  y: number; // Rink coordinates (normalized)
  result: ShotResult;
  goalReason?: string; // Reason for goal if result is 'goal' (e.g., 'Breakaway', 'Screen/deflect', 'Duel won', 'Other')

  // Normalization context
  shootingTeamSide?: 'left' | 'right'; // Which side the SHOOTING team defended in this period (for multi-game analysis)

  // ==========================================
  // LEGACY FIELDS (For backward compatibility during migration)
  // ==========================================
  teamSide?: TeamSide;             // DEPRECATED: Used for coordinate reference, calculate from shootingTeamId + game
  teamId?: string;                 // DEPRECATED: Use shootingTeamId instead
  isOpponentShot?: boolean;        // DEPRECATED: Replaced by shootingTeamId === null

  // Context
  excludeFromStats?: boolean;      // true if this shot should be excluded from shooting % calculations
  gameSituation?: GameSituation;   // Powerplay, penalty kill, or even strength
  synced?: boolean;                // For local-first sync tracking
  userId?: string;                 // Owner of this shot (for Firestore queries)
}

export interface GoalAgainst {
  id: string;
  gameId: string;
  period: number;
  timestamp: number;
  gameTime?: number; // Time in seconds from game start when goal was scored
  x: number; // Rink coordinates
  y: number; // Rink coordinates
  reason?: string;
  synced?: boolean; // For local-first sync tracking
}

export type GameEventType = 'period_start' | 'period_end' | 'goal_home' | 'goal_away' | 'timeout' | 'penalty' | 'penalty_end' | 'game_start' | 'game_end' | 'faceoff_won' | 'faceoff_lost' | 'tactical_drawing';

export interface GameEvent {
  id: string;
  gameId: string;
  type: GameEventType;
  period: number;
  gameTime: number; // Time in seconds from game start
  timestamp: number; // Unix timestamp when event occurred
  description: string;

  // ==========================================
  // ABSOLUTE TEAM REFERENCE (Refactored Architecture)
  // ==========================================
  teamId?: string | null;          // NULL for opponent events in COACH mode, real team ID otherwise

  data?: any;                      // Additional event-specific data
  synced?: boolean;                // For local-first sync tracking
  userId?: string;                 // Owner of this event (for Firestore queries)
}

export interface Penalty {
  id: string;
  type: 'powerplay' | 'penalty_kill';
  startTime: number; // gameTime when penalty started
  duration: number; // seconds (120 or 300)
  expiresAt: number; // gameTime when it expires
  period: number; // Which period it occurred in
}

export interface GameState {
  currentGame: Game | null;
  isTracking: boolean;
  isPaused: boolean;
  startTime: number | null;
  gameTime: number; // Current game time in seconds
  periodStartTime: number | null;
  shots: Shot[];
  goalsAgainst: GoalAgainst[];
  events: GameEvent[];
  faceoffs: Faceoff[]; // Faceoff tracking (separated from events)
  activePenalties: Penalty[]; // Active penalties
  currentSituation: GameSituation; // Current game situation
  pendingFaceoffZone?: FaceoffZone | null; // Faceoff location waiting to be resolved
}

export interface AppState {
  selectedTeam: Team | null;
  currentSeason: Season | null;
}

// Data Analysis Types
export type RinkZone = 'high_slot' | 'low_slot' | 'left_circle' | 'right_circle' | 'left_point' | 'right_point' | 'left_wing' | 'right_wing' | 'center_point';

// Faceoff Tracking Types
export type FaceoffZone = 'defensive_left' | 'defensive_right' | 'center_ice' | 'offensive_left' | 'offensive_right';

export interface Faceoff {
  id: string;
  gameId: string;

  // Location
  zone: FaceoffZone;               // Where the faceoff happened (from team's perspective)

  // Normalization context (for multi-period/game analysis)
  teamSide: 'left' | 'right';      // Which side our team defended this period
                                   // Enables normalization like shot coordinates

  // Winner
  winningTeamId: string | null;    // Team that won faceoff
                                   // NULL = opponent won (COACH mode)

  // Context (Auto-captured)
  gameSituation: GameSituation;    // even_strength, powerplay, penalty_kill
                                   // Captured automatically from game state

  // Timing
  period: number;
  gameTime: number;                // When faceoff happened (seconds)
  timestamp: number;               // Unix timestamp (ms)

  // Metadata
  synced?: boolean;
  userId?: string;                 // Owner (for Firestore queries)
}

export interface AnalysisFilters {
  seasonId?: string;
  teamId?: string;
  dateFrom?: string;
  dateTo?: string;
  gameIds?: string[];
  // New advanced filters
  periods?: number[];
  shotResults?: ShotResult[];
  scoreSituation?: 'winning' | 'losing' | 'tied' | 'all';
  timeFrom?: number; // Minutes from period start
  timeTo?: number; // Minutes from period start
}

// Multi-game analysis types
export type ComparisonMode = 'overlay' | 'side-by-side' | 'aggregate';

export interface GameSelectionPreset {
  id: string;
  name: string;
  description: string;
  gameIds: string[];
}

export interface AnalysisState {
  selectedGameIds: string[];
  comparisonMode: ComparisonMode;
  maxGamesForComparison: number;
}

export interface ZoneStats {
  zone: RinkZone;
  shots: number;
  goals: number;
  saves: number;
  misses: number;
  percentage: number;
}

export interface ShotWithGame extends Shot {
  gameDate: string;
  homeTeamId: string;
  awayTeamName?: string; // Optional for game_analysis mode
  awayTeamId?: string; // For game_analysis mode
  seasonId?: string; // Optional for game_analysis mode (uses tags instead)
}

export interface GameStats {
  totalShots: number;
  totalGoals: number;
  totalSaves: number;
  totalMisses: number;
  totalBlocked: number;
  totalRebounds: number;
  shotsPerGame: number;
  goalPercentage: number;
  savePercentage: number;
}

// Training/Drill Types
export type DrillCategory = 'Shooting' | 'Passing' | 'Defense' | 'Skating' | 'Other';

export type DrawingToolType = 
  | 'pointer' // Select/move tool
  | 'arrow' // Normal movement arrow (follows mouse)
  | 'pass_arrow' // Pass arrow (follows mouse)
  | 'backward_arrow' // Backward skating arrow (follows mouse)
  | 'shoot_arrow' // Shooting arrow (follows mouse)
  | 'puck' // Small black dot
  | 'defense' // D marker
  | 'offense' // O marker  
  | 'opponent' // X marker
  | 'cone' // Triangle cone
  | 'text'; // Text annotation with inline editing

export type DrawingColor = 'blue' | 'red' | 'black' | 'yellow';
export type LineStyle = 'solid' | 'dashed' | 'zigzag';
export type PlayerPosition = 'F1' | 'F2' | 'F3' | 'D1' | 'D2' | 'G' | 'C';

export interface DrawingElement {
  id: string;
  type: DrawingToolType;
  startPoint: { x: number; y: number };
  endPoint?: { x: number; y: number }; // For simple arrows
  path?: { x: number; y: number }[]; // For mouse-following arrows
  label?: string; // For text/markers
  color: DrawingColor;
  selected?: boolean;
  radius?: number; // For circles/pucks
  fontSize?: number; // For text
  isEditing?: boolean; // For inline text editing
}

// Legacy support - keep DrillElement for backward compatibility
export interface DrillElement {
  type: 'arrow' | 'circle' | 'x';
  id: string;
  from?: { x: number; y: number };
  to?: { x: number; y: number };
  center?: { x: number; y: number };
  position?: { x: number; y: number };
  label?: string;
  color?: string;
}

export interface Drill {
  id: string;
  title: string;
  description: string;
  tags: string[];
  category: DrillCategory;
  duration?: number; // Duration in minutes
  canvasData?: string; // JSON string of DrawingElement[]
  // Legacy support - backward compatibility
  name?: string; // Mapped to title for old data
  elements?: DrillElement[]; // Legacy elements
  drawingElements?: DrawingElement[]; // New enhanced elements
  createdAt: string;
  updatedAt: string;
  userId: string; // Owner of this drill
}

// Tactical drawings for live game tracking
export interface TacticalDrawing {
  id: string;
  gameId: string;
  elements: DrawingElement[];
  period: number;
  gameTime: number; // Time in seconds from game start
  timestamp: number; // Unix timestamp when drawing was created
  title?: string;
  notes?: string;
}

export interface PracticePlan {
  id: string;
  name: string;
  date: string;
  drillIds: string[];
  notes: string;
  duration: number; // in minutes
  createdAt: string;
  updatedAt: string;
}

// Enhanced practice plan item for better UX
export interface PracticePlanItem {
  id: string;
  drillId?: string;
  type: 'drill' | 'break' | 'scrimmage' | 'warm_up' | 'cool_down';
  title: string;
  duration: number; // in minutes
  notes?: string;
  order: number;
}

export interface EnhancedPracticePlan {
  id: string;
  name: string;
  date: string;
  items: PracticePlanItem[];
  totalDuration: number; // computed from items
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface GamePreset {
  id: string;
  name: string;
  periods: number;
  periodMinutes: number;
  hasOvertime: boolean;
  overtimeMinutes?: number;
  isDefault: boolean; // True for system presets (Senior/Junior), false for user-created
  createdAt: string;
  updatedAt: string;
  userId?: string; // Owner of this preset (not required for default presets)
}

