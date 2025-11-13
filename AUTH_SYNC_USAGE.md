# User Authentication & Database Sync System

## 🎯 **What This Solves**

Automatically syncs users from Supabase Auth to your Prisma database when they sign up or sign in, ensuring:

- ✅ Users exist in your relational database for credit management
- ✅ Credits are properly tracked and deducted
- ✅ Seamless user experience with automatic sync
- ✅ Proper error handling and user feedback

## 🚀 **How to Use**

### 1. **Wrap Your App with AuthSyncProvider**

```tsx
// app/layout.tsx or your main layout
import { AuthSyncProvider } from "@/components/auth-sync-provider";

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        <AuthSyncProvider showToasts={true}>{children}</AuthSyncProvider>
      </body>
    </html>
  );
}
```

### 2. **Use the Auth Context in Components**

```tsx
// components/my-component.tsx
import { useAuthSyncContext } from "@/components/auth-sync-provider";

export function MyComponent() {
  const { isSynced, user, isLoading, error, reSync } = useAuthSyncContext();

  if (isLoading) {
    return <div>Setting up your account...</div>;
  }

  if (!isSynced) {
    return <div>Please sign in to continue</div>;
  }

  return (
    <div>
      <h1>Welcome, {user.email}!</h1>
      <p>You have {user.credits} credits available</p>

      {error && (
        <div className="error">
          {error}
          <button onClick={reSync}>Retry Sync</button>
        </div>
      )}
    </div>
  );
}
```

### 3. **Use in API Routes**

```tsx
// app/api/my-service/route.ts
import {
  authenticateAndSyncUser,
  checkCredits,
  createInsufficientCreditsResponse,
} from "@/lib/auth-middleware";

export async function POST(request: NextRequest) {
  // Authenticate and sync user automatically
  const authResult = await authenticateAndSyncUser();
  if (!authResult.success) {
    return NextResponse.json(createAuthErrorResponse(authResult.error), {
      status: 401,
    });
  }

  const user = authResult.user!;

  // Check credits
  const requiredCredits = 2;
  const creditCheck = await checkCredits(user.id, requiredCredits);

  if (!creditCheck.hasEnough) {
    return NextResponse.json(
      createInsufficientCreditsResponse(
        requiredCredits,
        creditCheck.available,
        creditCheck.breakdown
      ),
      { status: 200 }
    );
  }

  // Your service logic here...

  // Deduct credits after success
  const { UserService } = await import("@/lib/user-service");
  await UserService.deductCredits(
    user.id,
    requiredCredits,
    "My service usage",
    {
      timestamp: new Date().toISOString(),
    }
  );

  return NextResponse.json({ success: true });
}
```

## 🔄 **What Happens Automatically**

### **On Sign Up/Sign In:**

1. User authenticates with Supabase Auth
2. `useAuthSync` hook detects auth state change
3. Calls `/api/auth/sync` to sync user to database
4. Creates user record with 10 free credits
5. Shows welcome toast with credit balance

### **On Each API Call:**

1. `authenticateAndSyncUser()` verifies auth
2. Syncs user if not already in database
3. Checks credit balance
4. Returns user-friendly error messages
5. Deducts credits after successful operations

### **Daily Credit Reset:**

- Automatically resets daily free credits (3 per day)
- Tracks usage across purchased and free credits
- Uses free credits first, then purchased credits

## 📊 **Credit System Features**

### **Credit Types:**

- **Purchased Credits**: Never expire, used after free credits
- **Daily Free Credits**: 3 per day, reset at midnight
- **Total Available**: Purchased + remaining daily free

### **Smart Deduction:**

```typescript
// Example: User has 5 purchased + 2 daily free = 7 total
// Uses 3 credits: 2 from daily free + 1 from purchased
// Remaining: 4 purchased + 0 daily free = 4 total
```

### **User-Friendly Errors:**

```json
{
  "success": false,
  "error": "Not enough credits",
  "message": "You need 2 credits but only have 1 available.",
  "code": "INSUFFICIENT_CREDITS",
  "details": {
    "required": 2,
    "available": 1,
    "shortfall": 1,
    "breakdown": {
      "total": 1,
      "purchased": 1,
      "dailyFree": 0,
      "dailyUsed": 3
    }
  },
  "suggestions": [
    "Purchase more credits from your account dashboard",
    "Try with a smaller file or shorter content",
    "Wait until tomorrow for your daily free credits to reset"
  ]
}
```

## 🎨 **UI Components**

### **Credit Status Display:**

```tsx
import { CreditStatus } from "@/components/credit-status";

<CreditStatus userId={user.id} showDetails={true} />;
```

### **Credit Error Handling:**

```tsx
import { useCredits } from "@/hooks/use-credits";

const { checkCreditsBeforeAction, showCreditPurchasePrompt } = useCredits();

const handleAction = async () => {
  const { success, response } = await checkCreditsBeforeAction(
    () => fetch("/api/my-service", { method: "POST" }),
    "Processing your request..."
  );

  if (!success && response?.code === "INSUFFICIENT_CREDITS") {
    showCreditPurchasePrompt(response);
  }
};
```

## ✅ **Benefits**

- **Automatic Sync**: No manual user management needed
- **Real-time Updates**: Credits update immediately
- **User-Friendly**: Clear error messages and suggestions
- **Robust**: Handles edge cases and network errors
- **Scalable**: Works with any number of services
- **Type-Safe**: Full TypeScript support

Your users will have a seamless experience with automatic account setup and clear credit management! 🎯
