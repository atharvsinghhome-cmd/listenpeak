// Error page for 404/500 errors
export default function Error({ statusCode }) {
  const statusCodeAsText = statusCode === 404 ? 'Not Found' : statusCode === 500 ? 'Internal Server Error' : 'Error';
  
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
        background: '#1a1a24',
        border: '1px solid #2a2a3a',
        borderRadius: '12px',
        padding: '40px',
        maxWidth: '500px',
        width: '100%',
        textAlign: 'center'
      }}>
        <h2 style={{color: '#ff5f57', marginBottom: '16px'}}>
          {statusCodeAsText}
        </h2>
        <p style={{opacity: '0.8', marginBottom: '20px'}}>
          The page you're looking for doesn't exist.
        </p>
        <a href="/" style={{
          color: '#00d4aa',
          textDecoration: 'none',
          fontWeight: 'bold'
        }}:hover {
          color: '#008888'
        }}>
          Go Home
        </a>
      </div>
    </div>
  );
}