import {useSyncExternalStore, useEffect} from "react";
import {languages, languageNames, resolveLanguage, translate, translateMessage, formatTranslation, type Language} from "./localization-catalog";
type Preference = Language | "auto";
const KEY = "razor-language-v1";
function readPreference(): Preference {
  try { const value = globalThis.localStorage?.getItem(KEY); if (value === "auto" || languages.includes(value as Language)) return value as Preference; } catch { /* private browsing */ }
  return "auto";
}
let preference = readPreference();
const listeners = new Set<() => void>();
function subscribe(listener: () => void) { listeners.add(listener); return () => { listeners.delete(listener); }; }
function notify() { for (const listener of listeners) listener(); }
export function activeLanguage(): Language { return preference === "auto" ? resolveLanguage(globalThis.navigator?.language || "en") : preference; }
export function t(key: string): string { return translateMessage(activeLanguage(), key); }
export function tf(key: string, values: Record<string,string|number>): string { return formatTranslation(activeLanguage(),key,values); }
export function setLanguage(value: Preference) {
  if (value !== "auto" && !languages.includes(value)) return;
  preference = value;
  try { globalThis.localStorage?.setItem(KEY,value); } catch { /* in-memory preference still works */ }
  notify();
}
export function useLanguage() {
  const language = useSyncExternalStore(subscribe, activeLanguage, () => "en" as Language);
  useEffect(() => { document.documentElement.lang = language === "zh" ? "zh-Hans" : language; },[language]);
  useEffect(() => { window.addEventListener("languagechange",notify); return () => window.removeEventListener("languagechange",notify); },[]);
  return language;
}
export function LanguageSelector() {
  useSyncExternalStore(subscribe, () => preference, () => "auto" as Preference);
  const language = useSyncExternalStore(subscribe, activeLanguage, () => "en" as Language);
  return <label className="mb-3 mt-3 block text-sm text-mute">{translate(language,"Language")}
    <select data-testid="language-selector" aria-label={translate(language,"Language")} value={preference} onChange={event=>setLanguage(event.target.value as Preference)} className="mt-1 min-h-11 w-full rounded-md border border-line bg-ink px-3 text-paper">
      <option value="auto">{translate(language,"Device language")}</option>
      {languages.map(code=><option key={code} value={code} lang={code}>{languageNames[code]}</option>)}
    </select>
  </label>;
}
export function localizedMoney(value: number): string {
  const v=Math.round(value);
  return (v<0?"-":"")+"$"+new Intl.NumberFormat(activeLanguage(),{maximumFractionDigits:0}).format(Math.abs(v));
}
