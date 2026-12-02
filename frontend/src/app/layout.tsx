import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "VeriNas — Evidence-backed Web3 intelligence",
  description: "Know what is happening. Understand what is true. See the evidence."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
