# Component Library

## Core Components

### Layout & Structure
- **GlassCard** - Glassmorphism container with hover effects
- **NeuralBackground** - Animated gradient background
- **FloatingParticles** - Ambient particle system
- **PageTransition** - Page transition wrapper

### AI & Interview
- **AIAvatar** - Animated AI interviewer (sm/md/lg/xl sizes)
- **Waveform** - Audio visualization for AI speaking
- **ScoreRing** - Circular progress indicator

### UI Elements
- **Button** - Premium button with variants (primary, secondary, outline, ghost)
- **StatusBadge** - Connection status indicator
- **LoadingSpinner** - Triple-ring loading animation
- **ProgressBar** - Animated gradient progress
- **CustomCursor** - Futuristic dual-ring cursor

## Screen Components

1. **LandingPage** - Hero section with features
2. **LoginPage** - Authentication form
3. **Dashboard** - Main dashboard with sidebar
4. **ResumeUpload** - Drag-drop resume upload
5. **AILoadingScreen** - Neural network loading
6. **InterviewLobby** - Pre-interview setup
7. **LiveInterview** - Main interview interface
8. **Analytics** - Performance analytics

## Usage Examples

### GlassCard
```tsx
<GlassCard hover className="p-6">
  <h3>Card Title</h3>
  <p>Card content</p>
</GlassCard>
```

### AIAvatar
```tsx
<AIAvatar size="lg" isActive={true} />
```

### Button
```tsx
<Button variant="primary" size="lg" icon={<Icon />}>
  Click Me
</Button>
```

### StatusBadge
```tsx
<StatusBadge status="online" label="Connected" />
<StatusBadge status="processing" label="Analyzing" />
```

### ProgressBar
```tsx
<ProgressBar 
  progress={75} 
  label="Technical Skills" 
  variant="gradient" 
/>
```

### ScoreRing
```tsx
<ScoreRing score={87} size={120} label="Overall" />
```

## Component Locations

All components are located in:
```
/src/app/components/
```

## Styling

Components use:
- Tailwind CSS v4 for styling
- Motion for animations
- CSS custom properties for theming
- Glassmorphism patterns
