/// <reference types="vite/client" />

interface TelegramWebApp {
  ready: () => void;
  expand: () => void;
  disableVerticalSwipes?: () => void;
  setHeaderColor: (color: string) => void;
  setBackgroundColor: (color: string) => void;
  setBottomBarColor?: (color: string) => void;
  requestFullscreen?: () => void;
  initData?: string;
  initDataUnsafe?: {
    user?: { id: number; username?: string; first_name?: string; last_name?: string };
  };
}

interface Window {
  Telegram?: { WebApp?: TelegramWebApp };
}
