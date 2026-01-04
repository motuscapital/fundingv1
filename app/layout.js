export const metadata = {
  title: 'Motus Funding Qualifier',
  description: 'Instant Credit Analysis for Funding Readiness',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, padding: 0 }}>{children}</body>
    </html>
  )
}
