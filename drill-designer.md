# Professional Hockey Drill Designer - Implementation Overview

## Current Status
A professional hockey drill drawing system has been implemented using Konva.js, designed to meet the specific needs of inline hockey coaches. The system provides smooth curve drawing capabilities and hockey-specific tools.

## Architecture

### Technical Stack
- **React + TypeScript** - Type-safe component architecture
- **Konva.js + react-konva** - Professional 2D canvas graphics library
- **simplify-js** - Douglas-Peucker algorithm for smooth curve simplification
- **lodash.throttle** - Performance optimization for 60fps drawing
- **Zustand** - State management for undo/redo functionality

### Layer Architecture (5-Layer System)
```
UI Layer           - Toolbar and controls overlay
↓
Temp Layer         - Temporary drawing elements during interaction
↓
Drawing Layer      - Active drawing strokes and lines
↓
Object Layer       - Placed hockey objects (players, pucks, cones)
↓
Rink Layer         - Background rink image (/images/rink.png)
```

## Core Features Implemented

### 🏒 Hockey-Specific Drawing Tools

**Movement Types (Free-form Curved)**
- `skating` - Forward player movement (blue, curved, tension: 0.5)
- `backward` - Backward skating (purple, dashed, curved)
- `carry` - Puck carrying (black, dotted, curved)

**Action Types (Straight Lines)**
- `passing` - Passes between players (green, dashed, straight)
- `shooting` - Shots on goal (red, solid, straight, thick)

**Hockey Objects**
- **Players**: Offense (red O), Defense (blue D), Opponent (black X), Goalie (yellow G rectangle)
- **Equipment**: Pucks (black circles), Cones (orange triangles)

### 🎨 User Interface

**Professional Floating Toolbar** (`ProfessionalToolbar.tsx`)
- Tool selection with visual feedback
- Object counters showing current drill composition
- Hockey-specific icons and color coding
- Responsive design for mobile/tablet use

**Improved Layout** (`DrillDesignerKonva.tsx`)
- **Vertical stacking**: Drill info on top, canvas below (not cramped sidebar)
- **Full rink visibility**: 1200x600 canvas (vs previous 800x400)
- **Streamlined form**: 4-column grid for drill metadata
- **Auto-save**: 3-second debounced saves with offline detection

### ⚡ Performance Optimizations

**Drawing Performance**
- Throttled mouse/touch input at 60fps
- Point simplification using Douglas-Peucker algorithm
- Layer separation for optimal rendering
- `batchDraw()` calls to minimize redraws

**Memory Management**
- Efficient object pooling for drawing elements
- Proper event cleanup on unmount
- Optimized re-renders with React.memo patterns

## File Structure

```
src/components/konva/
├── ProfessionalHockeyCanvas.tsx     # Main Konva drawing canvas
├── ProfessionalToolbar.tsx          # Hockey-specific floating toolbar
├── ProfessionalDrillDesigner.tsx    # Wrapper with keyboard shortcuts
├── HockeyToolbar.tsx               # Legacy toolbar (unused)
├── KonvaDrawingCanvas.tsx          # Legacy canvas (unused)
└── KonvaDrawingWrapper.tsx         # Legacy wrapper (unused)

src/pages/Training/
└── DrillDesignerKonva.tsx          # Main drill designer page

src/types/index.ts                  # HockeyObject interface definitions
```

## Data Models

### HockeyObject Interface
```typescript
export interface HockeyObject {
  id: string;
  type: 'player' | 'puck' | 'cone' | 'line';
  x: number;
  y: number;
  playerType?: 'offense' | 'defense' | 'opponent' | 'goalie';
  points?: number[]; // For lines - flat array [x1,y1,x2,y2,...]
  lineType?: 'skating' | 'passing' | 'shooting' | 'backward' | 'carry';
  color?: string;
  selected?: boolean;
}
```

### Drawing Modes
```typescript
export type DrawingMode =
  | 'select'      // Object selection and manipulation
  | 'offense'     // Place offensive players
  | 'defense'     // Place defensive players
  | 'opponent'    // Place opponent players
  | 'goalie'      // Place goalie
  | 'puck'        // Place pucks
  | 'cone'        // Place cones
  | 'skating'     // Draw curved skating paths
  | 'passing'     // Draw straight pass lines
  | 'shooting'    // Draw straight shot lines
  | 'backward'    // Draw curved backward skating
  | 'carry';      // Draw curved puck carrying
```

## User Workflow

1. **Drill Setup**: Enter title, category, duration, tags in top form
2. **Canvas Drawing**: Use floating toolbar to select tools
3. **Object Placement**: Click to place players, pucks, cones
4. **Path Drawing**: Click and drag to draw movement/action lines
5. **Auto-Save**: System saves every 3 seconds with visual feedback
6. **Export**: Generate drill diagrams (not yet implemented)

## Keyboard Shortcuts

- `V` - Select mode
- `D` - Defense player mode
- `P` - Puck placement mode
- `S` - Skating path mode
- `E` - Shooting mode
- `Ctrl+Z` - Undo
- `Ctrl+Y` - Redo
- `Ctrl+Shift+Z` - Redo (alternative)

## Known Issues & Limitations

### Current Problems ❌
1. **Drawing Quality**: Curve drawing doesn't feel as smooth/natural as desired
2. **Limited Hockey Features**: Missing specialized hockey tools (face-offs, line changes, etc.)
3. **No Text Labels**: Cannot add text annotations to diagrams
4. **No Export**: Cannot export drill diagrams as images/PDFs
5. **Performance on Mobile**: Touch drawing may feel sluggish on slower devices

### Missing Hockey-Specific Features
- Face-off circles and positioning
- Line change indicators
- Zone-specific plays (power play formations)
- Player numbering system
- Drill timing/sequencing
- Coach positioning indicators

## Integration Points

### Database Integration
- Drills saved to IndexedDB via `dbHelpers.createDrill()`
- Canvas data stored as JSON string in `canvasData` field
- Automatic conversion from legacy drill format
- Auto-save with 3-second debounce

### Navigation Integration
- Accessible via "New Drill (Pro)" button on Training page
- Integrates with existing drill library system
- Maintains drill metadata (category, tags, duration)

## Future Enhancements Needed

### Immediate Improvements
1. **Better Drawing Feel**: Improve curve smoothing and responsiveness
2. **Hockey-Specific Tools**: Add face-off, line change, zone play tools
3. **Text Annotations**: Allow text labels on diagrams
4. **Export Functionality**: Generate PNG/PDF drill diagrams
5. **Mobile Optimization**: Improve touch drawing performance

### Advanced Features
1. **Drill Sequencing**: Multi-step drill creation with timing
2. **Animation Support**: Show player movement over time
3. **Template System**: Pre-built drill templates for common plays
4. **Sharing System**: Share drills between coaches/teams
5. **Video Integration**: Link drill diagrams to video examples

## Development Context

This implementation was created to replace a previous custom canvas solution that was deemed insufficient. The focus was on:

1. **Professional Quality**: Matching the standard of tools like icehockeysystem.com
2. **Hockey-Specific Design**: Understanding the difference between curved movement and straight actions
3. **Real Rink Usage**: Using actual rink.png background instead of basic shapes
4. **Performance**: Smooth 60fps drawing experience
5. **Coach-Friendly UX**: Tools that make sense to actual hockey coaches

The system represents a significant technical upgrade but still requires refinement to meet professional coaching standards.