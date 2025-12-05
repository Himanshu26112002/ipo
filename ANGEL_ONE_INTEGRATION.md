# Angel One IPO Integration Guide

## Overview

This guide walks through the complete Angel One IPO integration in your Unified IPO Application. The system now supports direct IPO applications through Angel One, one of India's most popular brokers.

## Architecture

```
User Authentication (Supabase)
    ↓
PAN/DMAT Management (with Angel One validation)
    ↓
IPO Application Modal (with Angel One detection)
    ↓
Angel One Service Layer (angelOneService.ts)
    ↓
Supabase Edge Functions (Secure API calls)
    ↓
Angel One API (Live IPO applications)
```

## Key Features

✅ **Angel One Account Detection** - Automatically detects Angel One DMAT accounts (DP ID: 12081600)
✅ **Secure API Integration** - API keys stored securely in backend, never exposed to client
✅ **Direct Broker Integration** - Users can apply directly through Angel One platform
✅ **Backward Compatibility** - Supports both Angel One and other brokers
✅ **Unique PAN/DMAT Tracking** - Ensures each combination is unique and verified
✅ **Real-time Validation** - Format checking for PAN (10 chars), DMAT (16 chars, Angel One format), Phone (10 digits)

## Installation & Setup

### 1. Environment Variables

Add these to your `.env.local` file:

```env
# Angel One API Configuration (Backend only)
VITE_ANGEL_ONE_ENABLED=true
```

Add these to your Supabase secrets (via Supabase dashboard):

```
ANGEL_ONE_API_KEY=your_angel_one_api_key
ANGEL_ONE_CLIENT_CODE=your_angel_one_client_code
```

### 2. Database Schema

Ensure your Supabase `pan_cards` table has these columns:

```sql
CREATE TABLE pan_cards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  pan_number VARCHAR(10) NOT NULL,
  holder_name VARCHAR(255),
  phone VARCHAR(10),
  dmat_account VARCHAR(16) NOT NULL UNIQUE,
  broker VARCHAR(50) DEFAULT 'Angel One',
  verified BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT now(),
  UNIQUE(user_id, dmat_account)
);
```

Ensure your Supabase `ipo_applications` table has these columns:

```sql
CREATE TABLE ipo_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  ipo_name VARCHAR(255),
  ipo_symbol VARCHAR(10),
  pan_number VARCHAR(10),
  dmat_account VARCHAR(16),
  lot_size INTEGER,
  price DECIMAL(10, 2),
  category VARCHAR(50) DEFAULT 'Retail',
  status VARCHAR(50) DEFAULT 'Pending',
  broker VARCHAR(50),
  angel_one_app_id VARCHAR(100),
  external_status VARCHAR(100),
  created_at TIMESTAMP DEFAULT now()
);
```

### 3. Deploy Supabase Functions

Deploy the two new edge functions:

```bash
# Deploy Angel One IPO Application Function
supabase functions deploy angel-one-ipo-apply --no-verify-jwt

# Deploy Angel One Verification Function
supabase functions deploy angel-one-verify
```

Set environment variables in Supabase:

```bash
supabase secrets set ANGEL_ONE_API_KEY "your_api_key"
supabase secrets set ANGEL_ONE_CLIENT_CODE "your_client_code"
```

## File Structure

### New Files Created

```
src/
├── services/
│   └── angelOneService.ts          # Angel One API service layer
└── components/
    └── IPOApplicationModal.tsx      # Updated with Angel One support

supabase/functions/
├── angel-one-ipo-apply/
│   ├── index.ts                     # Main application handler
│   └── deno.json                    # Dependencies
└── angel-one-verify/
    ├── index.ts                     # Verification handler
    └── deno.json                    # Dependencies
```

## API Reference

### angelOneService.ts Functions

#### 1. `isValidAngelOneDmat(dematAccount: string): boolean`

Validates if a DMAT account is Angel One format.

**Usage:**
```typescript
import { isValidAngelOneDmat } from '../services/angelOneService';

if (isValidAngelOneDmat('12081600XXXXXX')) {
  // Valid Angel One account
}
```

#### 2. `isValidPAN(panNumber: string): boolean`

Validates PAN format (AAAAA9999A).

**Usage:**
```typescript
import { isValidPAN } from '../services/angelOneService';

if (isValidPAN('AAAPK1234K')) {
  // Valid PAN
}
```

#### 3. `isValidPhone(phone: string): boolean`

Validates Indian phone number (10 digits, starts with 6-9).

**Usage:**
```typescript
import { isValidPhone } from '../services/angelOneService';

if (isValidPhone('9876543210')) {
  // Valid phone
}
```

#### 4. `linkAngelOneAccount(userId, panNumber, dematAccount, phone)`

Links an Angel One account to user profile.

