import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'MailCheck — Cold Email, Verification & Warm-up',
  description: 'Self-hosted email verification, campaigns, tracking, and mailbox warm-up.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body>{children}</body>
    </html>
  );
}
