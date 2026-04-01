import { useState } from 'react';
import { signInWithPopup, GoogleAuthProvider, User } from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../firebase';
import { Navigate } from 'react-router-dom';
import { LogIn, Loader2, AlertCircle } from 'lucide-react';
import Logo from '../components/Logo';
import { toast } from 'sonner';

interface AdminLoginProps {
  user: User | null;
}

export default function AdminLogin({ user }: AdminLoginProps) {
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (user) {
    return <Navigate to="/admin" />;
  }

  const handleLogin = async () => {
    setLoading(true);
    setErrorMsg(null);
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    
    try {
      console.log("Starting Google login popup...");
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      console.log("Login successful:", user.email, "Verified:", user.emailVerified);
      
      // Ensure user document exists in Firestore
      const userDocRef = doc(db, 'users', user.uid);
      let userDoc;
      try {
        userDoc = await getDoc(userDocRef);
        console.log("User doc exists:", userDoc.exists());
      } catch (err: any) {
        console.error("Error fetching user doc:", err);
        throw new Error(`Permission error while checking user profile: ${err.message}`);
      }
      
      try {
        if (!userDoc.exists()) {
          console.log("Creating new user doc...");
          await setDoc(userDocRef, {
            email: user.email,
            displayName: user.displayName,
            photoURL: user.photoURL,
            role: user.email === 'bineesh.m@gmail.com' ? 'admin' : 'user',
            createdAt: serverTimestamp(),
            lastLogin: serverTimestamp()
          });
        } else {
          console.log("Updating existing user doc...");
          await setDoc(userDocRef, {
            lastLogin: serverTimestamp(),
            // Ensure role is admin if it's the primary admin email
            ...(user.email === 'bineesh.m@gmail.com' ? { role: 'admin' } : {})
          }, { merge: true });
        }
        console.log("User doc updated successfully");
      } catch (err: any) {
        console.error("Error updating user doc:", err);
        throw new Error(`Permission error while updating user profile: ${err.message}`);
      }

      // Check if user is the designated admin
      if (user.email !== 'bineesh.m@gmail.com') {
        setErrorMsg("Login successful, but this account is not the designated primary admin. You may have limited access to the dashboard.");
        toast.warning("Limited access: Not the primary admin.");
      } else {
        console.log("Primary admin logged in successfully.");
        toast.success("Welcome back, Admin!");
      }
    } catch (error: any) {
      console.error("Detailed Login error:", error);
      let message = "Failed to login. Please try again.";
      if (error.code === 'auth/popup-blocked') {
        message = "Login popup was blocked by your browser. Please allow popups for this site.";
      } else if (error.code === 'auth/cancelled-popup-request') {
        message = "Login was cancelled.";
      } else if (error.message) {
        message = `Login error: ${error.message}`;
      }
      setErrorMsg(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center bg-slate-50 px-4">
      <div className="max-w-md w-full bg-white p-12 rounded-3xl shadow-xl border border-slate-100 text-center">
        <div className="bg-primary-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-8">
          <Logo className="h-10 w-10 text-primary-600" />
        </div>
        <h1 className="text-3xl font-bold text-slate-900 mb-4 tracking-tight">Admin Portal</h1>
        <p className="text-slate-600 mb-10 leading-relaxed">
          Access the management dashboard to handle bookings, physios, and clinic slots.
        </p>
        
        {errorMsg && (
          <div className="mb-8 p-4 bg-red-50 border border-red-100 rounded-xl text-red-600 text-sm flex items-start text-left">
            <AlertCircle className="h-5 w-5 mr-3 flex-shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}
        
        <button
          onClick={handleLogin}
          disabled={loading}
          className="w-full bg-slate-900 text-white px-8 py-4 rounded-xl font-bold hover:bg-slate-800 transition-all flex items-center justify-center group disabled:opacity-50"
        >
          {loading ? (
            <Loader2 className="h-5 w-5 animate-spin mr-2" />
          ) : (
            <>
              <LogIn className="mr-3 h-5 w-5 group-hover:translate-x-1 transition-transform" />
              Sign in with Google
            </>
          )}
        </button>
        
        <p className="mt-8 text-xs text-slate-400">
          Only authorized personnel can access the admin dashboard.
        </p>
      </div>
    </div>
  );
}
