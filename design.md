# FridgeAI — Mobile App Design Document

## Brand Identity

- **Primary Color:** #639922 (green)
- **Background:** #000000 (pure black)
- **Surface:** #111111 / #1A1A1A (dark cards)
- **Surface Elevated:** #222222 (modals, overlays)
- **Foreground:** #FFFFFF (primary text)
- **Muted:** #9BA1A6 (secondary text)
- **Border:** #2A2A2A (subtle dividers)
- **Error:** #F87171
- **Success:** #639922

## Screen List

1. **First Launch / Auth Screen** — Logo, tagline, Google sign-in, Guest option
2. **Home Screen** — Greeting, scan counter, last scan card, recipe ideas
3. **Pre-Scan Tips Screen (Fridge)** — Tips before opening camera
4. **Pre-Scan Tips Screen (Pantry)** — Tips specific to pantry scanning
5. **Camera Screen** — Full-screen camera with viewfinder overlay
6. **Analyzing Screen** — Animated sequential loading steps
7. **Ingredient Review Screen** — Tag-based ingredient editor
8. **No Fridge Detected Screen** — Error state with retry
9. **Recipe Results Screen** — 5 recipe cards sorted by cook time
10. **Recipe Detail Screen** — Full recipe with photo, ingredients, steps
11. **Pantry Screen** — Saved pantry items, editable tags
12. **Recipes Tab** — Saved/favorited recipes
13. **Profile Screen** — User stats, menu items
14. **Paywall Screen** — Pro upgrade with pricing options

## Navigation Structure

```
Root Stack
├── (auth)
│   └── index.tsx          ← First Launch Screen
└── (tabs)                 ← Main App (after auth)
    ├── index.tsx           ← Home Screen
    ├── recipes.tsx         ← Recipes Tab (saved)
    ├── pantry.tsx          ← Pantry Screen
    └── profile.tsx         ← Profile Screen
    
Modal/Stack Screens (pushed over tabs):
├── pre-scan-tips.tsx       ← Pre-Scan Tips (fridge)
├── pantry-scan-tips.tsx    ← Pre-Scan Tips (pantry)
├── camera.tsx              ← Camera Screen
├── analyzing.tsx           ← Analyzing Screen
├── ingredient-review.tsx   ← Ingredient Review
├── no-fridge-detected.tsx  ← No Fridge Detected
├── recipe-results.tsx      ← Recipe Results
├── recipe-detail.tsx       ← Recipe Detail
└── paywall.tsx             ← Paywall Screen
```

## Tab Bar Design

- 4 tabs: Home, Recipes, Pantry, Profile
- Elevated green circle camera button in CENTER (5th element)
- Dark background matching app theme
- Active tab: green (#639922)
- Inactive tab: muted gray

## Primary Content Per Screen

### Home Screen
- Time-based greeting + wave emoji
- "What's in your fridge?" title
- Scan counter card (3/3 with progress bar, hidden for Pro)
- Last scan results card (date, ingredient count, "View recipes" button)
- Recipe Ideas horizontal scroll (2 cards with food photos)
- "Scan your fridge" button above nav bar

### Camera Screen
- Full-screen CameraView
- Corner bracket viewfinder overlay (SVG)
- Flash toggle (top right)
- X cancel button (top left)
- Large white circular capture button (bottom)
- Hint text below viewfinder

### Ingredient Review Screen
- "Found X ingredients" title
- Green removable tags (ingredient chips)
- + button to add missing ingredients
- "Find recipes" CTA button

### Recipe Results Screen
- FlatList of 5 recipe cards
- Each card: food photo, name, cook time, difficulty badge, match %
- Sorted fastest → longest

### Recipe Detail Screen
- Large hero food photo
- Name, cook time, difficulty, servings
- Ingredients list with quantities + pantry labels
- Numbered step-by-step instructions
- Heart save button

### Pantry Screen
- "My Pantry" title
- Empty state: cabinet icon + descriptive text + two action buttons
- Filled state: editable ingredient tags grid
- Persistent across app restarts (AsyncStorage)

## Key User Flows

1. **First Launch:** Splash → Auth Screen → Home
2. **Fridge Scan:** Home → Pre-Scan Tips → Camera → Analyzing → Ingredient Review → Recipe Results → Recipe Detail
3. **Scan Limit Hit:** Camera button → Paywall (when 0 scans remain)
4. **Pantry Scan:** Pantry Tab → Pre-Scan Tips (Pantry) → Camera → Analyzing → Confirmation
5. **Save Recipe:** Recipe Detail → Heart button → Recipes Tab
6. **Upgrade:** Profile → Upgrade to Pro → Paywall

## Color Tokens (theme.config.js)

```js
primary:    { light: '#639922', dark: '#639922' }
background: { light: '#000000', dark: '#000000' }
surface:    { light: '#1A1A1A', dark: '#1A1A1A' }
foreground: { light: '#FFFFFF', dark: '#FFFFFF' }
muted:      { light: '#9BA1A6', dark: '#9BA1A6' }
border:     { light: '#2A2A2A', dark: '#2A2A2A' }
success:    { light: '#639922', dark: '#639922' }
warning:    { light: '#FBBF24', dark: '#FBBF24' }
error:      { light: '#F87171', dark: '#F87171' }
```