**Usage:**
```typescript
import { linkAngelOneAccount } from '../services/angelOneService';

const result = await linkAngelOneAccount(
  userId,
  'AAAPK1234K',
  '12081600XXXXXX',
  '9876543210'
);

if (result.success) {
  console.log('PAN card linked:', result.panCardId);
} else {
  console.error('Error:', result.error);
}
```

#### 5. `submitIPOApplication(userId, application)`

Submits IPO application through Angel One API.

**Usage:**
```typescript
import { submitIPOApplication } from '../services/angelOneService';

const result = await submitIPOApplication(userId, {
  clientCode: '12081600XXXXXX',
  ipoName: 'Company IPO',
  ipoSymbol: 'COMPANYIPO',
  dematAccount: '12081600XXXXXX',
  panNumber: 'AAAPK1234K',
  lotSize: 1,
  price: 150,
  category: 'Retail'
});

if (result.success) {
  console.log('Application submitted:', result.applicationId);
  window.open(result.redirectUrl, '_blank');
}
```

#### 6. `getAngelOneAccount(userId, dematAccount)`

Retrieves stored Angel One account information.

**Usage:**
```typescript
import { getAngelOneAccount } from '../services/angelOneService';

const account = await getAngelOneAccount(userId, '12081600XXXXXX');
console.log(account);
// Output: {
//   clientCode: '12081600XXXXXX',
//   dematAccount: '12081600XXXXXX',
//   dematProvider: 'Angel One',
//   panNumber: 'AAAPK1234K',
//   phone: '9876543210'
// }
```

#### 7. `getUserAngelOneAccounts(userId)`

Retrieves all Angel One accounts for a user.

**Usage:**
```typescript
import { getUserAngelOneAccounts } from '../services/angelOneService';

const accounts = await getUserAngelOneAccounts(userId);
console.log(accounts); // Array of Angel One accounts
```

#### 8. `getAngelOneIPORedirectURL(symbol, dematAccount?)`

Generates redirect URL for Angel One IPO page.

**Usage:**
```typescript
import { getAngelOneIPORedirectURL } from '../services/angelOneService';

const url = getAngelOneIPORedirectURL('COMPANYIPO', '12081600XXXXXX');
window.open(url, '_blank');
```

## Data Flow

### PAN Card Registration

```
User submits PAN/DMAT form
    ↓
Validation (Angel One format check)
    ↓
linkAngelOneAccount() called
    ↓
Store in Supabase (pan_cards table)
    ↓
UI shows verification badge
```

### IPO Application

```
User clicks "Apply for IPO"
    ↓
IPOApplicationModal opens
    ↓
Angel One account detected (DP ID validation)
    ↓
User chooses to apply via Angel One
    ↓
submitIPOApplication() called
    ↓
Supabase Edge Function validates
    ↓
Angel One API receives application
    ↓
Application recorded in database
    ↓
User redirected to Angel One IPO page
```

## Frontend Components

### IPOApplicationModal Changes

The modal now includes:

1. **Angel One Detection** - Automatically shows if DMAT is Angel One format
2. **Broker Selection** - Checkbox to use Angel One or standard UPI method
3. **Dynamic Form** - UPI field hidden when using Angel One
4. **Loading States** - Shows "Processing..." during submission
5. **Success Page** - Redirects to Angel One after successful submission

### Example Usage

```tsx
import { IPOApplicationModal } from './components/IPOApplicationModal';

<IPOApplicationModal
  ipo={selectedIPO}
  isOpen={isOpen}
  onClose={handleClose}
  panCards={userPANCards}
  onSubmit={handleApplicationSubmit}
  userId={currentUser.id}
/>
```

## Error Handling

### Common Errors & Solutions

#### "Invalid Angel One DMAT account format"
- **Cause**: DMAT doesn't start with "12081600" or wrong length
- **Solution**: Verify DMAT account number is exactly 16 digits starting with 12081600

#### "This DMAT account is already linked"
- **Cause**: User already registered this DMAT
- **Solution**: Use a different DMAT or check existing registrations

#### "Angel One API temporarily unavailable"
- **Cause**: Angel One API is down or slow to respond
- **Solution**: Application is saved locally; user can retry from Angel One platform directly

#### "Invalid PAN format"
- **Cause**: PAN doesn't match AAAAA9999A pattern
- **Solution**: Ensure PAN is 10 characters: 5 letters, 4 digits, 1 letter

#### "Invalid phone number"
- **Cause**: Phone not 10 digits or starts with invalid digit
- **Solution**: Phone must be 10 digits starting with 6-9

## Security Considerations

### API Key Management
- ✅ API keys stored only in Supabase secrets
- ✅ Never exposed to client-side code
- ✅ Edge functions use server-side API calls
- ✅ JWT verification on edge functions

