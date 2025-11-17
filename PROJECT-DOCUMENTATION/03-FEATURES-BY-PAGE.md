# Features By Page - What Each Page Does

## Application Structure

The application consists of **main pages** accessible from the navigation menu, plus **sub-pages** for specific workflows. This document explains **exactly what users can do** on each page.

---

## 1. Home / Dashboard

**Purpose:** Central command center providing overview and quick access to common actions.

**URL:** `/` (root)

### What You See

**Header Section:**
- ✅ Personalized greeting based on time of day
  - "Good morning, Coach"
  - "Good afternoon, Coach"
  - "Good evening, Coach"
- ✅ Current date and time
- ✅ Active season name (if selected)

**Quick Actions Bar:**
```
┌─────────────┬─────────────┬─────────────┬─────────────┐
│ Start Game  │ New Practice│  Schedule   │ Design Drill│
│     🏒      │     📋      │     📅      │     🎨      │
└─────────────┴─────────────┴─────────────┴─────────────┘
```

**Season Statistics Card:**
```
┌─────────────────────────────────────┐
│ Season Statistics                   │
├─────────────────────────────────────┤
│ Games This Week:          3         │
│ Season Record:         8-5-2 (W-L-T)│
│ Team Shooting %:         22.5%      │
│ Recent Form:        W W L T W       │
│   [✅][✅][❌][⚪][✅]               │
└─────────────────────────────────────┘
```

**Upcoming Games:**
- ✅ Next scheduled game displayed
- ✅ Opponent name
- ✅ Date and time
- ✅ Location (if specified)
- ✅ Quick "Start Game" button

**Recent Activity Feed:**
```
┌─────────────────────────────────────┐
│ Recent Activity                     │
├─────────────────────────────────────┤
│ 🏒 Won vs Eagles       5-3          │
│    March 15, 2024 • 2 days ago      │
│                                     │
│ 🏒 Lost vs Thunder     2-4          │
│    March 12, 2024 • 5 days ago      │
│                                     │
│ ✏️  Created drill: Slot Shooting   │
│    March 10, 2024 • 7 days ago      │
└─────────────────────────────────────┘
```

### What You Can Do

**Quick Game Creation:**
1. Click "Start Game" button
2. Select opponent from dropdown (or enter new)
3. Game created with default settings
4. Immediately redirected to live tracking

**Quick Practice Creation:**
1. Click "New Practice" button
2. Opens practice planner
3. Can add drills from library
4. Save for upcoming practice date

**View Schedule:**
- Click "Schedule" to see all upcoming games
- Redirects to Games page filtered by planned games

**Design Drill:**
- Click "Design Drill"
- Opens drill designer
- Start creating new drill immediately

**Navigate to Recent Items:**
- Click on any recent activity item
- Jumps to that game, drill, or player detail

### Smart Onboarding

**If No Teams Exist:**
```
┌─────────────────────────────────────┐
│ Welcome! Let's Get Started          │
├─────────────────────────────────────┤
│ 1. Create Your Team                 │
│    [Create Team Button]             │
│                                     │
│ 2. Add Players                      │
│    (Unlocks after team created)     │
│                                     │
│ 3. Create a Season                  │
│    (Unlocks after players added)    │
│                                     │
│ 4. Start Tracking Games!            │
│    (Unlocks after season created)   │
└─────────────────────────────────────┘
```

**Guided Setup:**
- System detects what's missing
- Shows next required step
- Links directly to creation forms
- Explains why each step matters

---

## 2. Teams Page

**Purpose:** Manage team rosters and player information.

**URL:** `/teams`

### What You See

**Team List:**
```
┌─────────────────────────────────────┐
│ Hawks U14                           │
│ 🟦 Blue • 15 players                │
│                                     │
│ [View Roster] [Edit] [Delete]      │
└─────────────────────────────────────┘

┌─────────────────────────────────────┐
│ Eagles U16                          │
│ 🟥 Red • 12 players                 │
│                                     │
│ [View Roster] [Edit] [Delete]      │
└─────────────────────────────────────┘
```

**Player Roster (Expanded View):**
```
┌─────────────────────────────────────┐
│ Hawks U14 Roster (15 players)       │
├──────┬─────────────┬──────┬────────┤
│  #   │    Name     │ Pos  │ Action │
├──────┼─────────────┼──────┼────────┤
│  1   │ John Smith  │  G   │ [Edit] │
│  5   │ Mike Jones  │  D   │ [Edit] │
│  7   │ Sarah Lee   │  F   │ [Edit] │
│ 11   │ Tom Brown   │  F   │ [Edit] │
│ ...  │             │      │        │
└──────┴─────────────┴──────┴────────┘
```

### What You Can Do

**Create New Team:**
```
1. Click "+ Create Team" button
2. Fill out form:
   ┌─────────────────────────────┐
   │ Team Name: Hawks U14        │
   │ Short Name: Hawks           │
   │ Team Color: [🎨 Blue]       │
   └─────────────────────────────┘
3. Click "Create"
4. Team appears in list
```

**Add Players:**
```
1. Click "Add Player" on team card
2. Fill out player form:
   ┌─────────────────────────────┐
   │ First Name: John            │
   │ Last Name: Smith            │
   │ Jersey #: 7                 │
   │ Position: [F] [D] [G]       │
   └─────────────────────────────┘
3. Click "Add Player"
4. Player appears in roster
5. Can add multiple players in sequence
```

