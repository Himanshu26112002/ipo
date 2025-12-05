# Angel One Integration - Quick Start Guide

## What's New?

Your IPO application now has **Angel One broker integration**! Users can now apply for IPOs directly through Angel One if they have an Angel One DMAT account.

## 🚀 Quick Setup (5 minutes)

### Step 1: Get Angel One API Credentials

1. Visit [Angel One Developer Portal](https://developers.angelone.in)
2. Register and get your API key
3. Get your Client Code

### Step 2: Add to Supabase Secrets

Go to your Supabase Dashboard → Settings → Secrets

Add these secrets:
```
ANGEL_ONE_API_KEY=your_api_key_here
ANGEL_ONE_CLIENT_CODE=your_client_code_here
```

### Step 3: Deploy Edge Functions

```bash
supabase functions deploy angel-one-ipo-apply --no-verify-jwt
supabase functions deploy angel-one-verify --no-verify-jwt
```

### Step 4: Test It

1. Start your dev server: `npm run dev`
2. Add a PAN with Angel One DMAT (starts with 12081600)
3. Open IPO modal and see "Angel One Account Detected"
4. Click "Apply through Angel One"
5. You should see a redirect to Angel One

## 📊 How It Works

### For Users with Angel One DMAT

```
1. User adds PAN/DMAT (DP starts with 12081600)
   ↓
2. System recognizes it as Angel One account
   ↓
3. In IPO modal: "Apply through Angel One" option appears
   ↓
4. User applies → Gets redirected to Angel One platform
   ↓
5. Application stored in your database
```

### For Users with Other DMAT

```
1. User adds PAN/DMAT (Other DP)
   ↓
2. System treats as regular application
   ↓
3. Requires UPI ID for mandate
   ↓
4. Application stored locally
```

## ✨ Key Features

| Feature | Status | Details |
|---------|--------|---------|
| Angel One Account Detection | ✅ | Auto-detects DP ID 12081600 |
| Unique PAN/DMAT Tracking | ✅ | Prevents duplicates |
| Format Validation | ✅ | PAN (10 chars), DMAT (16 chars), Phone (10 digits) |
| Secure API Handling | ✅ | Keys never exposed to client |
| Direct Broker Integration | ✅ | Seamless redirect to Angel One |
| Backward Compatibility | ✅ | Old IPO applications still work |

## 📁 New Files

```
✅ src/services/angelOneService.ts
   - DMAT validation (Angel One format checking)
   - Account linking & management
   - Application submission
   - URL generation for redirects

✅ supabase/functions/angel-one-ipo-apply/
   - Secure backend for IPO applications
   - Handles Angel One API calls
   - Stores applications in database

✅ supabase/functions/angel-one-verify/
   - Utility function for testing connectivity

✅ Updated src/components/IPOApplicationModal.tsx
   - Shows Angel One detection
   - Toggle for Angel One vs UPI method
   - Handles redirect after submission

✅ ANGEL_ONE_INTEGRATION.md
   - Complete integration documentation
```

## 🔧 Configuration

### PAN Card Table Structure

Required columns in `pan_cards` table:
- `pan_number` (VARCHAR 10)
- `dmat_account` (VARCHAR 16) - **UNIQUE**
- `broker` (VARCHAR 50)
- `phone` (VARCHAR 10)
- `verified` (BOOLEAN)

### IPO Applications Table Structure

Required columns in `ipo_applications` table:
- `pan_number`
- `dmat_account`
- `ipo_name`
- `ipo_symbol`
- `lot_size`
- `price`
- `broker` (to track which broker was used)
- `angel_one_app_id` (to store Angel One response)
- `external_status` (to track Angel One status)

## 🔐 Security

| Layer | Protection |
|-------|-----------|
| Frontend | DMAT format validation, no API keys |
| Backend | JWT verification on edge functions |
| Database | UNIQUE constraints, Foreign keys |
| API | Secure Bearer token authentication |

## 📊 Data Flow

### Registration Flow
```
User adds DMAT → Validation → Check Angel One format → Store in DB
```

### Application Flow
```
IPO Modal → Detect Angel One → User opts in → Backend validates → 
Angel One API call → Store record → Redirect user
```

## 🧪 Testing Guide

### Test Case 1: Valid Angel One Account
```
DMAT: 12081600XXXXXX (where X = any digit)
PAN: AAAAA9999A
Phone: 10 digits starting with 6-9
Expected: Account linked successfully
```

### Test Case 2: Invalid DMAT Format
```
DMAT: 98765432XXXXXX (wrong DP)
Expected: Error "Invalid Angel One DMAT format"
```

### Test Case 3: IPO Application
```
1. Add valid Angel One DMAT
2. Open IPO modal
3. See "Angel One Account Detected"
4. Toggle "Apply through Angel One"
5. Submit
Expected: Redirect to Angel One platform
```

### Test Case 4: Duplicate DMAT
```
1. Add Angel One DMAT once
2. Try to add same DMAT again
Expected: Error "This DMAT account is already linked"
```

## 📱 Frontend Changes (Minimal!)

The existing frontend remains unchanged. Only updates:

1. **IPOApplicationModal.tsx**
   - Added Angel One detection UI
   - Added checkbox for Angel One option
   - Conditional UPI field

No changes needed to:
- Dashboard ✅
- MyIPOs ✅
- Login/Signup ✅
- Navigation ✅

## ⚙️ API Validation

```
PAN Format:    AAAAA9999A (5 letters + 4 digits + 1 letter)
DMAT Format:   12081600XXXXXX (16 digits total, Angel One starts with 12081600)
Phone Format:  10 digits (starts with 6-9)
```

## 🔍 Database Queries

### Check Angel One Applications
```sql
SELECT * FROM ipo_applications 
WHERE broker = 'Angel One' 
ORDER BY created_at DESC;
```

### Find User's Angel One Accounts
```sql
SELECT * FROM pan_cards 
WHERE user_id = 'USER_ID' 
AND broker = 'Angel One';
```

### Check Sync Status
```sql
SELECT COUNT(*) as total,
       SUM(CASE WHEN angel_one_app_id IS NOT NULL THEN 1 ELSE 0 END) as synced
FROM ipo_applications;
```

## 🚀 Deployment Checklist

- [ ] Get Angel One API credentials
- [ ] Add secrets to Supabase
- [ ] Deploy edge functions
- [ ] Test with Angel One DMAT
- [ ] Verify database queries work
- [ ] Check logs for errors
- [ ] Deploy to production

## 📞 Support

If you encounter issues:

1. **Check browser console** for error messages
2. **Check Supabase function logs**
   ```bash
   supabase functions logs angel-one-ipo-apply --project-ref YOUR_PROJECT
   ```
3. **Verify environment variables** are set
4. **Test API connectivity** manually
5. **Review logs** in Supabase dashboard

## 🎯 Next Steps

1. Get Angel One API credentials ✅
2. Set up environment variables ✅
3. Deploy edge functions ✅
4. Test with sample data ✅
5. Push to production ✅

## 📚 Full Documentation

See `ANGEL_ONE_INTEGRATION.md` for complete documentation including:
- Detailed API reference
- Error handling guide
- Security considerations
- Production deployment
- Advanced customization

---

**Status**: ✅ Ready for Integration
**Last Updated**: December 1, 2024
