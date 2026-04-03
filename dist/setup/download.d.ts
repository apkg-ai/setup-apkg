interface DownloadResult {
    dir: string;
    cacheHit: boolean;
}
export declare function downloadApkg(version: string, token: string): Promise<DownloadResult>;
export {};
