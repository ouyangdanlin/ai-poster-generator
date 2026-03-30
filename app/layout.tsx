import "./globals.css";
import type { Metadata } from "next";
export const metadata: Metadata = {
title: "AI Poster Generator",
description: "Generate English poster copy and AI poster images",
};
export default function RootLayout({
children,
}: Readonly<{
children: React.ReactNode;
}>) {
return (
<html lang="en">
<body>{children}</body>
</html>
);
}