**Edit Player:**
- Click "Edit" next to player name
- Modify any field
- Save changes
- Updates immediately

**Delete Player:**
- Click "Delete" next to player
- Confirmation dialog appears
- Confirm deletion
- Player removed from roster

**Edit Team:**
- Click "Edit Team" button
- Modify name, short name, or color
- Save changes
- Updates across all references

**Delete Team:**
- Click "Delete Team" button
- Warning: "This will delete all associated data"
- Must type team name to confirm
- Deletes team and all related games/data

**Position Filter (Future):**
- Filter roster by position (F, D, G)
- Sort by jersey number, name, position
- Search players by name

---

## 3. Seasons Page

**Purpose:** Organize games into seasons and track seasonal progression.

**URL:** `/seasons`

### What You See

**Season List:**
```
┌─────────────────────────────────────┐
│ Fall 2024 Regular Season            │
│ 🟢 Active                           │
│ Sep 1, 2024 - Nov 30, 2024          │
│                                     │
│ 📊 15 Games Played • 8 Upcoming     │
│ Record: 10-4-1 (W-L-T)              │
│                                     │
│ [View Games] [Edit] [Complete]     │
└─────────────────────────────────────┘

┌─────────────────────────────────────┐
│ Spring 2024 Playoffs                │
│ ⚪ Completed                        │
│ Apr 1, 2024 - May 15, 2024          │
│                                     │
│ 📊 6 Games Played                   │
│ Record: 4-2-0 (W-L-T)               │
│                                     │
│ [View Games] [View Stats]          │
└─────────────────────────────────────┘
```

### What You Can Do

**Create New Season:**
```
1. Click "+ Create Season" button
2. Fill out form:
   ┌─────────────────────────────┐
   │ Season Name: Fall 2024      │
   │ Start Date: [📅 Sep 1]      │
   │ End Date: [📅 Nov 30]       │
   │ Type: [Regular] ▼           │
   │   • Regular Season          │
   │   • Playoffs                │
   │   • Tournament              │
   │ Status: [Upcoming] ▼        │
   │   • Upcoming                │
   │   • Active                  │
   │   • Completed               │
   └─────────────────────────────┘
3. Click "Create Season"
4. Season appears in list
```

**Set Active Season:**
- Each season can be marked "Active"
- Only ONE season active at a time
- Active season used for:
  - Default game assignment
  - Dashboard statistics
  - Quick game creation
- Click "Set Active" to change active season

**View Season Games:**
- Click "View Games" on season card
- Redirects to Games page
- Filtered to show only that season's games
- Can see all games (planned, live, archived)

**Edit Season:**
- Click "Edit" button
- Modify dates, name, type, or status
- Save changes
- Updates season info

**Complete Season:**
- Click "Complete Season" button
- Changes status from "Active" to "Completed"
- Locks season (no new games added)
- Calculates final statistics

**Delete Season:**
- Click "Delete Season"
- Warning: "All games in season will be deleted"
- Must confirm
- Deletes season and associated games

**Season Statistics:**
- Games played count
- Games upcoming count
- Win/Loss/Tie record
- Average goals per game
- Season shooting % (calculated from all games)

---

## 4. Games Page

**Purpose:** Manage game schedule, create games, and access live tracking.

**URL:** `/games`

### What You See

**Games Organized by Status:**
```
┌─────────────────────────────────────┐
│ LIVE GAMES (1)                      │
├─────────────────────────────────────┤
│ Hawks vs Eagles                     │
│ Period 2 • 12:35 remaining          │
│ Score: 3-2 (Hawks leading)          │
│                                     │
│ [Continue Tracking]                 │
└─────────────────────────────────────┘

┌─────────────────────────────────────┐
│ PLANNED GAMES (3)                   │
├─────────────────────────────────────┤
│ Hawks vs Thunder                    │
│ Tomorrow • 7:00 PM                  │
│ Fall 2024 Regular Season            │
│                                     │
│ [Start Game] [Edit] [Delete]       │
├─────────────────────────────────────┤
│ Hawks vs Lightning                  │
│ Mar 20 • 6:30 PM                    │
│ Fall 2024 Regular Season            │
│                                     │
│ [Start Game] [Edit] [Delete]       │
└─────────────────────────────────────┘

┌─────────────────────────────────────┐
│ ARCHIVED GAMES (25)                 │
├─────────────────────────────────────┤
│ Hawks vs Eagles • Won 5-3           │
│ Mar 15, 2024                        │
│ 28 shots • 17.9% shooting           │
│                                     │
│ [View Details] [View Analysis]     │
├─────────────────────────────────────┤
│ Hawks vs Thunder • Lost 2-4         │
│ Mar 12, 2024                        │
│ 22 shots • 9.1% shooting            │
│                                     │
│ [View Details] [View Analysis]     │
└─────────────────────────────────────┘
```

**Filter Controls:**
```
┌─────────────────────────────────────┐
│ Filters                             │
├─────────────────────────────────────┤
│ Team: [All Teams ▼]                 │
│ Season: [All Seasons ▼]             │
│ Status: [All] [Planned] [Live]      │
│         [Archived]                  │
│ Date Range: [📅 From] [📅 To]      │
│                                     │
│ [Apply Filters] [Clear]            │
└─────────────────────────────────────┘
```

### What You Can Do

