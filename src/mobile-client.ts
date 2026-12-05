// src/mobile-client.ts
//
// 客户端环境识别（移动端浏览器）。
//
// 背景：Jet Hub 的登录链路默认假设客户端所在的那台机器上「能 spawn 一个桌面
// Chromium」（无痕窗登录）并且客户端自己也「能开一个新窗口」（window.open 弹窗）。
// 在手机上浏览器打开同一个设置页时，这两条都不成立：服务端没有可执行文件，客户端
// 弹窗会被移动浏览器拦掉或塞进新标签。所以服务端必须先知道「这次请求来自手机
// 浏览器」，才能把内置窗口登录降级成「返回真实 loginUrl 让系统浏览器打开」。
//
// 判据只来自请求头 User-Agent（`connection.fetch.register` 的 handler 拿得到），
// 本模块保持零依赖、纯函数，便于单测。

/** 一次 RPC 请求携带的客户端上下文。 */
export interface RpcClientContext {
  /** 是否判定为移动端浏览器（手机/平板）。 */
  mobile: boolean;
  /** 原始 User-Agent（只用于日志与诊断，不落盘到凭据/配置）。 */
  ua: string;
  /** 判定命中的平台标记，便于日志定位；未命中为空数组。 */
  matched: string[];
}

/**
 * 平台标记：只有这些才是「移动端平台」的证据。
 *
 * ⚠️ 绝不能把 safari / chrome / firefox / opera 这类**浏览器名**放进来：
 * 桌面 Chrome、桌面 Safari 的 UA 里同样有它们，一放就把所有桌面用户误判成手机。
 * 这里只收「桌面浏览器不会出现」的 token。
 */
const MOBILE_PLATFORM_TOKENS: readonly string[] = [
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
]

/**
 * 桌面专用 token：命中即直接判为非移动端，即使同时出现 mobile 之类的模糊词。
 * 用于兜住少数「平板模式」的桌面 UA（如 Windows 上的 X11 风格 UA）。
 */
const DESKTOP_PLATFORM_TOKENS: readonly string[] = [
  'windows nt 10.0',
  'windows nt 6.',
  'macintosh',
  'x11; linux x86_64',
]

/**
 * 从 User-Agent 判定是否为移动端浏览器。
 *
 * @param ua    请求头 User-Agent（可能为空串/undefined）。
 * @param hints 可选的自报字段（客户端 JS 侧的补充信号，如 { isMobile: true }）；
 *              仅在 UA 缺失时作为兜底，不覆盖 UA 的否定结论。
 */
export function detectMobileBrowser(
  ua: string | undefined | null,
  hints?: { isMobile?: boolean; maxTouchPoints?: number } | undefined,
): boolean {
  const raw = typeof ua === 'string' ? ua.trim() : '';
  if (raw === '') return hints?.isMobile === true;

  const lower = raw.toLowerCase();
  // 桌面 token 优先：避免「平板模式」UA 里的 mobile 字样误判。
  if (DESKTOP_PLATFORM_TOKENS.some((token) => lower.includes(token))) {
    // 但 Android 平板 + 桌面模式 UA 仍可能带 android，交给下面的命中表处理。
    if (!MOBILE_PLATFORM_TOKENS.some((token) => lower.includes(token))) return false;
  }

  if (hints?.isMobile === true) return true;
  return MOBILE_PLATFORM_TOKENS.some((token) => lower.includes(token));
}

/** 命中详情（日志用）：返回命中的平台 token 列表。 */
export function matchMobileTokens(ua: string | undefined | null): string[] {
  const raw = typeof ua === 'string' ? ua.trim().toLowerCase() : '';
  if (raw === '') return [];
  return MOBILE_PLATFORM_TOKENS.filter((token) => raw.includes(token));
}

/**
 * 从一次 HTTP 请求构造客户端上下文。
 *
 * 只读 User-Agent，不读 cookie/referer（Jet Hub 的 RPC 没有鉴权语义，避免被
 * 当成身份来源）。任何异常都降级为「非移动端」，宁可不改行为也不要 500。
 */
export function clientContextFromRequest(request: unknown): RpcClientContext {
  let ua = '';
  try {
    const headers = (request as { headers?: { get?: (name: string) => string | null } })?.headers;
    const value = typeof headers?.get === 'function' ? headers.get('user-agent') : undefined;
    ua = typeof value === 'string' ? value : '';
  } catch {
    ua = '';
  }
  return { mobile: detectMobileBrowser(ua), ua, matched: matchMobileTokens(ua) };
}

/** 常见便携设备兜底：移动端默认上下文（没有请求时使用）。 */
export const DESKTOP_CLIENT_CONTEXT: RpcClientContext = { mobile: false, ua: '', matched: [] };
