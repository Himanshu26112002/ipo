# Quick Start Guide - Live IPO Integration

## ✨ Your Real-Time IPO System is Ready!

### What's New?
- ✅ Real-time IPO data fetching
- ✅ Auto-refresh every 30 seconds
- ✅ Live GMP (Grey Market Premium) updates
- ✅ Loading states & error handling
- ✅ API key securely configured

---

## 🚀 Getting Started (5 Minutes)

### Step 1: Verify Setup
```bash
# Your files are ready:
✓ src/config/api.ts           # API configuration
✓ src/services/ipoService.ts  # API functions  
✓ src/hooks/useIPOData.ts     # React hook
✓ .env.local                  # API key (already added)
✓ src/App.tsx                 # Updated with hook
✓ src/components/Dashboard.tsx # Enhanced UI
```

### Step 2: Start Development Server
```bash
npm run dev
# or
yarn dev
```

### Step 3: Test Live Data
1. Open browser to `http://localhost:5173` (or your port)
2. Login to your app
3. Go to Dashboard
4. See live IPO data loading
5. Watch it auto-refresh every 30 seconds ✨

---

## 🎯 What's Happening Behind the Scenes

### When App Loads:
```
✓ App.tsx uses useIPOData() hook
✓ Hook fetches all IPOs from API
✓ For each IPO, fetches GMP value
✓ Displays in Dashboard with loading state
✓ Sets up 30-second auto-refresh
```

### Every 30 Seconds:
```
✓ Hook automatically fetches new data
✓ Updates IPO list in real-time
✓ Refetches GMP for each IPO
✓ Shows "Updating..." indicator
✓ Dashboard re-renders with new data
```

---

## 📊 API Data You're Getting

Each IPO now includes:
```json
{
  "id": "ipo_123",
  "name": "Company XYZ Limited",
  "symbol": "XYZL",
  "price": 1500,
  "gmp": 250,
  "status": "Open",
  "openDate": "2025-12-01",
  "closeDate": "2025-12-05",
  "listingDate": "2025-12-12",
  "sector": "Technology",
  "sme": false
}
```

---

## 🔧 How to Use in Components

### Basic Usage (Recommended):
```tsx
import { useIPOData } from './hooks/useIPOData';

function MyComponent() {
  const { ipos, loading, error, refreshIPOs } = useIPOData();

  if (loading) return <div>Loading IPO data...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div>
      {ipos.map(ipo => (
        <div key={ipo.id}>
          {ipo.name} - ₹{ipo.price}
          {ipo.gmp && <span> GMP: ₹{ipo.gmp}</span>}
        </div>
      ))}
      <button onClick={refreshIPOs}>Refresh Now</button>
    </div>
  );
}
```

### Direct Service Usage:
```tsx
import { fetchLiveIPOData, fetchIPOGMP } from './services/ipoService';

// Get all IPOs
const ipos = await fetchLiveIPOData();

// Get GMP for specific IPO
const gmp = await fetchIPOGMP('SYMBOL');

// Get specific IPO by symbol
const ipo = await fetchIPOBySymbol('SYMBOL');
```

---

## 🎨 UI Updates in Dashboard

### What Changed:
```
Before:                          After:
─────────────────────────────────────────
Manual refresh only      →    Auto-refresh every 30s
No loading state         →    "Loading..." indicator
No error display         →    Error messages shown
Static GMP               →    Real-time GMP updates
No update indicator      →    Shows "Updating..." status
```

### Loading State Display:
```
Available IPOs (Updating...)    ← Shows during refresh
  [Refresh Button - Disabled]    ← Disabled while loading
  
  IPO 1 - ₹1500
  IPO 2 - ₹2000
  
  ⚠️ Any errors shown here
```

---

## ⚙️ Configuration

### Change Refresh Interval (Default: 30 seconds):
Edit `src/hooks/useIPOData.ts`:
```typescript
// Line 51 - Change interval (milliseconds)
const interval = setInterval(loadIPOData, 30000); 

// Examples:
// 15 seconds: 15000
// 60 seconds: 60000
// 120 seconds: 120000
```

### Change API Endpoint:
Edit `src/config/api.ts`:
```typescript
VITE_IPO_API_BASE_URL: 'https://your-api-endpoint.com'
```

### Change Endpoints:
```typescript
ENDPOINTS: {
  GET_IPO_LIST: '/your-endpoint',
  GET_GMP: '/your-gmp-endpoint',
  // etc
}
```

