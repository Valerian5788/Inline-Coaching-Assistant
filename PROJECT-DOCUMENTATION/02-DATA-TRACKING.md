# Data Tracking - What We Track and How

## Overview

The Hockey Coaching Assistant tracks **multiple dimensions of game data** to provide comprehensive insights. This document explains **what data is tracked, why it matters, and how it's used**.

---

## Core Data Categories

### 1. Team & Player Data

#### Teams
**What We Track:**
```
Team:
├─ Basic Info
│  ├─ Name (e.g., "Hawks U14")
│  ├─ Short Name (e.g., "Hawks")
│  └─ Team Color (for visual identification)
├─ Type
│  └─ Own Team vs. Analyzed Team (for scouting)
└─ Relationships
   ├─ Players (roster)
   ├─ Games (season schedule)
   └─ Seasons (organization)
```

**Why It Matters:**
- Organizes all data by team
- Allows multi-team coaching
- Enables opponent tracking
- Creates visual identity

**How It's Used:**
- Filter games and stats by team
- Generate team-specific reports
- Track multiple teams in parallel
- Compare team performance

#### Players
**What We Track:**
```
Player:
├─ Identity
│  ├─ First Name
│  ├─ Last Name
│  └─ Jersey Number (unique per team)
├─ Position
│  ├─ Forward (F)
│  ├─ Defense (D)
│  └─ Goalie (G)
└─ Relationships
   └─ Team (which team they play for)
```

**Why It Matters:**
- Basic roster management
- Position-based analysis (future)
- Player identification
- Team composition insights

**How It's Used:**
- Roster display and management
- Future: Individual player statistics
- Future: Position-specific analytics
- Team composition analysis

**Future Enhancements:**
- Individual shot tracking per player
- Time on ice tracking
- Plus/minus statistics
- Player performance trends

---

### 2. Season & Game Organization

#### Seasons
**What We Track:**
```
Season:
├─ Basic Info
│  ├─ Name (e.g., "Fall 2024 Regular Season")
│  ├─ Start Date
│  └─ End Date
├─ Type
│  ├─ Regular Season
│  ├─ Playoffs
│  └─ Tournament
└─ Status
   ├─ Upcoming
   ├─ Active (currently playing)
   └─ Completed
```

**Why It Matters:**
- Organizes games chronologically
- Separates regular season from playoffs
- Enables season-to-season comparisons
- Tracks team progression over time

**How It's Used:**
- Filter analytics by season
- Compare season performance
- Track improvement year-over-year
- Organize tournament vs. league games

#### Games
**What We Track:**
```
Game:
├─ Basic Info
│  ├─ Date & Time
│  ├─ Home Team (always your team in COACH mode)
│  ├─ Away Team / Opponent Name
│  └─ Season Assignment
├─ Configuration
│  ├─ Number of Periods (typically 2)
│  ├─ Period Length (minutes)
│  └─ Has Overtime? (yes/no)
├─ Game Mode
│  ├─ COACH Mode (tracking own team only)
│  └─ ANALYST Mode (tracking both teams for scouting)
├─ Tracking Scope (COACH mode)
│  ├─ Attack (track your offensive shots only)
│  ├─ Defense (track opponent shots only)
│  └─ Both (full game tracking)
├─ Status
│  ├─ Planned (scheduled, not started)
│  ├─ Live (currently being tracked)
│  └─ Archived (completed)
└─ Live State (during game)
   ├─ Current Period (1, 2, OT)
   ├─ Time Remaining (countdown timer)
   ├─ Home Score
   ├─ Away Score
   ├─ Which Side Team Defends (left/right)
   ├─ Timeout Used? (yes/no)
   └─ Active Penalties (powerplay/PK)
```

**Why It Matters:**
- Complete game context
- Enables proper shot normalization
- Tracks game situations (PP/PK)
- Historical game records

