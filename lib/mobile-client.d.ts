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
 * 从 User-Agent 判定是否为移动端浏览器。
 *
 * @param ua    请求头 User-Agent（可能为空串/undefined）。
 * @param hints 可选的自报字段（客户端 JS 侧的补充信号，如 { isMobile: true }）；
 *              仅在 UA 缺失时作为兜底，不覆盖 UA 的否定结论。
 */
export declare function detectMobileBrowser(ua: string | undefined | null, hints?: {
    isMobile?: boolean;
    maxTouchPoints?: number;
} | undefined): boolean;
/** 命中详情（日志用）：返回命中的平台 token 列表。 */
export declare function matchMobileTokens(ua: string | undefined | null): string[];
/**
 * 从一次 HTTP 请求构造客户端上下文。
 *
 * 只读 User-Agent，不读 cookie/referer（Jet Hub 的 RPC 没有鉴权语义，避免被
 * 当成身份来源）。任何异常都降级为「非移动端」，宁可不改行为也不要 500。
 */
export declare function clientContextFromRequest(request: unknown): RpcClientContext;
/** 常见便携设备兜底：移动端默认上下文（没有请求时使用）。 */
export declare const DESKTOP_CLIENT_CONTEXT: RpcClientContext;
//# sourceMappingURL=mobile-client.d.ts.map