import { createContext, ReactNode, useContext, useState, useEffect } from "react";
import {
    useQuery,
    useMutation,
    UseMutationResult,
} from "@tanstack/react-query";
import { apiRequest, queryClient, getQueryFn } from "@/lib/queryClient";
import { type SelectUser, type LoginResponse, type InsertUser } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

interface AuthContextType {
    user: LoginResponse | null;
    isLoading: boolean;
    error: Error | null;
    loginMutation: UseMutationResult<LoginResponse, Error, LoginData>;
    logoutMutation: UseMutationResult<void, Error, void>;
    registerMutation: UseMutationResult<LoginResponse, Error, RegisterData>;
    googleLoginMutation: UseMutationResult<LoginResponse, Error, GoogleLoginData>;
}

type LoginData = Pick<InsertUser, "email" | "password">;
// Python API expects snake_case
type RegisterData = {
    first_name: string;
    last_name: string;
    email: string;
    password: string;
};
type GoogleLoginData = {
    code: string;
    redirect_uri: string;
};

export const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
    const { toast } = useToast();
    const [user, setUser] = useState<LoginResponse | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const storedUser = localStorage.getItem("user");
        console.log("useAuth: Checking stored user", storedUser);
        if (storedUser) {
            try {
                const parsed = JSON.parse(storedUser);
                console.log("useAuth: Parsed user", parsed);
                setUser(parsed);
            } catch (e) {
                console.error("Failed to parse stored user", e);
                localStorage.removeItem("user");
            }
        }
        setIsLoading(false);
    }, []);

    const loginMutation = useMutation({
        mutationFn: async (credentials: LoginData) => {
            console.log("useAuth: Attempting login", credentials);
            try {
                const res = await apiRequest("POST", "/api/auth/login", credentials);
                console.log("useAuth: Login response status", res.status);
                const data = await res.json();
                console.log("useAuth: Login response data", data);
                return data;
            } catch (e) {
                console.error("useAuth: Login error", e);
                throw e;
            }
        },
        onSuccess: (userData: LoginResponse) => {
            console.log("useAuth: Login success, setting user", userData);
            setUser(userData);
            localStorage.setItem("user", JSON.stringify(userData));
        },
        onError: (error: Error) => {
            console.error("useAuth: Login mutation error", error);
            toast({
                title: "Login failed",
                description: error.message,
                variant: "destructive",
            });
        },
    });

    const registerMutation = useMutation({
        mutationFn: async (credentials: RegisterData) => {
            const res = await apiRequest("POST", "/api/auth/register", credentials);

            // Handle 400 error for existing email
            if (!res.ok) {
                const errorText = await res.text();
                if (res.status === 400) {
                    throw new Error("Email already exists");
                }
                throw new Error(errorText || "Registration failed");
            }

            const data = await res.json();

            // Register API returns snake_case: { email, first_name, id, last_name, message, plan_type, reset_token_expiry, token }
            // Map to camelCase to match TypeScript SelectUser schema
            const normalizedData: LoginResponse = {
                message: data.message,
                token: data.token,
                user: {
                    id: data.id,
                    email: data.email,
                    firstName: data.first_name, // Map snake_case to camelCase
                    lastName: data.last_name,   // Map snake_case to camelCase
                    password: "", // Not returned by API, use empty string
                },
            };

            return normalizedData;
        },
        onSuccess: (userData: LoginResponse) => {
            setUser(userData);
            localStorage.setItem("user", JSON.stringify(userData));
            toast({
                title: "Success",
                description: "Account created successfully!",
            });
            // Redirect to dashboard after successful registration
            window.location.href = "/dashboard";
        },
        onError: (error: Error) => {
            // Error is already handled in UI, just log it
            console.error("Registration error:", error);
        },
    });

    const googleLoginMutation = useMutation({
        mutationFn: async (credentials: GoogleLoginData) => {
            console.log("useAuth: Attempting Google login", credentials);
            const res = await apiRequest("POST", "/api/auth/google/callback", credentials);

            if (!res.ok) {
                const errorText = await res.text();
                throw new Error(errorText || "Google login failed");
            }

            const data = await res.json();
            console.log("useAuth: Google login response", data);

            // Backend returns same format as regular login
            return data;
        },
        onSuccess: (userData: LoginResponse) => {
            console.log("useAuth: Google login success, setting user", userData);
            setUser(userData);
            localStorage.setItem("user", JSON.stringify(userData));
            toast({
                title: "Success",
                description: "Signed in with Google successfully!",
            });
            // Redirect to dashboard
            window.location.href = "/dashboard";
        },
        onError: (error: Error) => {
            console.error("useAuth: Google login error", error);
            toast({
                title: "Google Sign-In failed",
                description: error.message,
                variant: "destructive",
            });
        },
    });

    const logoutMutation = useMutation({
        mutationFn: async () => {
            // Assuming logout endpoint exists or we just clear client state
            // Postman didn't show logout, but usually it's needed.
            // If no endpoint, we just clear query cache.
            try {
                await apiRequest("POST", "/api/auth/logout");
            } catch (e) {
                // Ignore error if endpoint doesn't exist
            }
        },
        onSuccess: () => {
            setUser(null);
            localStorage.removeItem("user");
        },
        onError: (error: Error) => {
            toast({
                title: "Logout failed",
                description: error.message,
                variant: "destructive",
            });
        },
    });

    return (
        <AuthContext.Provider
            value={{
                user,
                isLoading,
                error: null,
                loginMutation,
                logoutMutation,
                registerMutation,
                googleLoginMutation,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
}
