import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'VirtualFit: Spatial Try-On',
  description:
    'Spatial 3D clothing experience featuring VirtualFit, Try the Look Runway, Maison Edit, Perlé, HINA, BUNTO°, Offcut, Maison Verrel, Maison Vell, and VESTRA.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#ffffff',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://images.higgs.ai" />
        <link
          href="https://fonts.googleapis.com/css2?family=Anton&family=Bodoni+Moda:ital,wght@0,500;0,600;1,500&family=Cormorant+Garamond:wght@500&family=Instrument+Serif:ital@1&family=Inter:wght@200;300;400;500;600;700;800;900&family=Michroma&family=UnifrakturMaguntia&display=swap"
          rel="stylesheet"
        />
        <link
          rel="preload"
          as="image"
          href="https://reel-ref-try-the-look.vercel.app/assets/model-1-640.webp"
          fetchPriority="high"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
