import './globals.css';

export const metadata = {
  title: 'HH Goa 2026 Frame / ID Card Generator',
  description: 'Upload a photo, generate a themed frame or builder card, download it, and share to X.'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