---

## 🐛 Common Issues & Fixes

### Issue: "Loading..." Forever
**Solution:**
- Check browser console (F12) for errors
- Verify API endpoint in `src/config/api.ts`
- Check if API key is valid
- Try manual refresh button

### Issue: No GMP Showing
**Solution:**
- GMP might not be available from API
- App shows "Loading..." if GMP is fetching
- Shows "—" if GMP is null

### Issue: App Not Updating
**Solution:**
- Restart dev server after env changes
- Clear browser cache (Ctrl+Shift+Delete)
- Check Network tab for API calls

### Issue: API Key Error
**Solution:**
- Verify `.env.local` exists
- Check `VITE_IPO_API_KEY` is set
- Don't add spaces around `=`
- Restart dev server

---

## 📱 What Users See

### On Dashboard Load:
```
Available IPOs (Updating...)
[Refresh IPO Data - Enabled]

Loading live IPO data...
```

### After Data Loads:
```
Available IPOs
[Refresh IPO Data]

✓ Company A | GMP: ₹250
✓ Company B | GMP: ₹500  
✓ Company C | GMP: ₹150
```

### While Auto-Refreshing:
```
Available IPOs (Updating...)
[Refresh IPO Data - Disabled]

✓ Company A | GMP: ₹250
✓ Company B | GMP: ₹500
```

### On Error:
```
Available IPOs
[Refresh IPO Data]

⚠️ Failed to fetch IPO data

✓ Company A | GMP: ₹250  (previous data)
```

---

## 🔐 Security Checklist

- ✅ API key in `.env.local` (not in code)
- ✅ `.env.local` in `.gitignore` (not in Git)
- ✅ API key never logged or exposed
- ✅ HTTPS for all API calls
- ✅ Secure headers included
- ✅ Error messages don't expose sensitive data

---

## 🚀 Production Deployment

### Before Deploying:

1. **Set Environment Variables**
   ```
   Production Platform → Environment Variables
   VITE_IPO_API_KEY=your_api_key
   VITE_IPO_API_BASE_URL=https://api.ipoindia.com
   ```

2. **Verify .gitignore**
   ```
   .env.local     ← Should be here
   .env.*.local   ← Should be here
   ```

3. **Test API Calls**
   - Network tab should show API requests
   - Check response data structure
   - Verify GMP fetching works

4. **Monitor in Production**
   - Check error logs
   - Monitor API response times
   - Watch for rate limit errors

---

## 📊 Monitoring

### Check What's Working:
1. Open Browser DevTools (F12)
2. Go to Network tab
3. Filter for API calls
4. Verify responses contain IPO data
5. Check refresh requests every 30s

### Console Logs (Normal):
```
"IPO data loaded successfully"
"Error: Failed to fetch IPO data" (and retries)
"GMP updated for SYMBOL"
```

---

## 🎯 Next Steps

1. **✅ Test locally** - Run dev server and verify
2. **🎨 Customize UI** - Adjust colors/layout as needed
3. **📊 Add analytics** - Track which IPOs users view
4. **🔔 Add notifications** - Alert on price changes
5. **📱 Mobile optimize** - Test on mobile devices
6. **🚀 Deploy** - Push to production

---

## 📞 Need Help?

### Check These Files:
- `IPO_API_SETUP.md` - Detailed setup guide
- `ARCHITECTURE_DIAGRAM.md` - System architecture
- `FRONTEND_INTEGRATION_GUIDE.md` - Complete integration docs

### Common Questions:

**Q: How often does data refresh?**
A: Every 30 seconds automatically. Manual refresh also available.

**Q: What if API fails?**
A: Shows error message, keeps previous data visible, allows manual retry.

**Q: Can I use this for other data?**
A: Yes! Use the same pattern for any API endpoint.

**Q: How do I customize GMP display?**
A: Edit `Dashboard.tsx` where it shows `{ipo.gmp}`.

---

## ✨ You're All Set!

Your app now has:
- ✅ Live real-time IPO data
- ✅ Auto-refresh every 30 seconds
- ✅ GMP fetching
- ✅ Error handling
- ✅ Loading states
- ✅ Production-ready code

**Start the dev server and watch your IPO data live-update! 🚀**

```bash
npm run dev
```

Enjoy your real-time IPO Application! 🎉
