import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Sahana Speaks | Heal • Grow • Transform — Online Coaching & Live Sessions",
  description:
    "Transform chronic stress, overthinking, and emotional burnout into calm clarity and purposeful living. Join Sahana's live interactive online sessions on stress management, life clarity, and emotional healing.",
  icons: {
    icon: [{ url: "/favicon.png?v=2", type: "image/png" }],
    shortcut: [{ url: "/favicon.png?v=2", type: "image/png" }],
    apple: [{ url: "/favicon.png?v=2", type: "image/png" }],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Lora:ital,wght@0,400;0,500;0,600;0,700;1,400;1,600&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
        />
      </head>
      <body className="min-h-full flex flex-col bg-[#fdfbf7] text-[#172527] font-sans selection:bg-[#c60e46]/15 selection:text-[#084449]">
        {children}
      </body>
    </html>
  );
}