**Create New Game (Full Form):**
```
1. Click "+ Create Game" button
2. Fill out detailed form:
   ┌─────────────────────────────┐
   │ Opponent: [Enter name]      │
   │ Date: [📅 Mar 20, 2024]     │
   │ Season: [Fall 2024 ▼]       │
   │                             │
   │ Game Format:                │
   │ [Use Preset ▼]              │
   │   • Senior Game (2x25min)   │
   │   • Junior Game (2x20min)   │
   │   • Custom                  │
   │                             │
   │ Periods: [2]                │
   │ Period Length: [25] minutes │
   │ Overtime: [☑ Yes] [ ] No    │
   │                             │
   │ [Create Game]               │
   └─────────────────────────────┘
3. Game created as "Planned"
4. Appears in Planned Games section
```

**Start Live Game:**
```
1. Find planned game in list
2. Click "Start Game" button
3. Redirects to Live Tracking page
4. Game status changes to "Live"
5. Can now track shots, score, time
```

**Continue Live Game:**
- If game already in progress (status: Live)
- Click "Continue Tracking"
- Returns to Live Tracking page
- All data preserved (shots, score, time)
- Can resume from where you left off

**Edit Planned Game:**
- Only planned games can be edited
- Click "Edit" button
- Modify opponent, date, format, season
- Save changes
- Updates game details

**Delete Game:**
- Click "Delete" button
- Confirmation required
- Deletes game and all associated data:
  - All shots
  - All goals against
  - All events
  - Tactical drawings
- CANNOT be undone

**View Archived Game Details:**
```
Click "View Details" to see:
┌─────────────────────────────────────┐
│ Hawks vs Eagles • Mar 15, 2024      │
├─────────────────────────────────────┤
│ Final Score: Hawks 5 - 3 Eagles     │
│                                     │
│ Team Statistics:                    │
│ • Shots: 28                         │
│ • Goals: 5                          │
│ • Shooting %: 17.9%                 │
│ • Saves by Opponent: 23             │
│                                     │
│ Period Breakdown:                   │
│ Period 1: Hawks 3 - 1 Eagles        │
│ Period 2: Hawks 2 - 2 Eagles        │
│                                     │
│ Faceoffs: 12-8 (60% won)            │
│                                     │
│ [View Full Analysis]                │
└─────────────────────────────────────┘
```

**View Game Analysis:**
- Click "View Analysis" button
- Redirects to Data Analysis page
- Pre-filtered to show only that game
- See heat maps, zone stats, etc.

**Game Presets Management:**
```
Custom Game Presets:
1. Click "Manage Presets" button
2. See existing presets:
   • Senior Game (2 periods × 25 min)
   • Junior Game (2 periods × 20 min)
   • Your custom presets

3. Create new preset:
   ┌─────────────────────────────┐
   │ Preset Name: Tournament     │
   │ Periods: [3]                │
   │ Period Length: [15] min     │
   │ Overtime: [ ] Yes [☑] No    │
   │                             │
   │ [Save Preset]               │
   └─────────────────────────────┘

4. Use preset when creating games
5. Saves time vs. entering manually
```

---

## 5. Live Tracking Pages

### 5.1 Live Tracking Hub

**Purpose:** Central control for live game management.

**URL:** `/live-tracking/:gameId`

**What You See:**

```
┌─────────────────────────────────────┐
│ Hawks vs Eagles                     │
│ Fall 2024 Regular Season            │
├─────────────────────────────────────┤
│                                     │
│         HAWKS    3 - 2    EAGLES    │
│           🏒           🏒            │
│                                     │
│       Period 2 • 12:45              │
│                                     │
│      [▶️ Play] [⏸️ Pause]           │
│                                     │
│  ⏱️  [+30s] [+1min] [-30s] [-1min]  │
│                                     │
├─────────────────────────────────────┤
│ Quick Actions:                      │
│                                     │
│ [🎯 Track Shots]                    │
│ [📊 Quick Stats]                    │
│ [🎨 Draw Play]                      │
│ [⏰ Timeout] (1 available)          │
│                                     │
│ [⏭️  Next Period]                   │
│ [🏁 End Game]                       │
└─────────────────────────────────────┘
```

**What You Can Do:**

**Timer Control:**
- ▶️ **Play** - Starts countdown timer
- ⏸️ **Pause** - Pauses timer (use during stoppages)
- **Adjust Time** - Add/subtract seconds or minutes
  - Common for referee time adjustments
  - Use +/- buttons for quick adjustments

**Score Management:**
- Click on team score to increment
- Updates game score immediately
- Triggers automatic pause on goals
- Records goal event in timeline

**Navigate to Tracking Modes:**
- **Track Shots** - Opens shot tracking interface
- **Quick Stats** - View live game statistics
- **Draw Play** - Open tactical drawing board
- All preserve game state when switching

**Period Management:**
- **Next Period** button appears when period ends
- Click to advance to next period
- Auto-switches defending sides (Period 1 left → Period 2 right)
- Timer resets for new period

**Timeout:**
- Click "Timeout" button
- Marks timeout as used (only 1 per game)
- Pauses game timer
- Cannot be undone (use carefully!)

**End Game:**
- Click "End Game" when match complete
- Confirmation dialog
- Changes status to "Archived"
- Final sync of all data to cloud
- Cannot continue tracking after ending

---

### 5.2 Shot Tracking

**Purpose:** Track shots and goals during live game with visual rink interface.

**URL:** `/live-tracking/:gameId/shot-tracking`

**What You See:**

