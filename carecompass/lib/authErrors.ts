export function getFirebaseAuthErrorMessage(err: unknown, mode: "login" | "signup"): string {
  const code =
    typeof err === "object" && err !== null && "code" in err
      ? String((err as { code: unknown }).code)
      : "";

  switch (code) {
    case "auth/email-already-in-use":
      return "An account with this email already exists. Please sign in instead.";
    case "auth/invalid-email":
      return "Please enter a valid email address.";
    case "auth/weak-password":
      return "Password is too weak. Please use at least 6 characters.";
    case "auth/user-not-found":
    case "auth/wrong-password":
    case "auth/invalid-credential":
      return "Invalid email or password. Please check your credentials and try again.";
    case "auth/too-many-requests":
      return "Too many attempts. Please wait a moment and try again.";
    case "auth/network-request-failed":
      return "Network error. Please check your internet connection and try again.";
    case "auth/operation-not-allowed":
      return "Email/password sign-in is not enabled for this project.";
    case "auth/user-disabled":
      return "This account has been disabled. Please contact support.";
    default: {
      if (mode === "login") {
        return code
          ? `Sign in failed (${code}). Please try again.`
          : "Invalid email or password. Please check your credentials and try again.";
      }
      return code
        ? `Unable to create account (${code}). Please try again.`
        : "Unable to create account. Please try again.";
    }
  }
}
