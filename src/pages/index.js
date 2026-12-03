// LISTEN PEAK - Homepage
// Simple, working homepage using Pages Router

export default function Home() {
  return (
    <div style={{
      minHeight: '100vh',
      background: '#0a0a0f',
      color: '#e8e8ec',
      fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px'
    }}>
      <div style={{
        background: 'rgba(26, 26, 36, 0.8)',
        backdropFilter: 'blur(20px)',
        border: '1px solid #2a2a3a',
        borderRadius: '20px',
        padding: '40px',
        maxWidth: '500px',
        width: '100%'
      }}>
        <h1 style={{
          color: '#00d4aa',
          fontSize: '28px',
          fontWeight: 'bold',
          marginBottom: '20px',
          textAlign: 'center'
        }}>
          listen to what i'm listening to
        </p>
        
        <p style={{
          color: '#6b6b80',
          fontSize: '16px',
          textAlign: 'center',
          marginBottom: '30px'
        }}>
          Your personal music identity
        </p>
        
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          gap: '20px'
        }}>
          <a href="/admin" style={{
            background: '#00d4aa',
            color: '#0a0a0f',
            padding: '12px 24px',
            borderRadius: '10px',
            textDecoration: 'none',
            fontWeight: 'bold',
            transition: 'background 0.3s'
          }}:hover {
            background: '#008888'
          }>
            Admin Panel
          </a>
          <a href="/about" style={{
            color: '#f59e0b',
            textDecoration: 'none',
            transition: 'color 0.3s'
          }}:hover {
            color: '#fbbf24'
          }>
            About
          </a>
        </div>
      </div>
    </div>
  );
}