```
┌─────────────────────────────────────┐
│ Period 2 • 12:45    Hawks 3-2       │
├─────────────────────────────────────┤
│                                     │
│  [🎯 ATTACKING] mode                │
│  (Tap = your shot, Double = goal against)
│                                     │
│  ┌───────────────────────────────┐ │
│  │                               │ │
│  │   🥅 ← YOUR GOAL              │ │
│  │        (defending)            │ │
│  │                               │ │
│  │                               │ │
│  │         [⚫] ← Recent shot    │ │
│  │    [⚫]                        │ │
│  │                               │ │
│  │                               │ │
│  │   OPPONENT GOAL → 🥅          │ │
│  │    (shooting at)              │ │
│  │                               │ │
│  └───────────────────────────────┘ │
│                                     │
│  Shots this period: 8               │
│  Goals this period: 2               │
│                                     │
│  [◀️ Back] [Undo (Z)] [⚙️ Mode]    │
└─────────────────────────────────────┘
```

**What You Can Do:**

**Before Starting - Select Mode:**
```
Choose Tracking Mode:
┌─────────────────────────────────────┐
│ What do you want to track?          │
│                                     │
│ [🎯 ATTACK]                         │
│ Track your team's offensive shots   │
│ (Most common for coaches)           │
│                                     │
│ [🛡️ DEFENSE]                        │
│ Track opponent's shots against you  │
│ (Defensive analysis)                │
│                                     │
│ [⚡ BOTH]                            │
│ Track all shots (full game data)   │
│ (Most detailed, more work)          │
└─────────────────────────────────────┘
```

**Before Starting - Select Side:**
```
Which goal are you defending?
┌─────────────────────────────────────┐
│ Look at the rink - which side is    │
│ YOUR goal in Period 1?              │
│                                     │
│  ┌─────────────────────────────┐   │
│  │ [🥅 LEFT]    OR    [🥅 RIGHT]│   │
│  └─────────────────────────────┘   │
│                                     │
│ This ensures accurate heat maps!    │
└─────────────────────────────────────┘
```

**Track Your Team's Shots (Attack Mode):**

**Single Tap = Your Shot:**
```
1. Tap anywhere on rink where shot taken
2. Popup appears:
   ┌─────────────────────────────┐
   │ Shot Result:                │
   │                             │
   │ [⚽ GOAL]                    │
   │ [🧤 SAVE]                    │
   │ [❌ MISS]                    │
   │ [🛡️ BLOCKED]                 │
   │                             │
   └─────────────────────────────┘
3. Select result
4. Dot appears on rink at tap location
5. Score auto-updates if GOAL selected
6. Timer auto-pauses if GOAL or SAVE
```

**Double Tap = Goal Against You:**
```
1. Quickly tap same spot twice (within 300ms)
2. Popup appears:
   ┌─────────────────────────────┐
   │ Goal Against - Why?         │
   │                             │
   │ [Bad Coverage]              │
   │ [Duel Lost]                 │
   │ [Screened Shot]             │
   │ [Other]                     │
   │                             │
   └─────────────────────────────┘
3. Select reason (optional)
4. Away team score increments
5. Goal against recorded at location
```

**Track Opponent Shots (Defense Mode):**

**Single Tap = Opponent Shot:**
```
Same as attack mode, but recording opponent shots
Results: Goal Against, Save (your goalie), Miss, Blocked (by your defense)
```

**Double Tap = Your Goal (Excluded from Shooting Stats):**
```
Your team scored, but you're in defense tracking mode
Goal recorded but marked "excludeFromStats: true"
Won't affect your shooting % calculations
```

**Track Everything (Both Mode):**
```
System prompts for each shot:
"Was this your team's shot or opponent's shot?"
Then proceeds with normal shot/result selection
Most detailed but requires more input during game
```

**Faceoff Tracking:**
```
When timer pauses (goal, save, etc.):
┌─────────────────────────────────────┐
│ Faceoff location?                   │
│                                     │
│ [DEF-L] [DEF-R] [CENTER] [OFF-L] [OFF-R]
│                                     │
│ [Won ✅] [Lost ❌]                  │
│                                     │
│ [Skip - no faceoff]                │
└─────────────────────────────────────┘

Select zone first, then won/lost
Records faceoff with location and result
Calculates win % by zone later
```

**Power Play / Penalty Kill:**
```
Special teams button appears:
┌─────────────────────────────────────┐
│ [⚡ POWERPLAY]  [🛡️ PENALTY KILL]   │
└─────────────────────────────────────┘

Click when penalty occurs:
1. Select type (PP or PK)
2. Select duration:
   ┌─────────────────────────────┐
   │ Penalty Duration:           │
   │ [2 minutes - Minor]         │
   │ [5 minutes - Major]         │
   └─────────────────────────────┘
3. Timer pauses (ref whistle)
4. Visual indicator shows "PP 5v4" or "PK 4v5"
5. All subsequent shots tagged with situation
6. Penalty auto-expires after time
7. Penalty auto-ends if goal scored (2min only)
```

**Undo Last Action:**
```
Made a mistake? You have 30 seconds!
┌─────────────────────────────────────┐
│ Undo Available (28s remaining)      │
│                                     │
│ Last action: Shot marked as Goal    │
│                                     │
│ [↩️  Undo] or press 'Z' key         │
└─────────────────────────────────────┘

Undo removes:
- Last shot from map
- Goal from score (if it was goal)
- Event from timeline
- Restores previous state
```

**Keyboard Shortcuts:**
- `Z` - Undo last action (within 30 seconds)
- `Space` - Play/Pause timer
- `Esc` - Close popups