**How It's Used:**
- Filter analytics by opponent
- Compare performance in different game situations
- Track win/loss records
- Generate game reports

---

### 3. In-Game Action Tracking

#### Shots
**What We Track:**
```
Shot:
├─ Location
│  ├─ X Coordinate (0-1, left to right)
│  └─ Y Coordinate (0-1, top to bottom)
├─ Result
│  ├─ Goal ⚽
│  ├─ Save 🧤
│  ├─ Miss ❌
│  ├─ Blocked 🛡️
│  └─ Rebound 🔄
├─ Context
│  ├─ Period (1, 2, OT)
│  ├─ Game Time (when it happened)
│  ├─ Shooting Team (home/away or specific team ID)
│  ├─ Which Side Shooting Team Defended
│  └─ Game Situation (even strength, PP, PK)
├─ Optional
│  ├─ Exclude from Stats? (for opponent goals in defense tracking)
│  └─ Goal Reason (why goal was scored - future feature)
└─ Metadata
   └─ Timestamp (precise moment)
```

**Why This Is The Most Important Data:**
- Shows WHERE team shoots from
- Shows WHAT WORKS (shooting % by zone)
- Identifies patterns over time
- Enables tactical adjustments

**How Coordinates Work:**
```
Rink Coordinate System:
┌─────────────────────────────────────┐
│ (0,0)                        (1,0) │  ← Top of rink
│                                     │
│              CENTER                 │
│                                     │
│         YOUR GOAL                   │
│            ║                        │
│ (0,0.5)    ║              (1,0.5)  │  ← Middle
│            ║                        │
│       OPPONENT GOAL                 │
│                                     │
│                                     │
│ (0,1)                        (1,1) │  ← Bottom of rink
└─────────────────────────────────────┘

All coordinates stored as 0-1 (normalized)
This allows heat maps to work regardless of screen size
Side tracking enables multi-period normalization
```

**Shot Normalization:**
- Shots are "normalized" to always show as shooting toward opponent goal
- Period 1: Team defends left → shots displayed as-is
- Period 2: Team defends right → shots are mirrored
- This creates consistent heat maps across periods

**Example:**
```
Real Shot Location (Period 1, team defends LEFT):
  - Click at (0.3, 0.2) → Stored as (0.3, 0.2)
  - Displayed in heat map at (0.3, 0.2)

Same Real Location (Period 2, team defends RIGHT):
  - Click at (0.3, 0.2) → Stored as (0.3, 0.2)
  - Normalized for display to (0.7, 0.8)
  - This shows it in same offensive zone across periods
```

**How It's Used:**
- Generate heat maps (scatter, density, efficiency)
- Calculate shooting % by zone
- Identify high-danger shooting areas
- Compare shot selection over time
- Track opponent shooting patterns

#### Goals Against
**What We Track:**
```
Goal Against:
├─ Location
│  ├─ X Coordinate (where goal was scored)
│  └─ Y Coordinate
├─ Context
│  ├─ Period
│  ├─ Game Time
│  └─ Timestamp
└─ Reason (why goal was allowed)
   ├─ Bad Coverage
   ├─ Duel Lost (1v1 beaten)
   ├─ Screened Shot
   └─ Other
```

**Why It Matters:**
- Identifies defensive weaknesses
- Shows where opponents score most
- Helps plan defensive strategies
- Accountability and learning

**How It's Used:**
- Defensive heat maps
- Identify coverage issues
- Prepare for specific opponents
- Coaching points for defense

#### Faceoffs
**What We Track:**
```
Faceoff:
├─ Location (Zone-Based)
│  ├─ Defensive Left
│  ├─ Defensive Right
│  ├─ Center Ice
│  ├─ Offensive Left
│  └─ Offensive Right
├─ Result
│  ├─ Won (team won faceoff)
│  └─ Lost (opponent won faceoff)
├─ Context
│  ├─ Period
│  ├─ Game Time
│  ├─ Game Situation (PP, PK, even strength)
│  └─ Which Side Team Defended (for normalization)
└─ Metadata
   └─ Timestamp
```

