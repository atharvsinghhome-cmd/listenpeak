// Simple login page - no auth library needed
export default function LoginPage() {
  const [username, setUsername] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [error, setError] = React.useState("");
  const [loading, setLoading] = React.useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    
    if (username === "admin" && password === "admin123") {
      // Save login state
      localStorage.setItem("loggedIn", "true");
      localStorage.setItem("username", "admin");
      window.location.href = "/admin-dashboard";
    } else {
      setError("Invalid credentials");
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "#0a0a0f",
      color: "#e8e8ec",
      fontFamily: "system-ui, sans-serif",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "20px"
    }}>
      <div style={{
        background: "rgba(26, 26, 36, 0.8)",
        backdropFilter: "blur(20px)",
        border: "1px solid #2a2a3a",
        borderRadius: "20px",
        padding: "40px",
        maxWidth: "400px",
        width: "100%"
      }}>
        <h2 style={{color: "#00d4aa", marginBottom: "20px", textAlign: "center"}}>
          LISTEN PEAK ADMIN
        </h2>
        {error && <p style={{color: "#ff5f57", marginBottom: "15px", textAlign: "center"}}>{error}</p>}
        <form onSubmit={handleSubmit} style={{marginBottom: "30px"}}>
          <div style={{marginBottom: "15px"}}>
            <label style={{display: "block", marginBottom: "5px", fontWeight: "bold"}}>
              Username
            </label>
            <input 
              type="text" 
              value={username} 
              onChange={(e) => setUsername(e.target.value)} 
              placeholder="admin" 
              style={{width: "100%", padding: "8px", borderRadius: "6px", border: "1px solid #2a2a3a"}}
            />
          </div>
          <div style={{marginBottom: "15px"}}>
            <label style={{display: "block", marginBottom: "5px", fontWeight: "bold"}}>
              Password
            </label>
            <input 
              type="password" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              placeholder="admin123" 
              style={{width: "100%", padding: "8px", borderRadius: "6px", border: "1px solid #2a2a3a"}}
            />
          </div>
          <button type="submit" style={{
            width: "100%",
            padding: "10px",
            background: "#00d4aa",
            color: "#0a0a0f",
            border: "none",
            borderRadius: "6px",
            fontWeight: "bold",
            cursor: "pointer"
          }}>
            Sign In
          </button>
        </form>
        <p style={{marginTop: "20px", fontSize: "12px", opacity: "0.8", textAlign: "center"}}>
          Demo credentials: admin / admin123
        </p>
      </div>
    </div>
  );
}