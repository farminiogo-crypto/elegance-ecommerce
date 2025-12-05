'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export interface User {
    name: string;
    email: string;
}

interface UserContextType {
    user: User | null;
    login: (name: string, email: string) => void;
    logout: () => void;
    isLoggedIn: boolean;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

/**
 * IMPORTANT: This is simple client-side user info (name & email) used ONLY for
 * a personalized greeting in the header. This is NOT real authentication or
 * account creation. No backend, no security, just optional personalization.
 */
const USER_STORAGE_KEY = 'elegance-user';

export function UserProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [isLoaded, setIsLoaded] = useState(false);

    // Load user from localStorage on mount
    useEffect(() => {
        try {
            const stored = localStorage.getItem(USER_STORAGE_KEY);
            if (stored) {
                setUser(JSON.parse(stored));
            }
        } catch (error) {
            console.error('Failed to load user from localStorage:', error);
        }
        setIsLoaded(true);
    }, []);

    // Save user to localStorage whenever it changes
    useEffect(() => {
        if (isLoaded) {
            try {
                if (user) {
                    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
                } else {
                    localStorage.removeItem(USER_STORAGE_KEY);
                }
            } catch (error) {
                console.error('Failed to save user to localStorage:', error);
            }
        }
    }, [user, isLoaded]);

    const login = (name: string, email: string) => {
        setUser({ name, email });
    };

    const logout = () => {
        setUser(null);
    };

    return (
        <UserContext.Provider
            value={{
                user,
                login,
                logout,
                isLoggedIn: !!user,
            }}
        >
            {children}
        </UserContext.Provider>
    );
}

export function useUser() {
    const context = useContext(UserContext);
    if (context === undefined) {
        throw new Error('useUser must be used within a UserProvider');
    }
    return context;
}
