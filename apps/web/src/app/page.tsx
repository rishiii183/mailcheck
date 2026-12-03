export default function HomePage() {
  const modules = [
    { name: 'Overview & Analytics', path: '/overview', status: 'Ready to port from public/index.html' },
    { name: 'Campaigns & Sequences', path: '/campaigns', status: 'Ready to port from public/campaigns.html' },
    { name: 'Mailboxes & Warm-up', path: '/mailboxes', status: 'Ready to port from public/mailboxes.html' },
    { name: 'Email Verifier', path: '/verifier', status: 'Ready to port from public/verifier.html' },
    { name: 'Replies Inbox', path: '/replies', status: 'Ready to port from public/replies.html' },
    { name: 'Suppression List', path: '/suppression', status: 'Ready to port from public/suppression.html' },
    { name: 'Settings', path: '/settings', status: 'Ready to port from public/settings.html' },
  ];

  return (
    <main style={{ maxWidth: 960, margin: '48px auto', padding: '0 24px' }}>
      <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 8 }}>MailCheck v2 (Next.js App Router)</h1>
      <p style={{ color: 'var(--muted)', marginBottom: 32 }}>
        Connected to Node.js Admin API via <code>/api/*</code> rewrite proxy and backed by Drizzle + PostgreSQL schema.
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16 }}>
        {modules.map((mod) => (
          <div
            key={mod.path}
            style={{
              background: 'var(--surface)',
              border: '1px solid var(--border)',
              borderRadius: 12,
              padding: 20,
            }}
          >
            <div style={{ fontWeight: 600, marginBottom: 6 }}>{mod.name}</div>
            <div style={{ fontSize: 13, color: 'var(--muted)' }}>{mod.status}</div>
          </div>
        ))}
      </div>
    </main>
  );
}
