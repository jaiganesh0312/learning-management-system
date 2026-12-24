"use client";

import { HeroUIProvider, ToastProvider } from "@heroui/react";
import { AuthProvider } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";

export function Providers({ children }) {
  return (
    <ThemeProvider>
    <HeroUIProvider labelPlacement="outside">
      <AuthProvider>
      <ToastProvider placement="top-right" />
      {children}
    </AuthProvider>
    </HeroUIProvider>
    </ThemeProvider>
  );
}
