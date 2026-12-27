
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";

import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  updateProfile,
  sendPasswordResetEmail
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";

// FIREBASE CONFIGURATION
const firebaseConfig = {
  apiKey: "AIzaSyAFBGnkWbUq59kTuJEWmYJUyQ4gvIh99hs",
  authDomain: "kirvy-83c1d.firebaseapp.com",
  projectId: "kirvy-83c1d",
  storageBucket: "kirvy-83c1d.firebasestorage.app",
  messagingSenderId: "504900507555",
  appId: "1:504900507555:web:692f3b3c2a59f34c99ec16",
  measurementId: "G-82EVKJ6VVS"
};

// GOOGLE SITES LANDING PAGE
const LANDING_PAGE_URL =
  "https://sites.google.com/view/kirvynanual/home";

// INITIALIZE FIREBASE
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

// HTML ELEMENTS
const authForm = document.getElementById("authForm");
const fullName = document.getElementById("fullName");
const email = document.getElementById("email");
const password = document.getElementById("password");
const message = document.getElementById("message");

const submitButton = document.getElementById("submitButton");
const googleButton = document.getElementById("googleButton");

const signupTab = document.getElementById("signupTab");
const loginTab = document.getElementById("loginTab");

const formTitle = document.getElementById("formTitle");
const formSubtitle = document.getElementById("formSubtitle");

const nameField = document.getElementById("nameField");
const forgotPassword = document.getElementById("forgotPassword");

const switchNote = document.getElementById("switchNote");
const switchButton = document.getElementById("switchButton");

let isSignup = true;
let isLoading = false;

// DISPLAY MESSAGE
function showMessage(text, success = false) {
  message.textContent = text;
  message.className = success
    ? "message success"
    : "message";
}

// REDIRECT FUNCTION
function redirectToLanding() {
  window.location.replace(LANDING_PAGE_URL);
}

// LOADING STATE
function setLoading(loading) {
  isLoading = loading;

  submitButton.disabled = loading;
  googleButton.disabled = loading;

  submitButton.textContent = loading
    ? "PLEASE WAIT..."
    : isSignup
      ? "CREATE ACCOUNT"
      : "LOGIN";
}

// FIREBASE ERROR MESSAGES
function getErrorMessage(error) {
  const errors = {
    "auth/email-already-in-use":
      "This email is already registered. Please log in.",

    "auth/invalid-email":
      "Please enter a valid email address.",

    "auth/weak-password":
      "Password must contain at least 6 characters.",

    "auth/user-not-found":
      "No account found with this email.",

    "auth/wrong-password":
      "Incorrect password.",

    "auth/invalid-credential":
      "Incorrect email or password.",

    "auth/popup-closed-by-user":
      "Google sign-in was cancelled.",

    "auth/popup-blocked":
      "Please allow popups in your browser.",

    "auth/unauthorized-domain":
      "This domain is not authorized in Firebase.",

    "auth/network-request-failed":
      "Check your internet connection.",

    "auth/too-many-requests":
      "Too many attempts. Please try again later."
  };

  return errors[error.code] || "Something went wrong. Please try again.";
}

// SWITCH BETWEEN SIGNUP AND LOGIN
function setMode(signup) {
  isSignup = signup;

  signupTab.classList.toggle("active", signup);
  loginTab.classList.toggle("active", !signup);

  nameField.classList.toggle("hidden", !signup);
  forgotPassword.classList.toggle("hidden", signup);

  fullName.required = signup;

  formTitle.textContent = signup
    ? "Create Account"
    : "Welcome Back";

  formSubtitle.textContent = signup
    ? "Join us and make every coffee moment count."
    : "Log in to continue your coffee experience.";

  submitButton.textContent = signup
    ? "CREATE ACCOUNT"
    : "LOGIN";

  switchNote.firstChild.textContent = signup
    ? "Already have an account? "
    : "Don't have an account? ";

  switchButton.textContent = signup
    ? "Log in"
    : "Sign up";

  password.autocomplete = signup
    ? "new-password"
    : "current-password";

  showMessage("");
}

signupTab.addEventListener("click", () => setMode(true));
loginTab.addEventListener("click", () => setMode(false));

switchButton.addEventListener("click", () => {
  setMode(!isSignup);
});

// EMAIL SIGNUP AND LOGIN
authForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (isLoading) return;

  const userEmail = email.value.trim();
  const userPassword = password.value;
  const displayName = fullName.value.trim();

  if (!userEmail || !userPassword) {
    showMessage("Please complete the required fields.");
    return;
  }

  if (isSignup && !displayName) {
    showMessage("Please enter your full name.");
    return;
  }

  if (userPassword.length < 6) {
    showMessage("Password must contain at least 6 characters.");
    return;
  }

  setLoading(true);

  try {
    if (isSignup) {
      // CREATE NEW ACCOUNT
      const result = await createUserWithEmailAndPassword(
        auth,
        userEmail,
        userPassword
      );

      // SAVE USER NAME
      await updateProfile(result.user, {
        displayName: displayName
      });

      showMessage(
        "Account created successfully! Redirecting...",
        true
      );

    } else {
      // LOGIN EXISTING ACCOUNT
      await signInWithEmailAndPassword(
        auth,
        userEmail,
        userPassword
      );

      showMessage(
        "Login successful! Redirecting...",
        true
      );
    }

    // AUTOMATIC REDIRECT
    redirectToLanding();

  } catch (error) {
    showMessage(getErrorMessage(error));
    setLoading(false);
  }
});

// GOOGLE SIGN-IN
googleButton.addEventListener("click", async () => {
  if (isLoading) return;

  setLoading(true);

  try {
    await signInWithPopup(auth, googleProvider);

    showMessage(
      "Google sign-in successful! Redirecting...",
      true
    );

    redirectToLanding();

  } catch (error) {
    showMessage(getErrorMessage(error));
    setLoading(false);
  }
});

// FORGOT PASSWORD
forgotPassword.addEventListener("click", async (event) => {
  event.preventDefault();

  const userEmail = email.value.trim();

  if (!userEmail) {
    showMessage("Enter your email address first.");
    email.focus();
    return;
  }

  try {
    await sendPasswordResetEmail(auth, userEmail);

    showMessage(
      "Password reset email sent. Check your inbox.",
      true
    );

  } catch (error) {
    showMessage(getErrorMessage(error));
  }
});

// SHOW AND HIDE PASSWORD
document.querySelectorAll(".show-password").forEach(button => {
  button.addEventListener("click", () => {
    const target = document.getElementById(
      button.dataset.target
    );

    const show = target.type === "password";

    target.type = show ? "text" : "password";
    button.textContent = show ? "HIDE" : "SHOW";
  });
});
