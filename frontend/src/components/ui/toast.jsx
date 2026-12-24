import { Toaster as Sonner, toast } from "sonner";
import { useTheme } from "@/context/ThemeContext";

export function addToast({ title, description, color }) {
  const show = { success: toast.success, danger: toast.error, warning: toast.warning }[color] || toast;
  show(title, { description });
}

export function Toaster() {
  const { isDark } = useTheme();
  return <Sonner position="top-right" theme={isDark ? "dark" : "light"} richColors closeButton />;
}
