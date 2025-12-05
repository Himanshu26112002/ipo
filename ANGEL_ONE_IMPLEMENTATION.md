# Angel One Integration - Implementation Guide

## Overview

This guide provides step-by-step instructions to integrate Angel One IPO functionality into your production system.

---

## Phase 1: Preparation (Day 1)

### Step 1.1: Get Angel One API Access

1. Go to [Angel One Developer Portal](https://developers.angelone.in/api-documentation)
2. Complete registration/login
3. Create API credentials
4. Document:
   - **API Key**: `____________________________`
   - **Client Code**: `____________________________`

### Step 1.2: Review Changes

Files added/modified:
- ✅ `src/services/angelOneService.ts` (NEW)
- ✅ `src/components/IPOApplicationModal.tsx` (MODIFIED)
- ✅ `supabase/functions/angel-one-ipo-apply/` (NEW)
- ✅ `supabase/functions/angel-one-verify/` (NEW)
- ✅ `supabase/config.toml` (MODIFIED)

### Step 1.3: Verify Dependencies

All dependencies already exist in `package.json`:
- ✅ @supabase/supabase-js@2.80.0
- ✅ React@18.3.1
- ✅ TypeScript (dev)

No new packages need to be installed.

---

## Phase 2: Local Setup (Day 1-2)

### Step 2.1: Update Environment Variables

Create/update `.env.local`:

```env
# Existing variables (keep these)
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key
VITE_IPO_API_KEY=e2a430fe8cf72bf0b2c352b68a8dbf40e3ec6f274dedc5a6b2fb428e2405978f
VITE_IPO_API_BASE_URL=https://api.ipoindia.com

# New variables (optional)
VITE_ANGEL_ONE_ENABLED=true
```

### Step 2.2: Test Locally

```bash
# Start dev server
npm run dev

# Visit http://localhost:5173

# Test Angel One functionality:
# 1. Register/Login
# 2. Add PAN with DMAT starting with 12081600
# 3. Should see "Angel One Account Detected"
# 4. Try IPO application
```

### Step 2.3: Check Database Schema

In Supabase Dashboard → SQL Editor, run:

```sql
-- Check pan_cards table structure
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'pan_cards' 
ORDER BY ordinal_position;

-- Check ipo_applications table structure
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'ipo_applications' 
ORDER BY ordinal_position;
```

Expected columns:
- `pan_cards`: id, user_id, pan_number, holder_name, phone, dmat_account, broker, verified, created_at
- `ipo_applications`: id, user_id, pan_number, dmat_account, ipo_name, lot_size, price, category, status, broker, angel_one_app_id, external_status, created_at

### Step 2.4: Verify File Deployment

Check that all new files are present:

```bash
# Check service file
ls -la src/services/angelOneService.ts

# Check edge functions
ls -la supabase/functions/angel-one-ipo-apply/
ls -la supabase/functions/angel-one-verify/

# Check config
grep -A 5 "angel-one" supabase/config.toml
```

---

## Phase 3: Backend Setup (Day 2)

### Step 3.1: Set Supabase Secrets (Local)

For local testing:

```bash
# Start Supabase local development
supabase start

# Set secrets (for local development)
supabase secrets set ANGEL_ONE_API_KEY "test_key_here"
supabase secrets set ANGEL_ONE_CLIENT_CODE "test_code_here"

# View secrets
supabase secrets list
```

### Step 3.2: Deploy Edge Functions (Local)

```bash
# Deploy to local environment
supabase functions deploy angel-one-ipo-apply --project-ref local
supabase functions deploy angel-one-verify --project-ref local

# List deployed functions
supabase functions list
```

### Step 3.3: Test Edge Functions

```bash
# Test verification endpoint
curl -X POST \
  http://127.0.0.1:54321/functions/v1/angel-one-verify \
  -H "Authorization: Bearer $(supabase auth gettoken)" \
  -H "Content-Type: application/json"

# Expected response:
# {
#   "success": true,
#   "message": "Angel One API is configured and ready",
#   "timestamp": "2024-12-01T10:00:00Z"
# }
```

---

## Phase 4: Testing (Day 2-3)

### Step 4.1: Manual Testing

**Test Case 1: Valid Angel One Account Addition**

```
Input:
  - PAN: AAAPK1234K
  - DMAT: 12081600123456
  - Phone: 9876543210

Expected Result:
  ✅ Success message
  ✅ Account linked
  ✅ Modal detection shows Angel One badge
```

**Test Case 2: Invalid DMAT Format**

```
Input:
  - PAN: AAAPK1234K
  - DMAT: 98765432123456 (wrong DP ID)
  - Phone: 9876543210

Expected Result:
  ❌ Error: "Invalid Angel One DMAT format"
```

**Test Case 3: IPO Application Flow**

```
Input:
  1. Add valid Angel One DMAT
  2. Open IPO modal
  3. Select DMAT
  4. Check "Apply through Angel One"
  5. Submit

Expected Result:
  ✅ Application submitted
  ✅ Redirected to Angel One
  ✅ Record in database
```

**Test Case 4: Duplicate DMAT**

```
Input:
  - Add same DMAT twice

Expected Result:
  ❌ Error: "This DMAT account is already linked"
```

### Step 4.2: Database Verification

```sql
-- Check PAN cards added
SELECT * FROM pan_cards WHERE broker = 'Angel One';

-- Check IPO applications
SELECT * FROM ipo_applications WHERE broker = 'Angel One';

-- Check user's applications
SELECT * FROM ipo_applications 
WHERE user_id = 'YOUR_USER_ID' 
ORDER BY created_at DESC;
```

### Step 4.3: Error Scenario Testing

```
Test: Submit with invalid data
Test: Submit with missing DMAT
Test: Submit while offline
Test: Submit with invalid PAN
Test: Submit with invalid phone
```

---

## Phase 5: Staging Deployment (Day 3)

### Step 5.1: Deploy to Staging Environment

```bash
# Build for staging
npm run build

# Deploy to your staging environment
# (Follow your deployment process)

# For Vercel:
vercel --prod --target staging

# For Netlify:
netlify deploy --prod --alias staging
```

### Step 5.2: Configure Staging Secrets

In your staging Supabase project:

```bash
supabase secrets set \
  ANGEL_ONE_API_KEY "staging_api_key" \
  ANGEL_ONE_CLIENT_CODE "staging_code"
```

### Step 5.3: Deploy Edge Functions to Staging

```bash
supabase functions deploy angel-one-ipo-apply \
  --project-ref staging_project_id

supabase functions deploy angel-one-verify \
  --project-ref staging_project_id
```

### Step 5.4: Test Staging Environment

1. Visit staging URL
2. Complete end-to-end user flow
3. Verify Angel One detection
4. Test IPO application
5. Check database records

---

## Phase 6: Production Deployment (Day 4)

### Step 6.1: Production Secrets

Get production Angel One API credentials:

```bash
# Set production secrets in Supabase
supabase secrets set \
  --project-ref prod_project_id \
  ANGEL_ONE_API_KEY "prod_api_key" \
  ANGEL_ONE_CLIENT_CODE "prod_code"

# Verify secrets are set
supabase secrets list --project-ref prod_project_id
```

### Step 6.2: Deploy Edge Functions to Production

```bash
# Deploy angel-one-ipo-apply function
supabase functions deploy angel-one-ipo-apply \
  --project-ref prod_project_id

# Deploy angel-one-verify function
supabase functions deploy angel-one-verify \
  --project-ref prod_project_id

# List deployed functions
supabase functions list --project-ref prod_project_id
```

### Step 6.3: Production Build & Deploy

```bash
# Build for production
npm run build

# Deploy to production
# (Follow your deployment process)

# For Vercel:
vercel --prod

# For Netlify:
netlify deploy --prod
```

### Step 6.4: Verification

```
✅ Visit production URL
✅ Test Angel One DMAT addition
✅ Test IPO application
✅ Verify redirect to Angel One
✅ Check database records
✅ Monitor error logs
```

---

## Phase 7: Monitoring & Maintenance

### Step 7.1: Set Up Monitoring

```bash
# Monitor Supabase function logs
supabase functions logs angel-one-ipo-apply \
  --project-ref prod_project_id \
  --tail

# Or use Supabase Dashboard:
# Settings → Edge Functions → View Logs
```

### Step 7.2: Create Monitoring Queries

```sql
-- Daily application count
SELECT DATE(created_at) as date, 
       broker, 
       COUNT(*) as applications
FROM ipo_applications
WHERE DATE(created_at) >= DATE('now') - INTERVAL 7 DAY
GROUP BY DATE(created_at), broker
ORDER BY date DESC;

-- Check for errors
SELECT * FROM ipo_applications
WHERE status = 'Failed' OR status = 'Error'
ORDER BY created_at DESC;

-- Broker comparison
SELECT broker, COUNT(*) as total, 
       SUM(CASE WHEN status = 'Allotted' THEN 1 ELSE 0 END) as allotted
FROM ipo_applications
GROUP BY broker;
```

### Step 7.3: Health Check Script

```typescript
// Create health-check.ts
import { verifyAngelOneConnection } from './src/services/angelOneService';

async function healthCheck() {
  const result = await verifyAngelOneConnection();
  console.log(result);
  
  if (!result.isConnected) {
    // Send alert
    console.error('Angel One API not connected!');
  }
}

// Run every 5 minutes
setInterval(healthCheck, 5 * 60 * 1000);
```

---

## Rollback Plan

If issues arise in production:

### Option 1: Disable Angel One Flow

In `IPOApplicationModal.tsx`:

```tsx
// Temporarily disable Angel One
if (false && isAngelOneAccount) {
  // Angel One flow disabled
}
```

### Option 2: Revert Functions

```bash
# Delete broken functions
supabase functions delete angel-one-ipo-apply \
  --project-ref prod_project_id

supabase functions delete angel-one-verify \
  --project-ref prod_project_id

# Redeploy from previous version if needed
```

### Option 3: Database Rollback

```bash
# Keep backups of critical tables
pg_dump your_database > backup_$(date +%Y%m%d).sql

# Restore if needed
psql your_database < backup_20241201.sql
```

---

## Troubleshooting Guide

### Issue: "Angel One API key not configured"

**Solution**:
```bash
# Verify secrets are set
supabase secrets list --project-ref prod_project_id

# Re-set if missing
supabase secrets set ANGEL_ONE_API_KEY "your_key"
```

### Issue: Edge function not deploying

**Solution**:
```bash
# Check deno.json is present
ls -la supabase/functions/angel-one-ipo-apply/deno.json

# Re-deploy with force
supabase functions deploy angel-one-ipo-apply --project-ref prod_project_id --force
```

### Issue: CORS errors

**Solution**:
- Verify CORS headers in edge function
- Check Angel One API allows your domain
- Add domain to Angel One API whitelist

### Issue: Applications not saving

**Solution**:
```sql
-- Check table permissions
SELECT * FROM information_schema.role_table_grants
WHERE table_name = 'ipo_applications';

-- Check for errors in database
SELECT * FROM pg_stat_activity WHERE state = 'active';
```

---

## Success Criteria

After deployment, verify:

- ✅ Users can add Angel One DMAT accounts
- ✅ System detects Angel One format (12081600)
- ✅ IPO modal shows "Angel One Account Detected"
- ✅ Users can apply through Angel One
- ✅ Redirects to Angel One platform work
- ✅ Applications recorded in database
- ✅ No errors in logs
- ✅ Edge functions responding properly
- ✅ Database records created correctly
- ✅ Performance metrics acceptable

---

## Support Resources

| Resource | URL |
|----------|-----|
| Angel One API Docs | https://developers.angelone.in/api-documentation |
| Supabase Edge Functions | https://supabase.com/docs/guides/functions |
| Deno Documentation | https://deno.land/manual |
| Project Documentation | ANGEL_ONE_INTEGRATION.md |
| Quick Start | ANGEL_ONE_QUICK_START.md |

---

## Timeline Summary

| Phase | Duration | Deliverable |
|-------|----------|-------------|
| Preparation | 1 day | API credentials obtained |
| Local Setup | 1 day | Testing works locally |
| Backend Setup | 1 day | Edge functions deployed |
| Testing | 1 day | All tests passing |
| Staging | 1 day | Staging environment verified |
| Production | 1 day | Live deployment |
| Monitoring | Ongoing | Error tracking active |

**Total Time**: ~5-7 days to full production deployment

---

## Contact & Escalation

For issues:
1. Check troubleshooting guide above
2. Review error logs in Supabase dashboard
3. Check Angel One API status page
4. Contact your DevOps team

---

**Last Updated**: December 1, 2024
**Status**: Ready for Implementation
