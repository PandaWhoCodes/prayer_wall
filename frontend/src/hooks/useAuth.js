import { useUser, useClerk } from '@clerk/clerk-react';

/**
 * Custom hook for authentication state and methods
 * Wraps Clerk's useUser and useClerk hooks
 */
export function useAuth() {
  const { user, isLoaded, isSignedIn } = useUser();
  const { openSignIn, openSignUp } = useClerk();

  return {
    // User state
    user,
    isLoaded,
    isSignedIn,
    userId: user?.id || null,
    email: user?.primaryEmailAddress?.emailAddress || null,
    fullName: user?.fullName || null,

    // Auth methods
    signIn: () => openSignIn({
      afterSignInUrl: window.location.pathname,
      redirectUrl: window.location.pathname
    }),
    signUp: () => openSignUp({
      afterSignUpUrl: window.location.pathname,
      redirectUrl: window.location.pathname
    })
  };
}
