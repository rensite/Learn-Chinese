/**
 * useTelegram — composable wrapping the Telegram Mini App SDK.
 * Safe to use outside Telegram (all methods are no-ops when SDK absent).
 */
export function useTelegram() {
  const tg = window.Telegram?.WebApp ?? null

  // Initialise once: tell Telegram the app is ready + go full-screen
  if (tg) {
    tg.ready()
    tg.expand()
    // Respect Telegram's colour scheme starting point
    document.documentElement.setAttribute('data-tg-theme', tg.colorScheme ?? 'dark')
  }

  // ── User ─────────────────────────────────────────────────────
  const user = tg?.initDataUnsafe?.user ?? null
  // e.g. { id, first_name, last_name, username, language_code }

  // ── Haptics ──────────────────────────────────────────────────
  const haptic = {
    /** Light tap — card flip, button press */
    tap:     () => tg?.HapticFeedback?.impactOccurred('light'),
    /** Medium — correct answer, level up */
    success: () => tg?.HapticFeedback?.notificationOccurred('success'),
    /** Wrong answer */
    error:   () => tg?.HapticFeedback?.notificationOccurred('error'),
    /** Hard / neutral */
    warning: () => tg?.HapticFeedback?.notificationOccurred('warning'),
    /** Heavy — completion, session done */
    heavy:   () => tg?.HapticFeedback?.impactOccurred('heavy'),
  }

  // ── Back Button ───────────────────────────────────────────────
  const backButton = {
    show:    () => tg?.BackButton?.show(),
    hide:    () => tg?.BackButton?.hide(),
    onClick: (fn) => tg?.BackButton?.onClick(fn),
    offClick:(fn) => tg?.BackButton?.offClick(fn),
  }

  // ── Main Button ───────────────────────────────────────────────
  const mainButton = {
    show:     ()      => tg?.MainButton?.show(),
    hide:     ()      => tg?.MainButton?.hide(),
    setText:  (text)  => tg?.MainButton?.setText(text),
    onClick:  (fn)    => tg?.MainButton?.onClick(fn),
    offClick: (fn)    => tg?.MainButton?.offClick(fn),
    setColor: (hex)   => tg?.MainButton?.setParams({ color: hex }),
    showProgress: ()  => tg?.MainButton?.showProgress(),
    hideProgress: ()  => tg?.MainButton?.hideProgress(),
  }

  // ── Misc ──────────────────────────────────────────────────────
  const close      = ()      => tg?.close()
  const isInside   = !!tg                // true when running inside Telegram
  const colorScheme = tg?.colorScheme ?? 'dark'  // 'dark' | 'light'
  const platform   = tg?.platform ?? 'unknown'   // 'ios' | 'android' | 'tdesktop' …
  const version    = tg?.version ?? '0'

  return {
    tg,
    user,
    haptic,
    backButton,
    mainButton,
    close,
    isInside,
    colorScheme,
    platform,
    version,
  }
}
