"use client";

import { authClient } from "@/lib/auth-client";
import { useState } from "react";

export default function RegisterPage() {
    const [loading, setLoading] = useState(false);
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const handleRegister = async () => {
        setLoading(true);

        try {
            const { error: signUpError } = await authClient.signUp.email({
                name, email, password, 
            });
            if (signUpError) {
                console.error("Failed to register:", signUpError);
                return;
            }
            
            const { error: passkeyError } = await authClient.passkey.addPasskey({
                name: "My Device",
            });
            if (passkeyError) {
                console.error("Failed to add passkey:", passkeyError);
                return;
            }
            
            window.location.href = "/";
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col items-center justify-center h-screen">
            <h1 className="text-2xl font-bold">Register</h1>
            <input type="text" placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} />
            <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
            <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
            <button onClick={handleRegister} disabled={loading} className="bg-blue-500 text-white p-2 rounded-md">
                {loading ? "Registering..." : "Register"}
            </button>
        </div>
    )
}