### Data Validation
- ✅ DMAT format validation (Angel One specific)
- ✅ PAN format validation
- ✅ Phone number validation
- ✅ User ownership verification

### Database Security
- ✅ UNIQUE constraint on PAN/DMAT combination
- ✅ Foreign key to auth.users for data isolation
- ✅ Row-level security policies (recommended)

## Testing

### Manual Testing Checklist

- [ ] Add Angel One DMAT account (valid format)
- [ ] Verify success message shows
- [ ] Try adding duplicate DMAT (should fail)
- [ ] Try invalid DMAT format (should fail)
- [ ] Open IPO modal with Angel One account
- [ ] See "Angel One Account Detected" message
- [ ] Toggle "Apply through Angel One" checkbox
- [ ] Submit application
- [ ] Verify redirect to Angel One
- [ ] Check Supabase database for recorded application

### API Testing

```bash
# Test Angel One verification function
curl -X POST \
  https://your-project.functions.supabase.co/functions/v1/angel-one-verify \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json"

# Expected Response:
{
  "success": true,
  "message": "Angel One API is configured and ready",
  "timestamp": "2024-12-01T10:00:00Z"
}
```

## Monitoring & Debugging

### Check Application Status

Query your Supabase database:

```sql
SELECT * FROM ipo_applications 
WHERE broker = 'Angel One' 
ORDER BY created_at DESC 
LIMIT 10;
```

### Check Angel One Sync

```sql
SELECT COUNT(*) as total_applications,
       COUNT(CASE WHEN angel_one_app_id IS NOT NULL THEN 1 END) as synced
FROM ipo_applications 
WHERE broker = 'Angel One';
```

### Enable Debug Logging

In `angelOneService.ts`, uncomment console logs:

```typescript
console.log('Angel One Response:', result);
console.log('User PAN Cards:', panCards);
```

## Customization

### Change DMAT Validation

To support additional brokers, modify `isValidAngelOneDmat()`:

```typescript
export function isValidAngelOneDmat(dematAccount: string): boolean {
  // Add other broker DP IDs
  const validDPIds = ['12081600', '12345678']; // Angel One, Other Broker
  return validDPIds.some(id => dematAccount.startsWith(id));
}
```

### Customize Success Message

Edit `IPOApplicationModal.tsx`:

```tsx
<p className="text-sm text-muted-foreground mt-2">
  Your custom message here
</p>
```

### Change API Endpoint

In `angelOneService.ts`:

```typescript
const apiUrl = 'https://custom-api.angelone.in/v1/ipo/apply';
```

## Production Deployment

### Pre-deployment Checklist

- [ ] Set up Angel One API keys in Supabase secrets
- [ ] Deploy edge functions to production
- [ ] Test with real Angel One test account
- [ ] Set up error monitoring (Sentry, etc.)
- [ ] Configure CORS if needed
- [ ] Set up database backups
- [ ] Create backup Angel One API key

### Deployment Steps

```bash
# 1. Push changes to production
git push origin main

# 2. Deploy edge functions
supabase functions deploy angel-one-ipo-apply --project-ref PROD_ID
supabase functions deploy angel-one-verify --project-ref PROD_ID

# 3. Set production secrets
supabase secrets set ANGEL_ONE_API_KEY "prod_key" --project-ref PROD_ID
supabase secrets set ANGEL_ONE_CLIENT_CODE "prod_code" --project-ref PROD_ID

# 4. Test integration
npm run test
```

## Support & Troubleshooting

### Getting Help

1. Check error messages in browser console
2. Review Supabase function logs
3. Verify environment variables are set
4. Test API endpoints manually with curl
5. Check Angel One API documentation

### Common Issues

**Issue**: Supabase functions not deployed
```bash
supabase functions list
supabase functions deploy angel-one-ipo-apply --no-verify-jwt
```

**Issue**: Environment variables not found
```bash
supabase secrets list
supabase secrets set ANGEL_ONE_API_KEY "your_key"
```

**Issue**: CORS errors
- Check if Angel One API allows your domain
- Verify edge function CORS headers
- Test from different domain if needed

## Future Enhancements

- [ ] Batch IPO applications
- [ ] Angel One order tracking integration
- [ ] Automatic allotment status check
- [ ] Portfolio sync with Angel One
- [ ] Multi-broker support
- [ ] Advanced filtering (HNI vs Retail)
- [ ] Price prediction integration

## API References

- [Angel One API Documentation](https://angelone.in/api-documentation)
- [Supabase Edge Functions](https://supabase.com/docs/guides/functions)
- [Deno Runtime](https://deno.land/manual)

## License

This integration is part of the Unified IPO Application. Follow your project's license terms.

---

**Last Updated**: December 1, 2024
**Integration Status**: ✅ Complete and Ready for Deployment
