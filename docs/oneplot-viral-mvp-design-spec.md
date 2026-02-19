# OnePlot - Viral MVP Design Specification

Version 1.0 (Frontend-Only, Scatter-Focused)

## 1. Product Overview

### 1.1 Product Name
OnePlot

### 1.2 Slogan
- One CSV. One Click. One Perfect Plot.
- Turn your CSV into a journal-ready scatter plot in seconds.

### 1.3 Product Goal
OnePlot is a frontend-only web tool focused on helping researchers create publication-quality scatter plots for relationship analysis as quickly as possible.

It is not meant to replace full statistical software. It is intentionally focused on one job:
- Build one high-quality relationship-analysis figure fast.

## 2. Strategy

### 2.1 Phase 1 Goal (Viral MVP)
- No login
- No server-side storage
- Fully frontend
- Public and free
- Instant SVG download
- Launch in 3-4 weeks
- Acquire early traffic quickly

### 2.2 Long-Term Strategy
- Phase 1: Free viral scatter tool
- Phase 2: Feature expansion (journal presets, PNG, Excel, multi-Y)
- Phase 3: Paid Pro (multi-panel, advanced stats, team storage, SaaS)

## 3. Target Users
- Graduate students
- Postdocs
- Researchers
- Experimental data analysts
- Authors preparing manuscripts

Common pain points:
- Excel scatter style looks messy
- Regression, r, and R^2 take extra steps
- Journal formatting is hard to match
- Illustrator cleanup is time-consuming

OnePlot solves this within about 10 seconds.

## 4. MVP Scope (Intentionally Minimal)

### 4.1 Included in MVP
- CSV upload
- Scatter plot generation
- Linear regression (default ON)
- Pearson r
- R^2
- n display
- Nature-style default
- Single-column (85 mm) default figure size
- SVG export

### 4.2 Excluded (Phase 2+)
- Science/Cell presets
- Spearman
- p-value
- Log scale
- PNG 1200 dpi
- PDF
- Excel import (optional for phase 2)
- Multi-Y
- Project save/load
- Draggable stats box

## 5. UI Design

### 5.1 Initial Screen
Top center:
- OnePlot
- Make Journal-Ready Scatter Plots in Seconds

Center button:
- Upload CSV

Bottom message:
- No login. No server upload. 100% in your browser.

### 5.2 Post-Upload Screen
Left panel:
- X column dropdown
- Y column dropdown

Right panel:
- Scatter SVG render

Top-right of figure:
- Stats box

Bottom action:
- Download SVG

## 6. Default Visual Settings

### 6.1 Scatter Marker
- Size: 4 pt
- Opacity: 0.75
- Stroke: 0.5 pt
- Stroke color: slightly darker than fill

### 6.2 Regression
- Default: ON
- Method: Linear
- CI band: OFF

### 6.3 Stats Box
Default fields:
- r (Pearson)
- R^2
- n

Not included in MVP:
- Spearman
- p-value

Position:
- Fixed top-right

Display format:
```text
r = 0.83
R^2 = 0.69
n = 124
```

## 7. Figure Size Specs

### 7.1 Single-Column (Default)
- Width: 85 mm
- Height: 64 mm (4:3)
- Margins:
  - Top: 8 mm
  - Right: 6 mm
  - Bottom: 12 mm
  - Left: 14 mm

### 7.2 Double-Column (Phase 2)
- Width: 180 mm
- Height: 110 mm

## 8. Typography
- Primary: Noto Sans
- Fallback: Arial, Helvetica, sans-serif

Single-column defaults:
- Axis label: 8 pt
- Tick label: 7 pt
- Stats box: 7 pt

## 9. Journal Style (Nature Default)
- Grid: Off
- Axis color: #222
- Minimalist visual style
- No top/right border
- Colorblind-safe palette

## 10. Statistical Logic
All calculations run on frontend.

### 10.1 Linear Regression
- Least squares
- Slope
- Intercept
- R^2

### 10.2 Pearson r
- Covariance-based correlation

Deferred to Phase 2:
- Spearman
- p-value

## 11. Export Rules

### 11.1 SVG (Default)
- Preserve vector fidelity
- Optional text vectorization (future)
- Include watermark

Watermark text:
- Generated with OnePlot.app

Placement:
- Bottom center, small and light

## 12. Tech Stack
- React
- Vite
- TypeScript
- PapaParse (CSV)
- simple-statistics (stats)
- Pure SVG rendering
- Cloudflare Pages hosting

Constraints:
- Fully frontend
- No data transmission to server

## 13. Code Structure
```text
/core
  regression.ts
  stats.ts
  scales.ts

/render
  scatterSvg.ts
  axis.ts

/presets
  nature.ts

/components
  UploadPanel.tsx
  MappingPanel.tsx
  ScatterView.tsx
  ExportButton.tsx
```

## 14. Viral Design Elements

### 14.1 Simplicity
Fewer features improve shareability.

### 14.2 Demo Dataset
Immediate hands-on trial.

### 14.3 Watermark
Natural distribution through exported figures.

### 14.4 Copy Strategy
- Stop using Excel for scatter plots.
- Make publication-ready figures in seconds.

## 15. Post-Launch Metrics
- Number of uploads
- Number of SVG downloads
- Average session duration
- Return user rate

## 16. Expansion Plan

### Phase 2
- Excel import
- Multiple Y
- Journal preset selector
- PNG export
- Spearman
- p-value
- Log scale

### Phase 3 (Pro)
- Multi-panel builder
- Automated statistical analysis
- Auto caption generation
- Team storage
- SaaS

## 17. Core Philosophy
OnePlot is not a generic graph tool.

It is a specialized tool for creating manuscript-ready scatter plots as fast as possible.

- Complexity is the enemy.
- Speed is everything.
- The first 10-second experience decides success.

## 18. Conclusion
OnePlot is designed to be:
- Researcher-friendly
- Fully frontend
- Viral-first
- Structurally extensible

If MVP traction is strong, it can expand into a broader Research AI Toolkit ecosystem.
