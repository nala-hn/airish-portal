export type ToastType = "success" | "error" | "warning" | "info";

export interface ToastAction {
  label: string;
  onClick: () => void | Promise<void>;
  variant?: "primary" | "secondary" | "outline";
}

export interface ToastOptions {
  id?: string;
  type?: ToastType;
  title?: string;
  message: string;
  duration?: number; // Duration in milliseconds. 0 = persistent (no auto-dismiss)
  action?: ToastAction;
  dismissible?: boolean;
}

export interface ToastItem {
  id: string;
  type: ToastType;
  title?: string;
  message: string;
  duration: number;
  action?: ToastAction;
  dismissible: boolean;
  createdAt: number;
}
