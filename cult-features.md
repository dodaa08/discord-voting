# CULT Platform - Comprehensive Feature Guide

## 🏛️ Platform Overview

**CULT** is a sophisticated reputation-based cryptocurrency trading platform that rewards strategic long-term holders (diamond hands) with exclusive early access to new token launches. The platform operates on a two-phase token system and uses advanced behavioral analysis to identify and reward committed traders.

### Core Philosophy
- **Diamond Hands Rewards**: Strategic long-term holders receive exclusive benefits
- **Reputation-Based Access**: Trading behavior determines platform privileges
- **Two-Phase Token System**: Exclusive pre-buy → Public live trading
- **Behavioral Analysis**: Sophisticated algorithms analyze trading patterns

---

## 🎯 Key Platform Features

### 1. **Reputation System**
The heart of CULT's value proposition - a sophisticated scoring system that analyzes user trading behavior.

#### Reputation Factors (Weighted Analysis):
1. **Early Entry** (High Impact)
   - Entry timing relative to token launch
   - Holder count at time of entry
   - First 100 holders receive maximum scoring weight

2. **Hold Duration** (Critical Impact)
   - Length of time maintaining positions
   - Extended holding periods compound scores
   - Diamond hands behavior identification

3. **Trading Behavior** (Medium Impact)
   - Transaction pattern analysis
   - Frequency and timing of trades
   - Organic vs automated pattern detection

4. **Volume Commitment** (High Impact)
   - Total trading volume analysis
   - Position sizing relative to portfolio
   - Demonstrates ecosystem commitment

5. **Exit Strategy** (Medium Impact)
   - Sell timing analysis
   - Percentage of holdings liquidated
   - Gradual vs complete exit patterns

6. **Portfolio Composition** (High Impact)
   - Diversification strategy analysis
   - Allocation patterns
   - Concentrated conviction positions

### 2. **Two-Phase Token System**

#### Phase 1: Pre-buy (Exclusive Access)
- **Eligibility**: Top 5000 reputation holders only
- **Duration**: Limited time window
- **Benefits**: Early access pricing, guaranteed allocation
- **Identification**: Yellow badge with "Pre-buy" label
- **Visual Indicator**: Static yellow dot

#### Phase 2: Live Trading (Public Access)
- **Eligibility**: Open to all users
- **Features**: Full trading functionality, chart access
- **Benefits**: Reputation building opportunity
- **Identification**: Green badge with "Live" label
- **Visual Indicator**: Animated green dot (pulsing)

### 3. **Diamond Hands List (Top 5000)**
Exclusive benefits for users ranked in top 5000 by reputation:

- **Airdrop Eligibility**: Automatic qualification for new token airdrops
- **Higher Reputation Multipliers**: Enhanced scoring for future trades
- **Hall of Fame Recognition**: Public acknowledgment of status
- **Community Privileges**: Special access and rewards
- **Enhanced Analytics**: Advanced portfolio tracking (upon full platform launch)

---

## 🎮 User Interface Components

### Token Cards
Each token is displayed in a comprehensive card format:

#### Visual Elements:
- **Token Image**: High-quality token artwork (280x280px)
- **Phase Badge**: Top-right corner indicator
  - Yellow "Pre-buy" for exclusive phase
  - Green "Live" with pulsing dot for public phase
- **Token Header**: Name, symbol, creator info, age
- **Market Cap/Status**: 
  - Pre-buy phase: Shows "Pre-buy Active" status and access information
  - Live phase: Real-time market cap valuation and holder count display
- **Phase Progress Indicator**: Visual timeline showing current phase

#### Interactive Elements:
- **Chart Button**: 
  - Enabled: Live phase (yellow accent)
  - Disabled: Pre-buy phase (grayed out with tooltip)
  - Opens embedded GeckoTerminal chart in modal
- **Trade Button**:
  - Enabled: Live phase (yellow accent)
  - Disabled: Pre-buy phase (grayed out with tooltip)
  - Opens buy/sell trading interface
- **Prebuy Button**:
  - Enabled: Pre-buy phase (primary styling)
  - Disabled: Live phase (grayed out with tooltip)
  - Triggers eligibility check dialog

#### Tooltips & Help:
- Hover tooltips explain why buttons are disabled
- Phase indicators include educational content
- Interactive help for understanding token lifecycle

### Navigation & Layout

#### Main Sections:
1. **Featured Tokens**: Curated token selection
2. **Upcoming Tokens**: Animated marquee of future launches
3. **Leaderboards**: Top reputation holders display
4. **Guide**: Comprehensive platform documentation

#### Responsive Design:
- Mobile-first approach
- Grid layouts adapt to screen size
- Touch-friendly interactions
- Optimized for both desktop and mobile

---

## 🎪 React Joyride Tour Implementation

### Overview
A comprehensive 8-step interactive tour system built with React Joyride to onboard new users and explain platform features.

### Technical Architecture

#### Core Components:

1. **TourProvider** (`TourContext.tsx`)
   - React Context for global tour state management
   - Handles localStorage persistence
   - Auto-start logic for first-time visitors
   - Tour completion tracking

