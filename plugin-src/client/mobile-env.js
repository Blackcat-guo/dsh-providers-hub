// 移动端环境检测 + 720px 断点（与 jet-hub-styles.js 逐字一致）。
// 只依赖 navigator.userAgent / window.matchMedia，零外部依赖。

/** 与 jet-hub-styles.js 的 @media (max-width: 720px) 完全一致的断点判据。 */
export const MOBILE_BREAKPOINT_PX = 720;

/** 移动端平台 token：只收平台，不收 safari/chrome/firefox 这类浏览器名。 */
const MOBILE_PLATFORM_TOKENS = [
  'android',
  'iphone',
  'ipod',
  'ipad',
  'mobile',
  'windows phone',
  'windows mobile',
  'harmonyos',
  'miui',
  'xiaomi',
  'redmi',
  'realme',
  'hmd global',
  'oneplus',
  'oppo',
  'vivo',
  'huawei',
  'ucbrowser',
];

/** 当前 UA 是否为移动端浏览器。与 src/mobile-client.ts 同口径。 */
export function isMobileUserAgent() {
  const ua = (typeof navigator !== 'undefined' && navigator.userAgent ? navigator.userAgent : '').toLowerCase();
  if (ua === '') return false;
  return MOBILE_PLATFORM_TOKENS.some((token) => ua.includes(token));
}

/** 当前视口是否窄屏（<= 720px）。与样式表断点严格一致。 */
export function isNarrowViewport() {
  if (typeof window === 'undefined') return false;
  try {
    return window.matchMedia('(max-width: ' + MOBILE_BREAKPOINT_PX + 'px)').matches;
  } catch {
    return false;
  }
}

/**
 * 是否走移动端登录分流。
 *
 * ⚠️ 只认 UA：窄屏桌面（把窗口拉小）仍应拿到桌面那种「宿主无痕窗 + 弹窗」行为，
 *    否则同一台电脑缩一下窗口就换了登录通道，排障时会误以为是随机失败。
 *    开发者工具的设备模拟会同时改 UA，故手机调试依然命中。
 */
export function shouldUseMobileLoginFlow() {
  return isMobileUserAgent();
}

/** 随 RPC 上报的客户端环境（服务端只用 UA 头判，这里是诊断与兜底）。 */
export function getClientEnvForRpc() {
  const nav = typeof navigator === 'undefined' ? undefined : navigator;
  return {
    isMobile: isMobileUserAgent(),
    isNarrow: isNarrowViewport(),
    maxTouchPoints: nav && typeof nav.maxTouchPoints === 'number' ? nav.maxTouchPoints : 0,
    ua: nav && nav.userAgent ? nav.userAgent : '',
  };
}