**Visual Feedback:**
```
Shot dots appear in real-time:
• Green = Goal ⚽
• Blue = Save 🧤
• Red = Miss ❌
• Gray = Blocked 🛡️
• Yellow = Opponent goal against you

Dot size and opacity:
• Recent shots = larger, more opaque
• Older shots = smaller, more transparent
```

**Auto-Save:**
- All shots saved locally immediately (offline-capable)
- Synced to cloud when internet available
- No data loss if connection drops
- Resume tracking after app crash/refresh

---

### 5.3 Quick Stats

**Purpose:** View live game statistics without leaving the bench.

**URL:** `/live-tracking/:gameId/quick-stats`

**What You See:**

```
┌─────────────────────────────────────┐
│ LIVE GAME STATS                     │
│ Hawks vs Eagles • Period 2          │
├─────────────────────────────────────┤
│                                     │
│        TOTAL SHOTS: 18              │
│           (huge font)               │
│                                     │
│     SHOOTING %: 22.2%               │
│        (4 goals / 18 shots)         │
│                                     │
├─────────────────────────────────────┤
│ Period Breakdown:                   │
│                                     │
│ Period 1: 10 shots • 3 goals (30%) │
│ Period 2: 8 shots • 1 goal (12.5%) │
│                                     │
├─────────────────────────────────────┤
│ Faceoffs: 12 - 6 (66.7% won)        │
│                                     │
│ [This Period Only] [Full Game]     │
│                                     │
│ [↻ Refresh] (auto-refreshes 5s)    │
└─────────────────────────────────────┘
```

**What You Can Do:**

**Toggle View:**
- Switch between "This Period" and "Full Game" stats
- See current period performance vs. overall
- Identify period-to-period trends

**Mini Rink Visualization:**
```
┌─────────────────────────────────────┐
│ Shot Locations (mini):              │
│  ┌───────────────────────────────┐ │
│  │          [🥅]                 │ │
│  │     •  •    •                 │ │
│  │   •      💚                   │ │ (Goal)
│  │     •   •   •                 │ │
│  │          [🥅]                 │ │
│  └───────────────────────────────┘ │
│                                     │
│ Goals highlighted in green          │
└─────────────────────────────────────┘
```

**Auto-Refresh:**
- Stats update every 5 seconds automatically
- Or manually click "Refresh" button
- Always shows latest data
- Useful for tablets on bench showing stats to team

**Quick View Mode:**
- Optimized for quick glances during game
- Large, readable numbers
- Essential stats only (no clutter)
- Minimal interaction required

---

### 5.4 Draw Play (Tactical Board)

**Purpose:** Digital whiteboard for drawing plays and tactics during game.

**URL:** `/live-tracking/:gameId/draw-play`

**What You See:**

```
┌─────────────────────────────────────┐
│ Tactical Board                      │
├─────────────────────────────────────┤
│ Tools:                              │
│ [👆] [➡️] [O] [D] [X] [⚫] [🔺] [T] │
│Select Arrow Players  Puck Cone Text│
│                                     │
│  ┌───────────────────────────────┐ │
│  │         [🥅]                  │ │
│  │                               │ │
│  │    O ──→                      │ │
│  │    ↓                          │ │
│  │    O ←─┐                      │ │
│  │        │                      │ │
│  │    D   ▼                      │ │
│  │                               │ │
│  │         [🥅]                  │ │
│  └───────────────────────────────┘ │
│                                     │
│ [📸 Save Drawing] [🗑️ Clear]       │
│ [◀️ Back to Tracking]               │
└─────────────────────────────────────┘
```

**What You Can Do:**

**Drawing Tools:**

1. **Select Tool (Pointer)**
   - Move existing elements
   - Delete elements (tap and delete)
   - Resize elements

2. **Arrow Tool**
   - Click and drag to draw movement arrow
   - Shows player movement paths
   - Color options: Blue, Red, Black
   - Style options: Solid, Dashed, Zigzag

3. **Player Markers**
   - **O** - Offensive player (red)
   - **D** - Defensive player (blue)
   - **X** - Opponent (black)
   - **G** - Goalie (yellow rectangle)
   - Click to place on rink

4. **Objects**
   - **⚫ Puck** - Black circle
   - **🔺 Cone** - Orange triangle (for drills)

5. **Text Tool**
   - Click to place text annotation
   - Type notes like "CRASH NET" or "CYCLE"
   - Useful for labeling plays

**Color Selection:**
```
For arrows and markers:
[🔵 Blue] [🔴 Red] [⚫ Black] [🟡 Yellow]
```

**Use Cases:**

**Timeout Strategy:**
```
1. Team calls timeout
2. Coach opens Draw Play
3. Quickly draws offensive zone setup:
   - D at point
   - Two O in front of net
   - One O in corner
   - Arrows showing puck movement
4. Shows tablet to players
5. Saves drawing for post-game review
```

**Between Period Adjustments:**
```
1. Period ends
2. Coach draws defensive zone coverage
3. Shows areas opponent scored from
4. Draws correct defensive positioning
5. Saves as "Period 2 Defensive Adjustments"
```

**Post-Game Review:**
```
1. After game, access saved drawings
2. Review what was communicated
3. See if adjustments worked
4. Use in next practice to reinforce
```

