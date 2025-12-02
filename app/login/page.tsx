"use client";
import { authClient } from "@/lib/auth-client";

export default function LoginPage() {

    const handlePasskeyLogin = async () => {
        try {
            const { data, error } = await authClient.signIn.passkey();
            if (error) {
                console.error("Failed to login:", error);
                return;
            }
            window.location.href = "/";
        } catch (error) {
            console.error("Failed to login:", error);
        }
    }

    return (
        <div className="flex flex-col items-center justify-center h-screen">
            <h1>Login</h1>
            <button onClick={handlePasskeyLogin} className="bg-blue-500 text-white p-2 rounded-md">
                Login with Passkey
            </button>
        </div>
    );
}