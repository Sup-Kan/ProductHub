import {
    createContext,
    useContext,
    useEffect,
    useState,
} from 'react';

import {
    onAuthStateChanged,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
} from 'firebase/auth';

import { auth } from '../firebase';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [isAdmin, setIsAdmin] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
        setUser(currentUser);
        setIsAdmin(false);

        if (currentUser) {
            try {
            const tokenResult = await currentUser.getIdTokenResult();
            setIsAdmin(tokenResult.claims.admin === true);
            } catch (error) {
            console.error('Không thể kiểm tra quyền Admin:', error);
            setIsAdmin(false);
            }
        }

        setLoading(false);
        });

        return unsubscribe;
    }, []);

    const login = async (email, password) => {
    setLoading(true);

    try {
        const credential = await signInWithEmailAndPassword(
        auth,
        email,
        password
        );

        const tokenResult = await credential.user.getIdTokenResult();

        setUser(credential.user);
        setIsAdmin(tokenResult.claims.admin === true);

        return credential;
    } finally {
        setLoading(false);
    }
    };

    const logout = () => {
        return signOut(auth);
    };

    const register = (email, password) => createUserWithEmailAndPassword(auth, email, password);

    const getIdToken = async () => {
        if (!auth.currentUser) {
        throw new Error('Người dùng chưa đăng nhập');
        }

        return auth.currentUser.getIdToken();
    };

    const value = {
        user,
        isAdmin,
        loading,
        login,
        register,
        logout,
        getIdToken,
    };

    return (
        <AuthContext.Provider value={value}>
        {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}
