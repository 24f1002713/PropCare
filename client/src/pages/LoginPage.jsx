import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { login as loginApi, register as registerApi } from "../api/auth";
import toast from "react-hot-toast";
import { LogIn, UserPlus } from "lucide-react";

export default function LoginPage() {
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({ email: "", password: "", name: "" });
  const [loading, setLoading] = useState(false);
  const { loginUser } = useAuth();
  const navigate = useNavigate();

  const handle = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = isRegister
        ? await registerApi({
            email: form.email,
            password: form.password,
            name: form.name,
          })
        : await loginApi({ email: form.email, password: form.password });
      loginUser(res.data.data.user, res.data.data.token);
      toast.success(isRegister ? "Account created!" : "Welcome back!");
      navigate("/");
    } catch (err) {
      toast.error(err.response?.data?.error || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 20,
      }}
    >
      <div style={{ width: "100%", maxWidth: 400 }}>
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div
            style={{
              fontSize: "2rem",
              fontWeight: 700,
              color: "var(--accent-blue)",
              marginBottom: 4,
            }}
          >
            🏠 PropCare
          </div>
          <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>
            Property Maintenance Management
          </p>
        </div>

        <div className="card">
          <h2 style={{ fontSize: "1.2rem", fontWeight: 600, marginBottom: 20 }}>
            {isRegister ? "Create Account" : "Sign In"}
          </h2>
          <form onSubmit={handle}>
            {isRegister && (
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input
                  value={form.name}
                  onChange={set("name")}
                  placeholder="John Doe"
                  required
                />
              </div>
            )}
            <div className="form-group">
              <label className="form-label">Email</label>
              <input
                type="email"
                value={form.email}
                onChange={set("email")}
                placeholder="you@example.com"
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Password</label>
              <input
                type="password"
                value={form.password}
                onChange={set("password")}
                placeholder="••••••"
                required
                minLength={6}
              />
            </div>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
              style={{ width: "100%", justifyContent: "center", marginTop: 8 }}
            >
              {isRegister ? <UserPlus size={18} /> : <LogIn size={18} />}
              {loading
                ? "Please wait..."
                : isRegister
                  ? "Create Account"
                  : "Sign In"}
            </button>
          </form>
          <p
            style={{
              textAlign: "center",
              marginTop: 16,
              fontSize: "0.85rem",
              color: "var(--text-secondary)",
            }}
          >
            {isRegister ? "Already have an account?" : "Don't have an account?"}{" "}
            <button
              onClick={() => setIsRegister(!isRegister)}
              style={{
                background: "none",
                color: "var(--accent-blue)",
                fontWeight: 600,
              }}
            >
              {isRegister ? "Sign In" : "Register"}
            </button>
          </p>
        </div>

        <div className="card" style={{ marginTop: 12, padding: 14 }}>
          <p
            style={{
              fontSize: "0.78rem",
              color: "var(--text-muted)",
              marginBottom: 6,
            }}
          >
            Demo accounts (password: Demo@123)
          </p>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 4,
              fontSize: "0.78rem",
            }}
          >
            {[
              { email: "manager@propcare.demo", label: "Manager" },
              { email: "tenant1@propcare.demo", label: "Tenant" },
              { email: "tech1@propcare.demo", label: "Technician" },
            ].map(({ email, label }) => (
              <button
                key={email}
                onClick={() =>
                  setForm({ ...form, email, password: "Demo@123" })
                }
                style={{
                  background: "none",
                  color: "var(--accent-blue)",
                  textAlign: "left",
                  fontSize: "0.78rem",
                }}
              >
                {label}: {email}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
