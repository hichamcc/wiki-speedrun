import './globals.css'

export const metadata = {
  title: 'Wiki Speedrun Game',
  description: 'Navigate from one Wikipedia article to another as fast as you can!',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
