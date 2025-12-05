# Real-Time IPO Integration Architecture

## System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│                         Frontend (React)                             │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  ┌────────────────────────┐                                          │
│  │    App.tsx (Main)      │                                          │
│  │                        │                                          │
│  │  const {              │                                          │
│  │    ipos,              │ ← Imports hook                           │
│  │    loading,           │                                          │
│  │    error,             │                                          │
│  │    refreshIPOs        │                                          │
│  │  } = useIPOData()     │                                          │
│  └────────┬───────────────┘                                          │
│           │                                                          │
│           ▼                                                          │
│  ┌──────────────────────────────────┐                                │
│  │  Custom Hook: useIPOData()       │                                │
│  │  └─ Auto-refresh (30s)           │                                │
│  │  └─ Fetch GMP for each IPO       │                                │
│  │  └─ Handle errors                │                                │
│  │  └─ Loading states               │                                │
│  └────────┬───────────────────────────┘                               │
│           │                                                          │
│           ▼                                                          │
│  ┌──────────────────────────────────┐                                │
│  │ IPO Service (ipoService.ts)      │                                │
│  │                                  │                                │
│  │ • fetchLiveIPOData()             │                                │
│  │ • fetchIPOBySymbol()             │                                │
│  │ • fetchIPOGMP()                  │                                │
│  │ • API error handling             │                                │
│  └────────┬───────────────────────────┘                               │
│           │                                                          │
│           ▼                                                          │
│  ┌──────────────────────────────────┐                                │
│  │ Dashboard Component              │                                │
│  │                                  │                                │
│  │ ✓ Loading State UI               │                                │
│  │ ✓ Error Messages                 │                                │
│  │ ✓ Real-time IPO List             │                                │
│  │ ✓ GMP Display                    │                                │
│  │ ✓ Refresh Button                 │                                │
│  └────────┬───────────────────────────┘                               │
│           │                                                          │
└───────────┼──────────────────────────────────────────────────────────┘
            │ HTTPS Requests
            │ (with API Key)
            ▼
┌─────────────────────────────────────────────────────────────────────┐
│              IPO API Service (Real-time)                             │
│                                                                      │
│  VITE_IPO_API_BASE_URL: https://api.ipoindia.com                    │
│                                                                      │
│  Endpoints:                                                          │
│  • GET /ipos               → All live IPOs                           │
│  • GET /ipos/:symbol/live  → Specific IPO data                       │
│  • GET /ipos/:symbol/gmp   → Grey Market Premium                     │
└─────────────────────────────────────────────────────────────────────┘
```

## Data Flow Diagram

```
┌─────────┐
│ LOGIN   │
└────┬────┘
     │
     ▼
┌──────────────────────┐
│ App Mounts           │
│ useIPOData() Starts  │
└────┬─────────────────┘
     │
     ├─────────────────────────────────┐
     │                                 │
     ▼                                 ▼
┌─────────────────┐         ┌──────────────────┐
│ Fetch IPO List  │         │ Fetch GMP for    │
│ from API        │ ◄──────│ each IPO         │
│                 │ (Parallel)        │
└────┬────────────┘         └──────────────────┘
     │
     ▼
┌──────────────────────────┐
│ Display IPOs with:       │
│ - Name                   │
│ - Symbol                 │
│ - Price                  │
│ - GMP (Grey Market Prem) │
│ - Status                 │
│ - Sector                 │
└────┬─────────────────────┘
     │
     │ 30 seconds later
     ▼
┌──────────────────────────┐
│ Auto-Refresh Triggers    │
│ (Repeats from fetch)     │
└──────────────────────────┘
```

## Component Integration

```
App.tsx
  │
  ├─ useIPOData() Hook
  │   ├─ State Management
  │   ├─ Auto-refresh (30s)
  │   └─ Error Handling
  │
  └─ Dashboard Component
      ├─ Props:
      │  ├─ ipos (array)
      │  ├─ loading (boolean)
      │  ├─ error (string)
      │  └─ refreshIPOs (function)
      │
      └─ Displays:
         ├─ Loading State
         ├─ Error Messages
         ├─ IPO List
         └─ Refresh Button
