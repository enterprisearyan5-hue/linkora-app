# Design Brief

## Direction & Purpose
Linkora is a dark-mode social platform with passwordless (Internet Identity) authentication. This design system supports enhanced onboarding for new users and account recovery guidance—reducing signup friction and helping users regain access without passwords. Visual identity: trustworthy, clear, educational.

## Tone
Refined minimalism with educational clarity. Trustworthy but not corporate. No generic defaults—intentional depth through card elevation, purple accent usage, and typographic hierarchy.

## Differentiation
**Onboarding landing screen** with hero section, value prop cards, and step-by-step flow guidance. **Account Recovery page** explains Internet Identity recovery phrases and device authentication without password reset (passwordless paradigm). **Enhanced auth modal** with visible recovery link and expanded guidance.

## Color Palette
| Role | Light | Dark | Purpose |
|------|-------|------|---------|
| Primary | `0.55 0.22 264` | `0.65 0.25 264` | Purple accent, CTAs, interactive focus |
| Foreground | `0.145 0 0` | `0.985 0 0` | Text, primary content |
| Card | `1 0 0` | `0.16 0 0` | Surface for auth forms, educational cards |
| Border | `0.90 0 0` | `0.25 0 0` | Subtle dividers, input borders |
| Muted | `0.96 0 0` | `0.22 0 0` | Secondary backgrounds, disabled states |
| Destructive | `0.577 0.245 27.325` | `0.60 0.22 27` | Error, critical actions |

## Typography
**Display**: Fraunces (serif, landing hero, section titles). **Body**: General Sans (sans-serif, body text, UI copy, onboarding steps). **Hierarchy**: Display `32px/700` headers, Body `16px/400` baseline, `14px/500` labels, `12px/400` captions.

## Elevation & Depth
Dark mode uses card background (`0.16 L`) slightly raised from background (`0.12 L`), subtle `border-primary/40` on hover. Light mode uses white cards on near-white background with `border-border` for definition. No gratuitous shadows; borders define surfaces.

## Structural Zones
| Zone | Treatment | Purpose |
|------|-----------|---------|
| Header | Dark card border-bottom, sticky, logo + auth button | Primary navigation |
| Hero/Landing | Gradient from `primary/20` with rounded corners, centered text | Attention, value prop |
| Content cards | Card backgrounds with borders, rounded-lg radius | Educational steps, form containers |
| Footer | Muted background, border-top, legal links | Secondary information |
| Modals | Popover background (raised), centered, shadow | Login, step confirmations |

## Spacing & Rhythm
Mobile-first: 8px baseline grid, 4px/8px/16px/24px/32px tokens. Condensed on auth cards (6 x padding), generous on hero section (8-12 x padding on mobile, 12 x on desktop). Consistent 4px border radius for smaller elements, 12px for hero sections.

## Component Patterns
**Step Indicator** (onboarding): circular badges with number, border-primary, hover highlights. **Auth Card**: elevated surface with border, hover states add primary color tint. **CTA Buttons**: full-width or inline, primary color, high contrast text. **Input Fields**: border-input, focus:ring-primary, label above or floating.

## Motion & Animation
Subtle transitions (0.2s ease-out) on hover states, card elevation changes, focus rings. Step transitions fade in with 0.3s stagger. No bouncing or playful animations—refined, professional motion only.

## Constraints & Antipatterns
- ✅ Always use OKLCH color tokens, never raw hex
- ✅ Typography hierarchy through Fraunces (display) + General Sans (body)
- ✅ Card elevation via background contrast + subtle borders, not blur or glow
- ✅ Mobile-first responsive design
- ✅ No generic Bootstrap or Tailwind defaults—every color and spacing intentional
- ❌ No full-page gradients
- ❌ No scattered animations without choreography
- ❌ No default shadows (use borders + background contrast)

## Signature Detail
Educational step indicators with smooth state transitions. Onboarding hero blends primary color gradient into background, creating a visual anchor for the "create account" CTA. Account recovery page uses clear iconography (lock, device, key symbols) paired with step cards to demystify passwordless login.
