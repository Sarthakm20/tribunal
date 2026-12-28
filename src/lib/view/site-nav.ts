/**
 * The top bar's "The Tribunal" and "Skip to the case" act on the home page.
 * On the home page they send an event, because a link to the page you are on
 * does not reset it. From another page, a skip is left in session storage
 * for the home page to pick up once it opens.
 */
export const HOME_EVENT = "tribunal:home";
export const SKIP_EVENT = "tribunal:skip";
const SKIP_KEY = "tribunal-skip-to-case";

export function requestSkip(): void {
  try {
    window.sessionStorage.setItem(SKIP_KEY, "1");
  } catch {
    // Storage can be off; the page then opens on the title screen.
  }
}

/** True once if a skip was asked for from another page; clears the request. */
export function takeSkipRequest(): boolean {
  try {
    const asked = window.sessionStorage.getItem(SKIP_KEY) === "1";
    window.sessionStorage.removeItem(SKIP_KEY);
    return asked;
  } catch {
    return false;
  }
}
