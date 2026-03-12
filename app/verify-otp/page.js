"use client";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

export default function VerifyOTP() {
  const [otp, setOtp]       = useState("");
  const [msg, setMsg]       = useState({ text: "", type: "" });
  const [loading, setLoading] = useState(false);

  const router      = useRouter();
  const searchParams = useSearchParams();
  const email       = searchParams.get("email");
  const BASE_URL    = "http://127.0.0.1:8000";

  async function handleVerify() {
    if (!otp || otp.length !== 6) {
      setMsg({ text: "⚠️ ৬ সংখ্যার OTP দিন।", type: "error" });
      return;
    }
    setLoading(true);
    setMsg({ text: "⏳ Verify হচ্ছে...", type: "loading" });

    try {
      const res  = await fetch(BASE_URL + "/verify-otp/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp })
      });
      const data = await res.json();

      if (res.ok && data.status) {
        localStorage.setItem("access_token",  data.tokens.access);
        localStorage.setItem("refresh_token", data.tokens.refresh);
        localStorage.setItem("role",          data.role);
        localStorage.setItem("email",         data.email);
        localStorage.setItem("first_name",    data.first_name);
        setMsg({ text: "✅ Verify সফল! Redirecting...", type: "success" });
        setTimeout(() => {
          router.push(data.role === "admin" ? "/dashboard/admin" : "/dashboard/customer");
        }, 1000);
      } else {
        setMsg({ text: "❌ " + (data.error || "Verify failed।"), type: "error" });
      }
    } catch {
      setMsg({ text: "❌ Server এ connect করা যাচ্ছে না।", type: "error" });
    }
    setLoading(false);
  }

  async function handleResend() {
    try {
      const res  = await fetch(BASE_URL + "/resend-otp/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email })
      });
      const data = await res.json();
      if (data.status) {
        setMsg({ text: "✅ নতুন OTP পাঠানো হয়েছে।", type: "success" });
      }
    } catch {
      setMsg({ text: "❌ OTP পাঠানো যায়নি।", type: "error" });
    }
  }

  return (
    <div style={{ fontFamily: "Arial", background: "#f0f0f0", minHeight: "100vh", display: "flex", justifyContent: "center", alignItems: "center" }}>
      <div style={{ background: "white", padding: "35px 30px", borderRadius: "10px", width: "380px", boxShadow: "0 4px 20px rgba(0,0,0,0.12)", textAlign: "center" }}>

        <h1 style={{ color: "#28a745", fontSize: "26px", marginBottom: "8px" }}>🌱 AgriCore</h1>
        <h2 style={{ fontSize: "20px", marginBottom: "8px" }}>Email Verify করুন</h2>
        <p style={{ color: "#888", fontSize: "13px", marginBottom: "24px" }}>
          <strong>{email}</strong> এ একটি OTP পাঠানো হয়েছে
        </p>

        <input
          type="text"
          maxLength={6}
          placeholder="6 সংখ্যার OTP দিন"
          value={otp}
          onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
          onKeyDown={(e) => e.key === "Enter" && handleVerify()}
          style={{ width: "100%", padding: "14px", fontSize: "22px", textAlign: "center", border: "1.5px solid #ccc", borderRadius: "8px", outline: "none", letterSpacing: "8px", boxSizing: "border-box", marginBottom: "16px" }}
        />

        <button onClick={handleVerify} disabled={loading}
          style={{ width: "100%", padding: "12px", background: "#28a745", color: "white", border: "none", borderRadius: "6px", fontSize: "15px", fontWeight: "bold", cursor: "pointer", marginBottom: "12px" }}>
          {loading ? "Verify হচ্ছে..." : "Verify করুন"}
        </button>

        {msg.text && (
          <div style={{ padding: "10px", borderRadius: "6px", fontSize: "13px", marginBottom: "12px",
            background: msg.type === "success" ? "#d4edda" : msg.type === "error" ? "#f8d7da" : "#fff3cd",
            color:      msg.type === "success" ? "#155724" : msg.type === "error" ? "#721c24" : "#856404" }}>
            {msg.text}
          </div>
        )}
        

        <button onClick={handleResend}
          style={{ background: "none", border: "none", color: "#28a745", cursor: "pointer", fontSize: "13px", textDecoration: "underline" }}>
          OTP আসেনি? আবার পাঠান
        </button>

      </div>
    </div>
  );
}