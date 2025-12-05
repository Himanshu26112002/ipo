# 🚀 HOW TO RUN YOUR PROJECT

**Project**: Unified IPO Application
**Method**: `npm run dev` (same as before)

---

## 📋 QUICK START GUIDE

### Step 1: Open Terminal
Press `Ctrl + Shift + ` (backtick) in VS Code to open terminal at project root

### Step 2: Install Dependencies (First Time Only)
```bash
npm install
```

### Step 3: Set Up Environment Variables
Create `.env.local` file in project root with:
```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key
VITE_IPO_API_KEY=e2a430fe8cf72bf0b2c352b68a8dbf40e3ec6f274dedc5a6b2fb428e2405978f
VITE_IPO_API_BASE_URL=https://api.ipoindia.com
VITE_ANGEL_ONE_ENABLED=true
```

### Step 4: Start Development Server
```bash
npm run dev
```

### Step 5: Open in Browser
Visit: **http://localhost:5173**

---

## 🎯 WHAT YOU'LL SEE

### Screen 1: Login/Signup
```
Unified IPO Application
├─ Email input
├─ Password input
├─ Login button
├─ Signup link
└─ (or vice versa)
```

### Screen 2: Dashboard (After Login)
```
Top Navigation
├─ Logo
├─ Username
├─ "Dashboard" tab (selected)
├─ "My IPOs" tab
└─ Logout button

Main Dashboard
├─ Navbar
├─ Left Sidebar: PAN & DMAT section
│   ├─ Add PAN & DMAT button
│   └─ List of linked accounts
├─ Center: Available IPOs
│   ├─ IPO Card 1
│   ├─ IPO Card 2
│   ├─ IPO Card 3
│   └─ ... (loading real-time data)
└─ Refresh button (updates every 30s auto)
```

### Screen 3: Add PAN Card
1. Click "Add PAN & DMAT"
2. Enter:
   - PAN Number: `AAAPK1234K`
   - DMAT: `12081600123456` (for Angel One detection)
   - Phone: `9876543210`
3. Click "Next"
4. Get OTP on phone
5. Enter OTP
6. Done! PAN added

### Screen 4: Apply for IPO
1. Click on any IPO card
2. "Apply for IPO" modal opens
3. Select your PAN card
4. Enter lot size
5. See "Angel One Account Detected" (green badge)
6. Check "Apply through Angel One"
7. Click "Go to Angel One"
8. Redirected to Angel One platform

### Screen 5: My IPOs
1. Click "My IPOs" tab
2. See all your applications
3. See status: Pending/Allotted/Not Allotted
4. Click "Check Allotment Status" to refresh

---

## 🛠️ COMPLETE SETUP INSTRUCTIONS

### Prerequisites
- Node.js 18+ installed
- npm installed
- VS Code (or any code editor)
- Git (for version control)

### Full Setup Process

#### 1. Navigate to Project
```bash
cd "c:\Users\Himanshu Bansal\Desktop\Major Project\Unified IPO Application Design"
```

#### 2. Install Dependencies
```bash
npm install
```
This installs:
- React 18.3.1
- TypeScript
- Supabase
- Tailwind CSS
- Radix UI
- And all other dependencies

#### 3. Create `.env.local` File
In project root, create file with:
```env
# Supabase Configuration
VITE_SUPABASE_URL=https://your-supabase-project.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key

# IPO API Configuration
VITE_IPO_API_KEY=e2a430fe8cf72bf0b2c352b68a8dbf40e3ec6f274dedc5a6b2fb428e2405978f
VITE_IPO_API_BASE_URL=https://api.ipoindia.com

# Feature Flags
VITE_ANGEL_ONE_ENABLED=true
```

#### 4. Start Development Server
```bash
npm run dev
```

#### 5. Open Browser
Navigate to: http://localhost:5173

---

## ✅ TESTING THE APPLICATION

### Test User Registration
```
Email: test@example.com
Password: Test@12345
```

### Test PAN Card Addition (Angel One)
```
PAN: AAAPK1234K
DMAT: 12081600123456  ← This triggers Angel One detection!
Phone: 9876543210
```

### Test IPO Application
1. Add valid Angel One DMAT above
2. Click on any IPO
3. Select your PAN
4. See "Angel One Account Detected"
5. Click "Apply through Angel One"
6. Get redirected to Angel One

---

## 🧪 TESTING ALL FEATURES

### Feature 1: ✅ User Authentication
- [ ] Click "Signup"
- [ ] Create account with email & password
- [ ] Login works
- [ ] Session persists on refresh
- [ ] Logout works

### Feature 2: ✅ PAN Card Management
- [ ] Click "Add PAN & DMAT"
- [ ] Enter valid PAN (AAAAA9999A format)
- [ ] Enter Angel One DMAT (12081600XXXXXX)
- [ ] Enter phone (10 digits)
- [ ] OTP modal appears
- [ ] Enter OTP (mock: any 6 digits)
- [ ] PAN card listed below
- [ ] Shows verified badge

### Feature 3: ✅ Real-time IPO Data
- [ ] Dashboard shows IPO list
- [ ] Each IPO shows: Name, GMP, Price Band
- [ ] Data updates every 30 seconds
- [ ] Manual refresh works

