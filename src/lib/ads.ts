import { Capacitor, registerPlugin } from "@capacitor/core";

interface RazorAdsPlugin {
  showInterstitial(): Promise<void>;
  showRewarded(): Promise<{ earned: boolean }>;
  showPrivacyOptions(): Promise<void>;
}

const RazorAds = registerPlugin<RazorAdsPlugin>("RazorAds");
let rewardedInFlight = false;
export const isRewardedInFlight = () => rewardedInFlight;

export async function showInterstitial(): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;
  try { await RazorAds.showInterstitial(); } catch { /* ads never block gameplay */ }
}

export async function showRewarded(): Promise<boolean> {
  if (!Capacitor.isNativePlatform() || rewardedInFlight) return false;
  rewardedInFlight = true;
  try { return !!(await RazorAds.showRewarded()).earned; } catch { return false; }
  finally { rewardedInFlight = false; }
}

export async function showPrivacyOptions(): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;
  try { await RazorAds.showPrivacyOptions(); } catch { /* privacy form may be unavailable */ }
}