**Why It Matters:**
- Possession starts with faceoffs
- Zone-specific win rates reveal patterns
- Powerplay faceoffs are critical
- Identifies which zones need practice

**How It's Used:**
- Calculate win % by zone
- Identify strongest/weakest faceoff zones
- Track improvement over time
- Prepare faceoff strategies by situation

#### Penalties & Special Teams
**What We Track:**
```
Penalty:
├─ Type
│  ├─ Powerplay (opponent penalty, your advantage)
│  └─ Penalty Kill (your penalty, opponent advantage)
├─ Duration
│  ├─ 2 minutes (minor)
│  └─ 5 minutes (major)
├─ Timing
│  ├─ Start Time (game time)
│  ├─ Expiry Time (when it ends)
│  └─ Period
└─ Status
   ├─ Active (currently in effect)
   └─ Ended (expired or goal scored)
```

**Why It Matters:**
- Powerplay effectiveness is crucial
- Penalty kill success determines close games
- Different strategies needed than 5v5
- Track improvement in special teams

**How It's Used:**
- Filter shots by game situation (PP/PK/even)
- Calculate PP shooting % separately
- Track PK effectiveness
- Identify special teams patterns

**Special Team Shot Tracking:**
```
When Powerplay Active:
- Shots automatically tagged as "powerplay" situation
- Can filter heat maps to show only PP shots
- Calculate PP shooting % independently
- Identify PP shooting patterns

When Penalty Kill Active:
- Opponent shots tagged as "penalty_kill" situation
- Track shots allowed during PK
- Identify defensive vulnerabilities when down a player
```

---

### 4. Game Events Timeline

**What We Track:**
```
Game Event:
├─ Type
│  ├─ Period Start
│  ├─ Period End
│  ├─ Goal (Home Team)
│  ├─ Goal (Away Team)
│  ├─ Timeout Used
│  ├─ Penalty Started
│  ├─ Penalty Ended
│  ├─ Faceoff Won
│  ├─ Faceoff Lost
│  ├─ Tactical Drawing Created
│  ├─ Game Start
│  └─ Game End
├─ Timing
│  ├─ Game Time (seconds from game start)
│  ├─ Period
│  └─ Timestamp (real-world time)
├─ Description
│  └─ Human-readable event description
└─ Additional Data
   └─ Event-specific metadata (JSON)
```

**Why It Matters:**
- Complete game narrative
- Reconstruct game flow later
- Identify critical moments
- Audit trail for all actions

**How It's Used:**
- Game timeline visualization (future)
- Coaching review of game sequence
- Identify momentum shifts
- Game reconstruction for analysis

---

### 5. Training & Tactical Data

#### Drills
**What We Track:**
```
Drill:
├─ Basic Info
│  ├─ Title
│  ├─ Description
│  ├─ Duration (minutes)
│  └─ Created Date
├─ Organization
│  ├─ Category (Shooting, Passing, Defense, Skating, Other)
│  └─ Tags (searchable keywords)
├─ Visual Diagram
│  ├─ Rink Background
│  ├─ Player Positions (O, D, X markers)
│  ├─ Pucks and Cones
│  ├─ Movement Lines (skating paths)
│  ├─ Pass Lines
│  └─ Shot Lines
└─ Canvas Data
   └─ Complete drill saved as JSON
```

**Why It Matters:**
- Visual communication with players
- Organized practice planning
- Sharing knowledge with other coaches
- Professional presentation

**Drill Elements:**
```
Visual Elements Available:
Players:
  - Offense (red O)
  - Defense (blue D)
  - Opponent (black X)
  - Goalie (yellow G rectangle)

Movement:
  - Skating (blue curved line)
  - Backward Skating (purple dashed curved)
  - Puck Carry (black dotted curved)
  - Pass (green dashed straight)
  - Shot (red thick straight)

Objects:
  - Puck (black circle)
  - Cone (orange triangle)
```

