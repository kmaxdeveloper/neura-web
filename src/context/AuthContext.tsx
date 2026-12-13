import { createContext, useState, useEffect, type ReactNode } from 'react';

interface User {
    token: string;
    role: string;
    roles: string[];
    username: string;
}

interface AuthContextType {
    user: User | null;
    login: (token: string, role: string, username: string, roles?: string[]) => void;
    logout: () => void;
    loading: boolean;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState<boolean>(true);

    useEffect(() => {
        const initAuth = () => {
            try {
                const token = localStorage.getItem('token');
                const role = localStorage.getItem('role');
                const username = localStorage.getItem('username');
                const storedRoles = localStorage.getItem('roles');

                if (token && role && username) {
                    const cleanRole = role.trim();
                    let parsedRoles: string[] = [cleanRole];
                    if (storedRoles) {
                        try {
                            const arr = JSON.parse(storedRoles);
                            if (Array.isArray(arr) && arr.length > 0) {
                                parsedRoles = arr;
                            }
                        } catch {
                            parsedRoles = [cleanRole];
                        }
                    }

                    setUser({
                        token: token.trim(),
                        role: cleanRole,
                        roles: parsedRoles,
                        username: username.trim()
                    });
                }
            } catch (error) {
                console.error("Auth initialization error:", error);
                localStorage.clear();
            } finally {
                setLoading(false);
            }
        };

        initAuth();
    }, []);

    const login = (token: string, role: string, username: string, roles?: string[]) => {
        const cleanToken = token.trim();
        const cleanRole = role.trim();
        const cleanUsername = username.trim();
        const cleanRoles = roles && roles.length > 0
            ? Array.from(new Set(roles.map(r => r.trim())))
            : [cleanRole];

        localStorage.setItem('token', cleanToken);
        localStorage.setItem('role', cleanRole);
        localStorage.setItem('username', cleanUsername);
        localStorage.setItem('roles', JSON.stringify(cleanRoles));

        setUser({
            token: cleanToken,
            role: cleanRole,
            roles: cleanRoles,
            username: cleanUsername
        });
    };

    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('role');
        localStorage.removeItem('username');
        localStorage.removeItem('roles');
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, loading }}>
            {!loading && children}
        </AuthContext.Provider>
    );
};
