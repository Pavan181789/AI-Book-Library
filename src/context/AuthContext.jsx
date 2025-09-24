import { createContext, useContext, useState, useEffect } from "react";
import { auth, db } from "../firebase";
import {
  GoogleAuthProvider,
  signInWithPopup,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from "firebase/auth";

import { doc, setDoc } from "firebase/firestore";

const UserContext = createContext();

const AuthContextProvider = ({ children }) => {
  const [user, setUser] = useState(null);

  const googleSignIn = async (email) => {
    const provider = new GoogleAuthProvider();
    // setDoc(doc(db, "users", email), {
    //   readList: [],
    // });
    await signInWithPopup(auth, provider);
  };

  const signUp = (email, password) => {
    console.log("signUp");
    createUserWithEmailAndPassword(auth, email, password);
    return setDoc(doc(db, "users", email), {
      readList: [],
    });
  };

  const signIn = async (email, password) => {
    const results = await signInWithEmailAndPassword(auth, email, password);
    // signInWithEmailAndPassword(auth, email, password);
    setUser(results.user);
    // console.log(results);
    return results;
  };

  const logout = async () => {
    await signOut(auth);
    setUser({});
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      console.log(currentUser);
    });
    return () => unsubscribe();
  }, []);

  return (
    <UserContext.Provider
      value={{
        googleSignIn,
        user,
        signUp,
        signIn,
        logout,
      }}
    >
      {children}
    </UserContext.Provider>
  );
};

export const useAuth = () => {
  return useContext(UserContext);
};

export default AuthContextProvider;