**Save Drawing:**
```
Click "Save Drawing":
┌─────────────────────────────┐
│ Save Tactical Drawing       │
│                             │
│ Title: [PP Setup - Left]    │
│ Notes: [Optional notes]     │
│                             │
│ Saved with:                 │
│ • Game ID                   │
│ • Period                    │
│ • Game time                 │
│                             │
│ [Save] [Cancel]             │
└─────────────────────────────┘
```

**Export Drawing:**
- Future: Export as PNG image
- Future: Share to team messaging group
- Future: Print for handouts

---

## 6. Data Analysis Page

**Purpose:** Comprehensive game and season analytics with heat maps and insights.

**URL:** `/analysis`

### What You See

**Filter Panel (Collapsible):**
```
┌─────────────────────────────────────┐
│ Filters ▼                           │
├─────────────────────────────────────┤
│ Season: [Fall 2024 ▼]               │
│ Team: [Hawks U14 ▼]                 │
│ Date Range:                         │
│   From: [📅 Sep 1]                  │
│   To: [📅 Nov 30]                   │
│                                     │
│ Advanced Filters:                   │
│ Periods: [1] [2] [OT] [All]         │
│ Results: [Goals] [Saves] [Misses]   │
│           [Blocked] [All]           │
│ Situation: [Even] [PP] [PK] [All]   │
│                                     │
│ Game Selection:                     │
│ ☐ Hawks vs Eagles (Mar 15)         │
│ ☐ Hawks vs Thunder (Mar 12)        │
│ ☑ Hawks vs Lightning (Mar 10)      │
│ ☐ Select All (10 games)            │
│                                     │
│ [Apply Filters] [Reset]            │
└─────────────────────────────────────┘
```

**Main Visualization:**
```
┌─────────────────────────────────────┐
│ [Scatter] [Heat Map] [Efficiency]   │
├─────────────────────────────────────┤
│                                     │
│  ┌───────────────────────────────┐ │
│  │         [🥅]                  │ │
│  │                               │ │
│  │    •💚•  •  💚               │ │  (Heat map)
│  │  •  ••💚    •                │ │  Intensity shows
│  │ •💚  •   💚•                 │ │  shot frequency
│  │    •  •   •                  │ │
│  │         [🥅]                  │ │
│  └───────────────────────────────┘ │
│                                     │
│ 47 shots analyzed                   │
│ Shooting %: 21.3%                   │
└─────────────────────────────────────┘
```

**Statistics Cards:**
```
┌─────────────┬─────────────┬─────────────┐
│ Total Shots │   Goals     │ Shooting %  │
│     47      │     10      │    21.3%    │
└─────────────┴─────────────┴─────────────┘

┌─────────────┬─────────────┬─────────────┐
│   Saves     │   Misses    │  Blocked    │
│     28      │      7      │      2      │
└─────────────┴─────────────┴─────────────┘
```

**Zone Analytics:**
```
┌─────────────────────────────────────┐
│ Zone-Based Shooting                 │
├─────────────────────────────────────┤
│ High Slot:  8 shots • 4 goals (50%) │
│ ████████████████████░░░░░░ 50%     │
│                                     │
│ Low Slot:  6 shots • 2 goals (33%)  │
│ ████████████░░░░░░░░░░░░░░ 33%     │
│                                     │
│ Left Circle: 5 shots • 1 goal (20%) │
│ ██████░░░░░░░░░░░░░░░░░░░░ 20%     │
│                                     │
│ [View All 9 Zones]                  │
└─────────────────────────────────────┘
```

### What You Can Do

**Filter by Season:**
- Select season from dropdown
- Shows all games from that season
- Calculate season-long statistics
- Compare different seasons

**Filter by Games:**
- Select specific games (checkboxes)
- Multi-game selection
- Quick presets:
  - Last 3 games
  - Last 5 games
  - This month
  - Select all

**Comparison Modes:**

**Overlay Mode:**
```
Shows multiple games on same rink
Different color per game:
┌─────────────────────────────────────┐
│ Legend:                             │
│ 🔵 vs Eagles (Mar 15)               │
│ 🔴 vs Thunder (Mar 12)              │
│ 🟢 vs Lightning (Mar 10)            │
│                                     │
│  ┌───────────────────────────────┐ │
│  │         [🥅]                  │ │
│  │   🔵   🔴 🟢                  │ │
│  │  🔵🔴   🔴 🟢                 │ │
│  │ 🔵 🔴🟢  🔴                   │ │
│  │         [🥅]                  │ │
│  └───────────────────────────────┘ │
│                                     │
│ Compare shot patterns across games  │
└─────────────────────────────────────┘
```

**Side-by-Side Mode:**
```
Shows 2-3 games in separate rinks
Compare directly:
┌──────────────┬──────────────┬──────────────┐
│ vs Eagles    │ vs Thunder   │ vs Lightning │
│              │              │              │
│  [Rink 1]    │  [Rink 2]    │  [Rink 3]    │
│              │              │              │
│ 28 shots     │ 22 shots     │ 25 shots     │
│ 18% shooting │ 9% shooting  │ 20% shooting │
└──────────────┴──────────────┴──────────────┘
```

**Aggregate Mode:**
```
Combines all selected games into one heat map
Shows cumulative patterns:
- Total shots from all games
- Overall shooting % across games
- Identify consistent patterns
- Season-long hot zones
```

**Visualization Modes:**

**Scatter Plot:**
- Individual shot dots
- Color-coded by result (goal, save, miss, blocked)
- See exact shot locations
- Identify shooting patterns

**Heat Map (Density):**
- Gradient intensity shows frequency
- Red = high shot volume
- Blue = low shot volume
- Shows "where do we shoot from most?"

