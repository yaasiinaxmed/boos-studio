import "@fontsource-variable/inter";
import "./globals.css";
export const viewport = { themeColor: "#2463e9" };
export const metadata = {
  icons: { apple: "/boos-180.png" },
  appleWebApp: { capable: true, title: "Boos Studio" },
  title: "Boos Studio | Land & House Design",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
