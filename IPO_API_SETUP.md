# IPO API Integration Guide

## ✅ Setup Complete!

Your project has been configured with the IPO API integration. Here's what was set up:

### Files Created:

1. **`src/config/api.ts`** - API configuration and endpoints
2. **`src/services/ipoService.ts`** - Service functions to fetch IPO data
3. **`src/hooks/useIPOData.ts`** - React hook for managing IPO data
4. **`.env.local`** - Environment variables with your API key

### Updated Files:

- **`src/components/Dashboard.tsx`** - Updated to use the new IPO service

---

## 🔐 API Key Configuration

Your API key has been stored in `.env.local`:
```
VITE_IPO_API_KEY=e2a430fe8cf72bf0b2c352b68a8dbf40e3ec6f274dedc5a6b2fb428e2405978f
VITE_IPO_API_BASE_URL=https://api.ipoindia.com
```

**⚠️ Important:** Never commit `.env.local` to Git. Add it to `.gitignore`.

---

## 📚 Available Functions

### 1. **Fetch All Live IPO Data**
```typescript
import { fetchLiveIPOData } from '../services/ipoService';

const ipos = await fetchLiveIPOData();
// Returns: IPOData[] with all live IPOs
```

### 2. **Fetch Specific IPO by Symbol**
```typescript
import { fetchIPOBySymbol } from '../services/ipoService';

const ipo = await fetchIPOBySymbol('SYMBOL');
// Returns: Single IPO data
```

### 3. **Fetch GMP (Grey Market Premium)**
```typescript
import { fetchIPOGMP } from '../services/ipoService';

const gmp = await fetchIPOGMP('SYMBOL');
// Returns: GMP value or null
```

### 4. **Use React Hook for Auto-Updates**
```typescript
import { useIPOData } from '../hooks/useIPOData';

function MyComponent() {
  const { ipos, loading, error, refreshIPOs } = useIPOData();
  
  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;
  
  return (
    <div>
      {ipos.map(ipo => (
        <div key={ipo.id}>{ipo.name}</div>
      ))}
      <button onClick={refreshIPOs}>Refresh</button>
    </div>
  );
}
```

---

## 🔄 Real-Time Updates

The hook `useIPOData()` automatically:
- ✅ Fetches IPO data on component mount
- ✅ Refreshes every 30 seconds for live updates
- ✅ Fetches GMP for each IPO in parallel
- ✅ Handles errors gracefully

To customize the refresh interval, modify the interval in `src/hooks/useIPOData.ts`:
```typescript
// Change from 30 seconds to your desired interval
const interval = setInterval(loadIPOData, 30000); // 30000ms = 30 seconds
```

---

## 📡 API Response Format

```typescript
interface IPOData {
  id: string;
  name: string;
  symbol: string;
  price: number;
  gmp?: number;           // Grey Market Premium
  status: 'Open' | 'Closed' | 'Upcoming';
  openDate?: string;
  closeDate?: string;
  listingDate?: string;
  sector?: string;
  sme?: boolean;          // Is it an SME IPO?
}
```

---

## 🚀 Next Steps

### Option 1: Use the Hook (Recommended)
Replace your parent component with the hook for automatic real-time updates:
```typescript
import { useIPOData } from './hooks/useIPOData';

export function App() {
  const { ipos, loading, error, refreshIPOs } = useIPOData();
  
  return <Dashboard ipos={ipos} refreshIPOs={refreshIPOs} {...otherProps} />;
}
```

### Option 2: Manual Integration
If you want more control, call the service functions directly:
```typescript
import { fetchLiveIPOData } from './services/ipoService';

useEffect(() => {
  const loadData = async () => {
    const data = await fetchLiveIPOData();
    setIpos(data);
  };
  
  loadData();
  
  // Poll every 30 seconds
  const interval = setInterval(loadData, 30000);
  return () => clearInterval(interval);
}, []);
```

---

## ⚙️ Environment Variables

Make sure to add these to your `.env.local`:
```
VITE_IPO_API_KEY=your_api_key_here
VITE_IPO_API_BASE_URL=https://api.ipoindia.com
```

For production, configure these in your deployment environment or use environment-specific `.env` files.

---

## 🔧 Troubleshooting

### Issue: "API Key not found"
- Verify `.env.local` exists in your project root
- Check `VITE_IPO_API_KEY` is set correctly
- Restart your dev server after adding/modifying `.env.local`

### Issue: "CORS Error"
- This is expected if calling from browser without proxy
- Configure backend proxy in your Vite config:
```typescript
// vite.config.ts
export default {
  server: {
    proxy: {
      '/api': {
        target: 'https://api.ipoindia.com',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, '')
      }
    }
  }
}
```

### Issue: "Module not found" for React types
- Run: `npm install --save-dev @types/react @types/react-dom`

---

## 📝 Example Implementation

See `src/components/Dashboard.tsx` for a complete working example using the IPO service.

---

## 🎯 Summary

You now have:
- ✅ **Secure API Key Storage** in `.env.local`
- ✅ **Service Layer** for API calls with error handling
- ✅ **React Hook** for real-time auto-updating
- ✅ **Type Safety** with TypeScript interfaces
- ✅ **Real-Time Data** refreshing every 30 seconds
- ✅ **GMP Fetching** for each IPO automatically

Start using `useIPOData()` in your components to display live IPO data!