**Heat Map (Efficiency):**
- Gradient intensity shows success rate
- Green = high shooting %
- Red = low shooting %
- Shows "where do we score from?"

**Zone Analytics - Interactive:**
```
Click on any zone in heat map:
┌─────────────────────────────────────┐
│ HIGH SLOT STATISTICS                │
├─────────────────────────────────────┤
│ Total Shots: 8                      │
│ Goals: 4                            │
│ Saves: 3                            │
│ Misses: 1                           │
│ Blocked: 0                          │
│                                     │
│ Shooting %: 50.0%                   │
│ Team Average: 21.3%                 │
│                                     │
│ Efficiency: 235% of average         │
│ ⭐ STRENGTH - Keep shooting here!   │
│                                     │
│ Period Breakdown:                   │
│ Period 1: 5 shots • 3 goals (60%)   │
│ Period 2: 3 shots • 1 goal (33%)    │
└─────────────────────────────────────┘
```

**Smart Insights Panel:**
```
┌─────────────────────────────────────┐
│ 🤖 AI-Generated Insights            │
├─────────────────────────────────────┤
│ STRENGTHS:                          │
│ ✅ High slot is your best zone      │
│    • 50% shooting (4/8 shots)       │
│    • 235% above average             │
│                                     │
│ ✅ 2nd period improved significantly│
│    • Period 1: 15% • Period 2: 30%  │
│                                     │
│ OPPORTUNITIES:                      │
│ ⚠️  Only 2 shots from right side    │
│    • Predictable attack pattern     │
│    • Opponent can overload left     │
│                                     │
│ ⚠️  Low shooting % from outside     │
│    • 8% from beyond circles (2/25)  │
│    • Need to get closer to net      │
│                                     │
│ TRENDS:                             │
│ 📈 Shooting % up 8% last 3 games    │
│ 📈 Shot volume increasing           │
│ 📉 Faceoff win % declining          │
│                                     │
│ [View Detailed Report]              │
└─────────────────────────────────────┘
```

**Faceoff Analytics:**
```
┌─────────────────────────────────────┐
│ Faceoff Win Rates by Zone           │
├─────────────────────────────────────┤
│ Defensive Left:   12-5  (70.6%) ✅  │
│ Defensive Right:  8-7   (53.3%)     │
│ Center Ice:       15-12 (55.6%)     │
│ Offensive Left:   6-9   (40.0%) ⚠️  │
│ Offensive Right:  9-6   (60.0%)     │
│                                     │
│ Overall:          50-39 (56.2%)     │
│                                     │
│ INSIGHTS:                           │
│ • Strong in defensive zone          │
│ • Weak in offensive left            │
│ • Practice needed on O-zone draws   │
└─────────────────────────────────────┘
```

**Period Breakdown:**
```
┌─────────────────────────────────────┐
│ Performance by Period               │
├─────────────────────────────────────┤
│        Period 1    Period 2    OT   │
│ Shots:   25         22         0    │
│ Goals:   6          4          0    │
│ Shot %:  24%        18%        -    │
│                                     │
│ Chart:                              │
│ 30│     ▉                           │
│ 25│     ▉   ▉                       │
│ 20│     ▉   ▉                       │
│ 15│     ▉   ▉                       │
│ 10│     ▉   ▉                       │
│  5│     ▉   ▉                       │
│  0└─────────────                    │
│      P1   P2   OT                   │
│                                     │
│ ⚠️ Period 2 performance drops       │
│    • 6% shooting decline            │
│    • Conditioning issue?            │
└─────────────────────────────────────┘
```

**Export Options:**
```
Click "Export Report":
┌─────────────────────────────┐
│ Export Game Report          │
│                             │
│ Include:                    │
│ ☑ Summary Statistics        │
│ ☑ Heat Maps                 │
│ ☑ Zone Analytics            │
│ ☑ Period Breakdown          │
│ ☑ Smart Insights            │
│ ☑ Faceoff Analysis          │
│ ☐ Shot List (detailed)      │
│                             │
│ Format: [📄 PDF ▼]          │
│   • PDF (recommended)       │
│   • CSV (raw data)          │
│   • JSON (for other apps)   │
│                             │
│ [Generate Report]           │
└─────────────────────────────┘

PDF includes:
• Professional header with team logo
• Executive summary
• All selected visualizations
• Coaching recommendations
• Ready to share with team/parents
```

---

## 7. Training Page

**Purpose:** Manage drills and practice planning.

**URL:** `/training`

### What You See

**Drill Library:**
```
┌─────────────────────────────────────┐
│ Drill Library (48 drills)           │
├─────────────────────────────────────┤
│ Filters:                            │
│ Category: [All ▼] [Shooting] [Pass] │
│ Tags: [#slot #shooting]             │
│ Search: [_____________]             │
│                                     │
│ [+ New Drill] [Import from Commun.] │
└─────────────────────────────────────┘

Drill Cards:
┌─────────────────────────────────────┐
│ Slot Shooting Drill                 │
│ 🎯 Shooting • 10 minutes            │
│                                     │
│ [Drill Diagram Thumbnail]           │
│                                     │
│ Tags: #slot #shooting #forwards     │
│ ⭐⭐⭐⭐⭐ 4.8 (24 ratings)           │
│                                     │
│ [View] [Edit] [Add to Practice]    │
└─────────────────────────────────────┘
```

