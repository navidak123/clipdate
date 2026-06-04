import "./globals.css";

export const metadata = {
  title: "Clipdate",
  description: "Drop an image or type a message; get events on your calendar.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
