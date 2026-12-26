const TIFFANY = "#81D8D0";

export function bootTelegram() {
  const tg = window.Telegram?.WebApp;
  if (!tg) return;
  tg.ready();
  tg.expand();
  tg.disableVerticalSwipes?.();
  tg.setHeaderColor(TIFFANY);
  tg.setBackgroundColor(TIFFANY);
  tg.setBottomBarColor?.(TIFFANY);
  tg.requestFullscreen?.();
}

export function telegramUser() {
  const u = window.Telegram?.WebApp?.initDataUnsafe?.user;
  if (!u) return null;
  return {
    id: u.id,
    username: u.username ?? "",
    name: [u.first_name, u.last_name].filter(Boolean).join(" "),
  };
}

export function telegramInitData() {
  return window.Telegram?.WebApp?.initData ?? "";
}