**Practice Plans:**
```
┌─────────────────────────────────────┐
│ Upcoming Practices (2)              │
├─────────────────────────────────────┤
│ Tuesday Practice - Mar 19, 7:00 PM  │
│ Duration: 60 minutes • 5 drills     │
│                                     │
│ [View Plan] [Edit] [Start Practice] │
└─────────────────────────────────────┘
```

### What You Can Do

**Browse Drill Library:**
- View all drills in library
- Filter by category (Shooting, Passing, Defense, Skating, Other)
- Search by keywords
- Filter by tags
- Sort by rating, date, duration

**Create New Drill:**
```
Click "+ New Drill":
┌─────────────────────────────┐
│ New Drill                   │
│                             │
│ Title: [_____________]      │
│ Description: [______]       │
│ Duration: [10] minutes      │
│ Category: [Shooting ▼]      │
│ Tags: [#slot #forwards]     │
│                             │
│ [Open Drill Designer]       │
└─────────────────────────────┘

Opens visual drill designer
```

**Drill Designer:**
```
Professional canvas interface:
┌─────────────────────────────────────┐
│ Drill: Slot Shooting                │
├─────────────────────────────────────┤
│ Tools:                              │
│ [Select] [O] [D] [X] [⚫] [🔺]      │
│         Offense Defense Opp Puck Cone
│                                     │
│ Lines:                              │
│ [Skating] [Pass] [Shot] [Carry]     │
│ (blue)   (green)(red)  (dotted)     │
│                                     │
│  ┌───────────────────────────────┐ │
│  │         [🥅]                  │ │
│  │                               │ │
│  │    O ──➡️                     │ │
│  │    ↓  ⚫                      │ │
│  │    O ⚡                       │ │ (shot)
│  │       ↓                       │ │
│  │         [🥅]                  │ │
│  └───────────────────────────────┘ │
│                                     │
│ [Save Drill] [Export Image]        │
└─────────────────────────────────────┘
```

**Drawing Tools:**
- **Players:** Place O (offense), D (defense), X (opponent)
- **Objects:** Pucks, cones for drill setup
- **Movement:** Skating paths (curved blue lines)
- **Actions:** Pass lines (dashed green), Shots (red arrows)
- **Puck Carry:** Dotted black lines

**Save & Export:**
- Save drill to personal library
- Export as PNG image
- Share to community (future)
- Include in practice plans

**Create Practice Plan:**
```
Click "+ New Practice Plan":
┌─────────────────────────────┐
│ Practice Plan               │
│                             │
│ Name: [Tuesday Practice]    │
│ Date: [📅 Mar 19]           │
│ Time: [🕐 7:00 PM]          │
│                             │
│ Drill Sequence:             │
│ 1. [Add Drill ▼]            │
│    Duration: [__] min       │
│ 2. [Add Drill ▼]            │
│    Duration: [__] min       │
│ 3. [Add Break]              │
│    Duration: [5] min        │
│                             │
│ Total Duration: 60 min      │
│                             │
│ Notes: [_____________]      │
│                             │
│ [Save Practice Plan]        │
└─────────────────────────────┘
```

**Add Drills to Plan:**
- Select from drill library
- Specify duration for each drill
- Reorder drills (drag and drop)
- Add breaks between drills
- Auto-calculate total time

**View Practice Plan:**
```
┌─────────────────────────────────────┐
│ Tuesday Practice - Mar 19, 7:00 PM  │
│ Total Duration: 60 minutes          │
├─────────────────────────────────────┤
│ 7:00-7:10 (10min) Warm-up Skating   │
│ [View Drill Diagram]                │
│                                     │
│ 7:10-7:25 (15min) Slot Shooting     │
│ [View Drill Diagram]                │
│                                     │
│ 7:25-7:30 (5min) Water Break        │
│                                     │
│ 7:30-7:50 (20min) 2-on-1 Defense    │
│ [View Drill Diagram]                │
│                                     │
│ 7:50-8:00 (10min) Scrimmage         │
│                                     │
│ [Edit Plan] [Print] [Start Practice]│
└─────────────────────────────────────┘
```

**During Practice:**
- Mark drills as completed (checkboxes)
- Adjust timing on the fly
- Skip drills if time short
- Add notes for next time

---

## Quick Reference: User Actions by Goal

### "I want to track a game"

1. Home → "Start Game" OR
2. Games → "+ Create Game" → Fill form → "Start Game"
3. Select tracking mode (Attack/Defense/Both)
4. Select defending side (Left/Right)
5. Start timer with Play button
6. Tap rink to record shots
7. End game when complete

### "I want to see how we're doing"

1. Home → View dashboard stats OR
2. Analysis → Select season/games → View heat maps
3. Examine zone statistics
4. Read smart insights
5. Export PDF report

### "I want to prepare for next opponent"

1. Games → Find previous game vs opponent
2. Click "View Analysis"
3. Study shot patterns and heat maps
4. Note shooting zones and tendencies
5. Plan defensive strategy based on data

### "I want to plan practice"

1. Training → "New Practice Plan"
2. Select date and time
3. Browse drill library
4. Add drills to plan
5. Adjust durations
6. Save plan
7. Reference during practice

### "I want to create a drill"

1. Training → "+ New Drill"
2. Fill in basic info
3. Open drill designer
4. Use tools to draw drill setup
5. Add movement arrows and passes
6. Save to library
7. Use in future practice plans

---

**Next:** Read `04-USER-WORKFLOWS.md` for complete user journeys and scenarios.
