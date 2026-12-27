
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


// =====================================
// FIREBASE CONFIGURATION
// =====================================

const firebaseConfig = {
    apiKey: "AIzaSyAFBGnkWbUq59kTuJEWmYJUyQ4gvIh99hs",
    authDomain: "kirvy-83c1d.firebaseapp.com",
    projectId: "kirvy-83c1d",
    storageBucket: "kirvy-83c1d.firebasestorage.app",
    messagingSenderId: "504900507555",
    appId: "1:504900507555:web:692f3b3c2a59f34c99ec16",
    measurementId: "G-82EVKJ6VVS"
};


// =====================================
// INITIALIZE FIREBASE
// =====================================

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

const googleProvider = new GoogleAuthProvider();


// =====================================
// REDIRECT URL
// =====================================

// Replace with your actual Starbucks landing page URL.
const LANDING_PAGE_URL = "YOUR-LANDING-PAGE-URL";


// =====================================
// ELEMENTS
// =====================================

const signupForm = document.getElementById("signupForm");
const loginForm = document.getElementById("loginForm");

const formTitle = document.getElementById("formTitle");
const formSubtitle = document.getElementById("formSubtitle");
const switchText = document.getElementById("switchText");

const messageBox = document.getElementById("message");

const signupBtn = document.getElementById("signupBtn");
const loginBtn = document.getElementById("loginBtn");
const googleBtn = document.getElementById("googleBtn");


// =====================================
// MESSAGES
// =====================================

function showMessage(message, type = "error") {
    messageBox.textContent = message;
    messageBox.className = `message ${type}`;
}

function clearMessage() {
    messageBox.textContent = "";
    messageBox.className = "message";
}


// =====================================
// FORM SWITCHING
// =====================================

function showSignup() {
    clearMessage();

    signupForm.classList.add("active");
    loginForm.classList.remove("active");

    formTitle.textContent = "Create Account";
    formSubtitle.textContent = "Join us for your next favorite moment.";

    switchText.innerHTML =
        `Already have an account?
        <button type="button" id="showLogin">SIGN IN</button>`;

    document.getElementById("showLogin")
        .addEventListener("click", showLogin);
}

function showLogin() {
    clearMessage();

    loginForm.classList.add("active");
    signupForm.classList.remove("active");

    formTitle.textContent = "Welcome Back";
    formSubtitle.textContent = "Your next coffee moment awaits.";

    switchText.innerHTML =
        `New to Starbucks?
        <button type="button" id="showSignup">CREATE ACCOUNT</button>`;

    document.getElementById("showSignup")
        .addEventListener("click", showSignup);
}

document.getElementById("showLogin")
    .addEventListener("click", showLogin);


// =====================================
// LOADING STATE
// =====================================

function setLoading(button, loading, originalText) {
    button.disabled = loading;
    button.textContent = loading ? "PLEASE WAIT..." : originalText;
}


// =====================================
// ERROR HANDLING
// =====================================

function getErrorMessage(error) {

    const errors = {
        "auth/email-already-in-use":
            "This email already has an account. Please sign in.",

        "auth/invalid-email":
            "Please enter a valid email address.",

        "auth/weak-password":
            "Please choose a stronger password.",

        "auth/user-not-found":
            "No account was found with this email.",

        "auth/wrong-password":
            "Incorrect email or password.",

        "auth/invalid-credential":
            "Incorrect email or password.",

        "auth/popup-closed-by-user":
            "Google sign-in was cancelled.",

        "auth/popup-blocked":
            "Your browser blocked the Google sign-in window.",

        "auth/network-request-failed":
            "Network error. Please check your connection.",

        "auth/too-many-requests":
            "Too many attempts. Please try again later.",

        "auth/unauthorized-domain":
            "This website domain is not authorized in Firebase."
    };

    return errors[error.code] ||
        "Something went wrong. Please try again.";
}


// =====================================
// REDIRECT
// =====================================

function redirectToLanding() {
    window.location.replace(LANDING_PAGE_URL);
}


// =====================================
// SIGN UP
// =====================================

signupForm.addEventListener("submit", async (event) => {

    event.preventDefault();
    clearMessage();

    const name = document.getElementById("signupName").value.trim();
    const email = document.getElementById("signupEmail").value.trim();
    const password = document.getElementById("signupPassword").value;

    if (!name) {
        showMessage("Please enter your full name.");
        return;
    }

    if (password.length < 8) {
        showMessage("Password must contain at least 8 characters.");
        return;
    }

    setLoading(signupBtn, true, "CREATE ACCOUNT ↗");

    try {

        const userCredential = await createUserWithEmailAndPassword(
            auth,
            email,
            password
        );

        await updateProfile(userCredential.user, {
            displayName: name
        });

        showMessage(
            "Account created successfully! Redirecting...",
            "success"
        );

        setTimeout(redirectToLanding, 1200);

    } catch (error) {

        showMessage(getErrorMessage(error));

        setLoading(signupBtn, false, "CREATE ACCOUNT ↗");

    }

});


// =====================================
// LOGIN
// =====================================

loginForm.addEventListener("submit", async (event) => {

    event.preventDefault();
    clearMessage();

    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPassword").value;

    setLoading(loginBtn, true, "SIGN IN ↗");

    try {

        await signInWithEmailAndPassword(auth, email, password);

        showMessage(
            "Welcome back! Redirecting...",
            "success"
        );

        setTimeout(redirectToLanding, 1200);

    } catch (error) {

        showMessage(getErrorMessage(error));

        setLoading(loginBtn, false, "SIGN IN ↗");

    }

});


// =====================================
// GOOGLE SIGN IN
// =====================================

googleBtn.addEventListener("click", async () => {

    clearMessage();

    setLoading(googleBtn, true, "CONNECTING TO GOOGLE...");

    try {

        await signInWithPopup(auth, googleProvider);

        showMessage(
            "Google sign-in successful! Redirecting...",
            "success"
        );

        setTimeout(redirectToLanding, 1200);

    } catch (error) {

        showMessage(getErrorMessage(error));

        setLoading(
            googleBtn,
            false,
            "G  CONTINUE WITH GOOGLE"
        );

    }

});


// =====================================
// PASSWORD VISIBILITY
// =====================================

document.querySelectorAll(".toggle-password").forEach(button => {

    button.addEventListener("click", () => {

        const input = document.getElementById(button.dataset.target);

        const visible = input.type === "text";

        input.type = visible ? "password" : "text";

        button.textContent = visible ? "SHOW" : "HIDE";

    });

});


// =====================================
// FORGOT PASSWORD
// =====================================

document.getElementById("forgotPassword")
.addEventListener("click", async (event) => {

    event.preventDefault();
    clearMessage();

    const email = document.getElementById("loginEmail").value.trim();

    if (!email) {
        showMessage("Enter your email address first.");
        return;
    }

    try {

        await sendPasswordResetEmail(auth, email);

        showMessage(
            "Password reset email sent. Check your inbox.",
            "success"
        );

    } catch (error) {

        showMessage(getErrorMessage(error));

    }

});