2. **TourComponent** (`TourComponent.tsx`)
   - Main Joyride wrapper component
   - Dynamic DOM element targeting
   - CSS class injection for tour steps
   - Callback handling and navigation

3. **TourSteps** (`TourSteps.tsx`)
   - Step definitions and content
   - Custom styling configuration
   - Placement and targeting rules

4. **TourTrigger** (`TourTrigger.tsx`)
   - Floating help button (bottom-right)
   - Manual tour restart capability
   - Accessible design with ARIA labels

### Tour Flow (8 Steps)

#### Step 1: Welcome Introduction
- **Target**: `body` (center placement)
- **Content**: Platform introduction and tour duration
- **Purpose**: Set expectations and welcome users

#### Step 2: Check Eligibility
- **Target**: `.check-eligibility-button` (Prebuy button)
- **Content**: Explains diamond hands status checking
- **Purpose**: Introduce reputation system concept

#### Step 3: Token Cards Overview
- **Target**: `.token-card:first-child` (first token card)
- **Content**: Explains token card structure and information
- **Purpose**: Familiarize with main interface elements

#### Step 4: Token Phases
- **Target**: `.token-phase-indicator` (phase progress bar)
- **Content**: Detailed explanation of pre-buy vs live phases
- **Purpose**: Core concept understanding

#### Step 5: Token Actions
- **Target**: `.token-stage-buttons` (action buttons)
- **Content**: Explains available actions per phase
- **Purpose**: Interactive element education

#### Step 6: Reputation System
- **Target**: `.leaderboard-link` (leaderboard navigation)
- **Content**: Explains reputation building and rankings
- **Purpose**: Motivate engagement and explain benefits

#### Step 7: Final Summary
- **Target**: `body` (center placement)
- **Content**: Key takeaways and next steps
- **Purpose**: Reinforce learning and encourage action

### Technical Implementation Details

#### State Management:
```typescript
interface TourState {
  isActive: boolean;        // Tour currently running
  currentStep: number;      // Current step index
  hasCompletedTour: boolean; // Completion status
  isFirstVisit: boolean;    // First-time user flag
}
```

#### Auto-Start Logic:
- Detects first-time visitors via localStorage
- 2-second delay for page load completion
- Automatic tour initiation for new users
- Respects user preferences (completed tours)

#### Dynamic Element Targeting:
- Uses `data-tour` attributes for reliable targeting
- CSS class injection for Joyride selectors
- 100ms delay for DOM readiness
- Cleanup on tour completion