**How It's Used:**
- Create practice plans
- Share drills with assistant coaches
- Show drills to players on tablet
- Build personal drill library
- Export drill images

#### Practice Plans
**What We Track:**
```
Practice Plan:
├─ Basic Info
│  ├─ Name
│  ├─ Date
│  └─ Total Duration
├─ Drill Sequence
│  ├─ Drill #1 (linked to drill library)
│  ├─ Drill #2
│  └─ ...
└─ Notes
   └─ Practice-specific notes
```

**Why It Matters:**
- Structured practice sessions
- Time management during practice
- Reusable templates
- Professional organization

**How It's Used:**
- Plan practices in advance
- Reference during practice
- Track which drills were effective
- Build season-long practice progression

#### Tactical Drawings
**What We Track:**
```
Tactical Drawing:
├─ Basic Info
│  ├─ Title
│  ├─ Notes
│  └─ Created During Game
├─ Timing
│  ├─ Game ID
│  ├─ Period
│  ├─ Game Time (when drawn)
│  └─ Timestamp
└─ Drawing Elements
   ├─ Arrows (movements)
   ├─ Markers (players)
   ├─ Text Annotations
   └─ Shapes
```

**Why It Matters:**
- Communicate tactics during game
- Save game-specific strategies
- Review plays after game
- Teaching moments captured

**How It's Used:**
- Timeout tactical boards
- Between-period strategy
- Post-game review
- Player education

---

## Data Architecture Insights

### Two Operating Modes

The system operates in **TWO DISTINCT MODES** depending on the use case:

#### COACH Mode
**Purpose:** Track your own team's performance

**Characteristics:**
- One team tracked (your coached team)
- Opponent is just a name (not a full team entity)
- Data organized by SEASONS
- Focused on YOUR team improvement
- Privacy-first (your data only)

**Example:**
```
Coach Sarah tracking her U12 Hawks:
- Home Team: Hawks U12 (her team, full tracking)
- Away Team: "Eagles" (just opponent name)
- Season: Fall 2024 Regular Season
- Focus: How are MY kids improving?
```

#### ANALYST Mode
**Purpose:** Scout and analyze games you're not coaching

**Characteristics:**
- Both teams tracked equally
- Both teams are full team entities
- Data organized by TAGS (not seasons)
- Focused on understanding BOTH teams
- Scouting and comparison

**Example:**
```
Coach Marco scouting playoff opponent:
- Home Team: Thunder AA (create as analyzed team)
- Away Team: Lightning AA (create as analyzed team)
- Tags: "Playoffs 2024", "Thunder", "Lightning"
- Focus: What are Thunder's patterns? How does Lightning defend?
```

### Data Normalization Strategy

**Problem:** Teams switch sides each period. How do we create consistent heat maps?

**Solution:** Shot coordinate normalization

```
Period 1: Team defends LEFT goal
  - Shot at left side of rink: Defensive zone
  - Shot at right side of rink: Offensive zone

Period 2: Team defends RIGHT goal (sides switched)
  - Shot at left side of rink: Offensive zone
  - Shot at right side of rink: Defensive zone

Normalization Process:
  1. Store raw coordinates (as clicked)
  2. Store which side team defended that period
  3. When displaying heat map:
     - IF shot was taken attacking left → display as-is
     - IF shot was taken attacking right → mirror coordinates
  4. Result: All shots show as attacking same direction
```

**This enables:**
- Consistent multi-period heat maps
- Multi-game aggregation
- Season-long pattern analysis
- Accurate zone statistics

### Offline-First Sync Architecture

**How Data Flows:**