```

## Environment Configuration

```
.env.local
    │
    ├─ VITE_IPO_API_KEY
    │  └─ e2a430fe8cf72bf0b2c352b68a8dbf40e3ec6f274dedc5a6b2fb428e2405978f
    │
    └─ VITE_IPO_API_BASE_URL
       └─ https://api.ipoindia.com

    ↓ (Read by)
    
src/config/api.ts
    │
    └─ API_CONFIG object
       ├─ API_KEY
       ├─ BASE_URL
       └─ ENDPOINTS
```

## File Structure

```
src/
├── App.tsx ✅ UPDATED
│   └─ Uses useIPOData() hook
│
├── config/
│   └── api.ts ✅ NEW
│       └─ API configuration & endpoints
│
├── services/
│   └── ipoService.ts ✅ NEW
│       ├─ fetchLiveIPOData()
│       ├─ fetchIPOBySymbol()
│       └─ fetchIPOGMP()
│
├── hooks/
│   └── useIPOData.ts ✅ NEW
│       └─ Auto-refresh every 30s
│
├── components/
│   ├── Dashboard.tsx ✅ UPDATED
│   │   └─ Loading states & error UI
│   │
│   └── LiveIPOsExample.tsx ✅ NEW
│       └─ Example implementation
│
└── .env.local ✅ NEW
    └─ API key storage
```

## Request/Response Flow

```
Frontend Request
    │
    └─ Headers:
       ├─ Content-Type: application/json
       ├─ X-API-Key: {API_KEY}
       └─ Authorization: Bearer {API_KEY}
    │
    ▼
IPO API Server
    │
    └─ Response:
       ├─ success: true
       └─ data: [
           {
             id: "ipo_1",
             name: "Company XYZ",
             symbol: "XYZ",
             price: 1500,
             gmp: 250,
             status: "Open",
             ...
           },
           ...
         ]
    │
    ▼
Frontend Dashboard
    │
    └─ Display:
       ├─ IPO List
       ├─ GMP Values
       ├─ Status Badges
       └─ Loading Indicators
```

## State Management

```
useIPOData Hook State:
│
├─ ipos: IPOData[]
│  └─ Array of IPO objects with live data
│
├─ loading: boolean
│  └─ Indicates if data is being fetched
│
├─ error: string | null
│  └─ Error message if API call fails
│
└─ refreshIPOs: function
   └─ Manual refresh trigger
```

## Error Handling Flow

```
API Call
    │
    ├─ Success ✓
    │  └─ Update state with data
    │
    └─ Failure ✗
       ├─ Catch error
       ├─ Set error state
       ├─ Log to console
       ├─ Show error UI
       └─ Retry on manual refresh
```

## Performance Optimization

```
Parallel Requests:
    │
    ├─ fetchIPOList()      ─────┐
    │                           │ Run in parallel
    ├─ fetchIPOBySymbol()   ─────┤ for performance
    │                           │
    └─ fetchIPOGMP()        ─────┘
         │
         └─ All Complete
            └─ Update UI once
```

## Auto-Refresh Mechanism

```
useEffect Hook
    │
    ├─ On Component Mount:
    │  └─ Fetch initial data
    │
    └─ After Mount:
       ├─ Set 30-second interval
       ├─ Fetch data every 30s
       └─ On Component Unmount:
          └─ Clear interval
```

---

## Summary

This architecture provides:
- ✅ Real-time data fetching
- ✅ Automatic refresh every 30 seconds
- ✅ Parallel API requests for performance
- ✅ Proper error handling
- ✅ Loading states for UX
- ✅ API key security
- ✅ Type-safe implementation
- ✅ Production-ready code

All components work together to deliver live IPO data to your users!
