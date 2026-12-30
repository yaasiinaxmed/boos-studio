import "@fontsource-variable/inter";
import "./globals.css";
export const metadata = { title: "Boos Studio | Land & House Design" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