```
1. During Game (Offline Capable):
   ┌─────────────────┐
   │ Coach Taps Rink │
   └────────┬────────┘
            │
            ▼
   ┌─────────────────┐
   │ Store Locally   │ ← Zustand + LocalStorage
   │ (Instant)       │    (Immediate, no lag)
   └────────┬────────┘
            │
            ▼
   ┌─────────────────┐
   │ Mark as Unsynced│
   │ (Pending Queue) │
   └────────┬────────┘
            │
            ▼
   ┌─────────────────┐
   │ Display Updated │ ← Heat map updates immediately
   │ (No Wait)       │
   └─────────────────┘

2. When Back Online:
   ┌─────────────────┐
   │ Auto-Detect     │
   │ WiFi Connected  │
   └────────┬────────┘
            │
            ▼
   ┌─────────────────┐
   │ Batch Upload    │ ← All unsynced data sent together
   │ to Firebase     │
   └────────┬────────┘
            │
            ▼
   ┌─────────────────┐
   │ Mark as Synced  │
   │ (Clear Queue)   │
   └─────────────────┘
```

**Why This Matters:**
- No data loss if internet cuts out
- No lag during game tracking
- No interruption to user experience
- Reliable synchronization later

---

## Data Privacy & Ownership

### What's Stored Where

**Local (Device Only):**
- Active game state
- Pending unsynced changes
- User preferences
- Cached data for offline use

**Cloud (Firebase):**
- All teams, players, seasons
- All games and shot data
- Drills and practice plans
- Tactical drawings

**Isolated by User:**
- Each coach's data completely separate
- No cross-user data access
- No sharing without explicit consent

### Data Export

**What You Can Export:**
- PDF Game Reports (stats + heat maps)
- Raw Data Export (future: CSV, JSON)
- Drill Images (PNG export)
- Season Summary Reports (future)

**You Always Own Your Data:**
- No lock-in
- Export anytime
- Delete anytime
- No vendor dependency

---

## Statistical Calculations

### Shooting Percentage
```
Overall Shooting %:
  = (Total Goals / Total Shots) × 100

Zone-Specific Shooting %:
  = (Goals from Zone X / Shots from Zone X) × 100

Example:
  - 10 shots from high slot
  - 4 goals from high slot
  - High slot shooting % = (4/10) × 100 = 40%
```

### Faceoff Win Percentage
```
Overall Faceoff %:
  = (Faceoffs Won / Total Faceoffs) × 100

Zone-Specific Faceoff %:
  = (Faceoffs Won in Zone X / Total Faceoffs in Zone X) × 100

Example:
  - 15 offensive zone faceoffs
  - 9 offensive zone wins
  - Offensive zone FO% = (9/15) × 100 = 60%
```

### Zone Efficiency
```
Zone Efficiency Score:
  = (Zone Shooting % / Overall Shooting %) × 100

>100% = Better than average zone
<100% = Worse than average zone

Example:
  - Overall shooting %: 20%
  - Right slot shooting %: 35%
  - Right slot efficiency: (35/20) × 100 = 175%
  → Right slot is 75% more efficient than average
```

---

## Data Insights Generation

### How Smart Insights Work

**Automated Pattern Recognition:**
```
1. Analyze all shot data for patterns
2. Calculate zone statistics
3. Compare to team averages
4. Identify significant deviations
5. Generate human-readable insights
```

**Example Insights:**
```
✅ "High slot is your best zone with 45% success rate"
⚠️  "Only 3 shots from right side - opportunity for improvement"
📊 "Shooting percentage improved 8% in last 3 games"
🎯 "2nd period shooting drops to 15% vs 25% in 1st period"
```

**Insight Categories:**
- **Strengths:** What's working well
- **Weaknesses:** Areas for improvement
- **Trends:** Changes over time
- **Patterns:** Recurring behaviors
- **Comparisons:** vs. season average, vs. opponent

---

**Next:** Read `03-FEATURES-BY-PAGE.md` to understand what each part of the application does.
