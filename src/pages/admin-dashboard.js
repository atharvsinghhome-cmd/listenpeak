// Admin dashboard - shown after login
export default function AdminDashboard() {
  return (
    <div style={{
      minHeight: "100vh",
      background: "#0a0a0f",
      color: "#e8e8ec",
      fontFamily: "system-ui, sans-serif",
      padding: "20px"
    }}>
      <div style={{maxWidth: "800px", margin: "0 auto"}}>
        <h1 style={{color: "#00d4aa", marginBottom: "20px"}}>
          LISTEN PEAK ADMIN
        </h1>
        <p style={{opacity: "0.8", marginBottom: "20px"}}>
          Welcome admin. You're now logged in.
        </p>
        <div style={{background: "#1a1a24", border: "1px solid #2a2a3a", borderRadius: "12px", padding: "20px"}}>
          <h3 style={{color: "#f59e0b", marginBottom: "10px"}}>
            Music Database
          </h3>
          <p style={{opacity: "0.7", fontSize: "14px"}}>
            116 tracks seeded from the 100-track specification
          </p>
          <p style={{opacity: "0.7", fontSize: "14px"}}>
            6 music providers configured
          </p>
        </div>
        <div style={{marginTop: "30px", paddingTop: "20px", borderTop: "1px solid #2a2a3a"}}>
          <a href="/" style={{color: "#f59e0b", textDecoration: "none", fontWeight: "bold"}}>
            Go to Website
          </a>
        </div>
      </div>
    </div>
  );
}