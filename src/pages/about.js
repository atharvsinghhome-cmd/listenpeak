// LISTEN PEAK - About Page
export default function About() {
  return (
    <div style={{
      minHeight: '100vh',
      background: '#0a0a0f',
      color: '#e8e8ec',
      fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      padding: '40px'
    }}>
      <div style={{maxWidth: '800px', margin: '0 auto'}}>
        <h1 style={{color: '#00d4aa', marginBottom: '20px'}}>
          About LISTEN PEAK
        </h1>
        <p style={{marginBottom: '20px'}}>
          A personal music website showing what you listen to across platforms.
        </p>
        <p style={{opacity: '0.8'}}>
          Built with Next.js, TypeScript, and Tailwind CSS.
        </p>
      </div>
    </div>
  );
}