import React from 'react';
import { AlertCircle, CheckCircle2, Info, Sparkles } from 'lucide-react';

export type ToastKind = 'info' | 'success' | 'error' | 'gold';

export interface ToastMessage {
  id: number;
  text: string;
  kind?: ToastKind;
}

export interface ToastProps {
  message: string | ToastMessage | null;
  kind?: ToastKind;
  onDismiss?: () => void;
}

export const Toast: React.FC<ToastProps> = ({ message, kind = 'info', onDismiss }) => {
  if (!message) return null;

  const text = typeof message === 'string' ? message : message.text;
  const resolvedKind = typeof message === 'string' ? kind : message.kind ?? kind;

  const Icon =
    resolvedKind === 'success'
      ? CheckCircle2
      : resolvedKind === 'error'
        ? AlertCircle
        : resolvedKind === 'gold'
          ? Sparkles
          : Info;

  return (
    <div className="toast-container" role="status" aria-live="polite">
      <div
        className={`toast-pill ${resolvedKind}`}
        onClick={onDismiss}
        role={onDismiss ? 'button' : undefined}
        tabIndex={onDismiss ? 0 : undefined}
      >
        <Icon size={15} />
        <span>{text}</span>
      </div>
    </div>
  );
};

export default Toast;