#### Styling System:
- Custom dark theme matching platform design
- Accent color integration (#C2FF2C)
- Responsive tooltip sizing
- Consistent button styling

### Data Attributes System

#### Tour Targeting Attributes:
- `data-tour="token-card"` - Token card containers
- `data-tour="phase-indicator"` - Phase progress indicators
- `data-tour="card-buttons"` - Action button groups
- `data-tour="check-eligibility"` - Prebuy/eligibility buttons
- `data-tour="leaderboard-link"` - Leaderboard navigation
- `data-stage="Prebuy|Live"` - Phase identification

#### CSS Class Injection:
- `.check-eligibility-button` - Eligibility check buttons
- `.token-card` - Token card containers
- `.token-phase-indicator` - Phase indicators
- `.token-stage-buttons` - Action button groups
- `.leaderboard-link` - Leaderboard navigation

### Tour Triggers & Access Points

#### Automatic Triggers:
- First-time visitor detection
- 2-second delay after page load
- localStorage-based state management

#### Manual Triggers:
1. **Floating Help Button**: Bottom-right corner, always visible
2. **Guide Tab Button**: "Start Platform Tour" in guide section
3. **Homepage Button**: "Take Platform Tour" in welcome section
4. **Programmatic**: `restartTour()` function call

### Accessibility Features

#### ARIA Support:
- Proper ARIA labels on tour triggers
- Screen reader compatible content
- Keyboard navigation support
- Focus management

#### User Control:
- Skip tour option at any step
- Back/forward navigation
- Close button availability
- Progress indicator

---

## 🔧 Technical Stack

### Frontend Framework:
- **Next.js 14**: React framework with app router
- **TypeScript**: Type-safe development
- **Tailwind CSS**: Utility-first styling
- **React Joyride**: Tour implementation

### Web3 Integration:
- **Privy**: Authentication and wallet management
- **Wagmi**: Ethereum interaction hooks
- **Viem**: Low-level Ethereum utilities

### State Management:
- **React Context**: Tour state management
- **TanStack Query**: Server state management
- **Zustand**: Client state management

### UI Components:
- **Radix UI**: Accessible component primitives
- **Lucide React**: Icon library
- **React Hot Toast**: Notification system

---

## 🎨 Design System

### Color Palette:
- **Primary**: Dark theme (#1a1a1a backgrounds)
- **Accent**: Bright green (#C2FF2C)
- **Text**: White with opacity variations
- **Borders**: White with low opacity
- **Status Colors**: 
  - Yellow (#FCD34D) for pre-buy phase
  - Green (#10B981) for live phase
  - Red (#EF4444) for errors/warnings

### Typography:
- **Primary Font**: Manrope (sans-serif)
- **Mono Font**: IBM Plex Mono
- **Weights**: 400, 500, 600, 700, 800
- **Responsive Scaling**: Mobile-first approach

### Spacing System:
- **Base Unit**: 0.4rem (6.4px)
- **Scale**: 0.4, 0.8, 1.2, 1.6, 2.0, 2.4, 3.2, 4.0, 4.8, 5.6rem
- **Container Padding**: CSS custom property `--container-px`

---

## 🚀 User Journey & Experience

### New User Flow:
1. **Landing**: Welcome message and tour invitation
2. **Auto-Tour**: Automatic tour start (first visit)
3. **Feature Discovery**: 8-step guided walkthrough
4. **Wallet Connection**: Authentication setup
5. **Reputation Check**: Initial status assessment
6. **Token Exploration**: Browse available tokens
7. **Trading Activity**: Begin reputation building

### Returning User Flow:
1. **Dashboard Access**: Direct platform access
2. **Status Update**: Current reputation display
3. **New Opportunities**: Latest token launches
4. **Portfolio Management**: Track positions and performance
5. **Leaderboard Monitoring**: Rank progression tracking

### Expert User Flow:
1. **Quick Access**: Bypass introductory elements
2. **Advanced Features**: Full platform functionality
3. **Priority Access**: Pre-buy opportunities
4. **Community Status**: Diamond hands recognition

---

## 📊 Analytics & Tracking

### Tour Analytics:
- Tour completion rates
- Step abandonment points
- User engagement metrics
- Feature discovery tracking

### User Behavior:
- Reputation progression tracking
- Trading pattern analysis
- Feature usage statistics
- Conversion funnel metrics

### Platform Metrics:
- Token launch success rates
- User retention analysis
- Diamond hands identification accuracy
- Community growth tracking

---

## 🔮 Future Enhancements

### Planned Features:
1. **Advanced Analytics Dashboard**: Detailed reputation insights
2. **Social Features**: Community interaction and sharing
3. **Mobile App**: Native iOS/Android applications
4. **API Access**: Developer integration capabilities
5. **Governance System**: Community-driven decision making

### Tour System Improvements:
1. **Contextual Tours**: Feature-specific guided tours
2. **Interactive Demos**: Sandbox mode for safe exploration
3. **Video Integration**: Embedded tutorial videos
4. **Personalization**: Customized tour paths based on user type
5. **Multi-language Support**: Internationalization

---

## 🛠️ Development Guidelines

### Code Organization:
- **Component Structure**: Atomic design principles
- **Type Safety**: Comprehensive TypeScript coverage
- **Testing Strategy**: Unit and integration tests
- **Performance**: Optimized bundle sizes and loading

### Maintenance:
- **Documentation**: Comprehensive inline comments
- **Version Control**: Semantic versioning
- **Deployment**: Automated CI/CD pipeline
- **Monitoring**: Error tracking and performance monitoring

### Contributing:
- **Code Standards**: ESLint and Prettier configuration
- **Review Process**: Pull request requirements
- **Testing Requirements**: Coverage thresholds
- **Documentation Updates**: Synchronized with code changes

---

## 📝 Conclusion

The CULT platform represents a sophisticated approach to cryptocurrency trading that prioritizes long-term strategic behavior over short-term speculation. Through its comprehensive reputation system, two-phase token launches, and diamond hands rewards program, CULT creates a unique ecosystem that benefits committed traders while providing exclusive access to promising new projects.

The React Joyride tour implementation ensures that new users can quickly understand and navigate this complex system, reducing onboarding friction and improving user engagement. The combination of automatic tour initiation, comprehensive step coverage, and multiple access points creates a robust educational experience that scales with user needs.

This documentation serves as a complete reference for understanding both the platform's business logic and technical implementation, enabling continued development and enhancement of the CULT ecosystem.

---

## 📊 **Token Information Display Updates**

### **Holders Count Feature**

#### **Implementation:**
- **Live Phase Only**: Holders count is displayed only for tokens in live trading phase
- **Location**: Below market cap in token cards
- **Format**: Comma-separated numbers (e.g., "1,234")
- **Tooltip**: Explains what holder count represents

#### **Visual Layout:**
```
Live Phase Token Card:
┌─────────────────────────┐
│ Market Cap: $1,234,567  │
│ Holders: 1,234          │
└─────────────────────────┘

Pre-buy Phase Token Card:
┌─────────────────────────┐
│ Phase: Pre-buy Active   │
│ Access: Diamond Hands   │
│ Market Cap: TBA Launch  │
└─────────────────────────┘
```

#### **Technical Details:**
- **Data Source**: `token.holderCount` from CultToken type
- **Fallback**: Shows "0" if holderCount is undefined
- **Formatting**: Uses `toLocaleString()` for number formatting
- **Accessibility**: Includes tooltip with explanation

#### **User Benefits:**
- **Community Size**: Users can gauge token adoption
- **Trading Activity**: Higher holder count indicates broader interest
- **Investment Insight**: Helps assess token distribution and popularity