import "./globals.css";

export const metadata = {
  title: "AI To-Do + Calendar",
  description: "AI-powered to-do and calendar management app",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        {children}
      </body>
    </html>
  );
}