### Feature 4: ✅ Angel One Detection
- [ ] Add DMAT starting with 12081600
- [ ] Open IPO modal
- [ ] Green badge shows "Angel One Account Detected"
- [ ] Toggle appears to apply via Angel One

### Feature 5: ✅ IPO Application
- [ ] Select IPO
- [ ] Click "Apply"
- [ ] Modal shows your PANs
- [ ] Can change lot size
- [ ] Calculates total amount
- [ ] With Angel One: Gets redirected to Angel One
- [ ] Application saved in database

### Feature 6: ✅ Allotment Checking
- [ ] Go to "My IPOs"
- [ ] See all applications
- [ ] Click "Check Allotment Status"
- [ ] Status updates from Pending to Allotted/Not Allotted

---

## 📊 REAL-TIME IPO DATA

The app fetches live IPO data from:
```
API: https://api.ipoindia.com/ipos
Key: e2a430fe8cf72bf0b2c352b68a8dbf40e3ec6f274dedc5a6b2fb428e2405978f
Updates: Every 30 seconds
```

**Data includes**:
- Company name
- Symbol
- Price band (lower-upper)
- Lot size
- Open/Close dates
- GMP (Grey Market Premium)
- Status (Open/Closed/Upcoming)

---

## 🔧 DEVELOPMENT COMMANDS

### Start Dev Server
```bash
npm run dev
```

### Build for Production
```bash
npm run build
```

### Vite Config
File: `vite.config.ts`
```typescript
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173
  }
})
```

---

## 📁 PROJECT STRUCTURE

```
src/
├── App.tsx (Main app component)
├── components/
│   ├── Login.tsx
│   ├── Signup.tsx
│   ├── Dashboard.tsx
│   ├── PANPanel.tsx
│   ├── AddPANModal.tsx
│   ├── OTPModal.tsx
│   ├── IPOApplicationModal.tsx
│   ├── MyIPOs.tsx
│   ├── IPOCard.tsx
│   ├── IPOFeed.tsx
│   └── ui/ (30+ UI components)
├── services/
│   ├── ipoService.ts (Real-time IPO data)
│   └── angelOneService.ts (Angel One integration)
├── hooks/
│   └── useIPOData.ts (Auto-refresh hook)
├── lib/
│   ├── supabase.ts (Database connection)
│   ├── types.ts (TypeScript types)
│   └── mockData.ts (Sample data)
└── styles/
    └── globals.css (Tailwind styles)
```

---

## 🚀 TROUBLESHOOTING

### Issue: "npm: command not found"
**Solution**: Install Node.js from nodejs.org

### Issue: Port 5173 already in use
**Solution**: 
```bash
# Kill process on port 5173
# Windows:
netstat -ano | findstr :5173
taskkill /PID <PID> /F

# Then run again:
npm run dev
```

### Issue: Environment variables not loading
**Solution**: 
- Check `.env.local` exists in project root
- Make sure no spaces around `=`
- Restart dev server after creating file

### Issue: Supabase connection fails
**Solution**:
- Verify `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are correct
- Check internet connection
- Check Supabase project is active

### Issue: IPO data not loading
**Solution**:
- API key might be invalid or expired
- Check browser console (F12) for errors
- Wait 30 seconds for auto-refresh
- Click "Refresh IPO Data" button

### Issue: Angel One detection not working
**Solution**:
- DMAT must start with `12081600` (exactly)
- DMAT must be exactly 16 digits
- Try: `12081600123456`

---

## 📱 BROWSER TESTING

Recommended browsers:
- ✅ Chrome (latest)
- ✅ Firefox (latest)
- ✅ Safari (latest)
- ✅ Edge (latest)

Test on mobile:
```bash
# Get your local IP
ipconfig

# Then visit from phone:
http://<YOUR_IP>:5173
```

---

## 🎯 NEXT STEPS AFTER RUNNING

1. **Test the UI** - Verify all components work
2. **Test User Flow** - Sign up → Add PAN → Apply IPO
3. **Test Angel One** - Check DMAT detection
4. **Test Real-time Data** - Watch IPO updates
5. **Check Database** - See data in Supabase
6. **Make Changes** - File saves auto-reload dev server
7. **Recommend Changes** - Tell me what to improve

---

## 📝 COMMANDS QUICK REFERENCE

```bash
# Navigate to project
cd "c:\Users\Himanshu Bansal\Desktop\Major Project\Unified IPO Application Design"

# Install dependencies (first time only)
npm install

# Start development server (main command)
npm run dev

# Build for production
npm run build

# Start production server
npm preview
```

---

## ✅ VERIFICATION CHECKLIST

Before considering it ready:

- [ ] Project runs with `npm run dev`
- [ ] No errors in console
- [ ] Can sign up with email/password
- [ ] Can login with credentials
- [ ] Can add PAN card
- [ ] OTP modal appears
- [ ] Can submit OTP
- [ ] PAN card shows in dashboard
- [ ] IPO list loads and displays
- [ ] Can see Angel One detection (green badge)
- [ ] Can apply for IPO
- [ ] Can check allotment status
- [ ] UI looks professional
- [ ] Responsive on mobile
- [ ] Dark/light theme works
- [ ] No console errors

---

## 🎉 YOU'RE ALL SET!

Run this command now:

```bash
npm run dev
```

Then open: **http://localhost:5173**

---

**Status**: Ready to run ✅
**Date**: December 1, 2024
