interface CacheItem {
    data: any,
    expiry: number,
}

class appCache {
    private cache = new Map<string, CacheItem>();

    set(key: string, value: any, lifeTime: number = 3600) {
        const expiry = Date.now() + lifeTime * 1000;
        this.cache.set(key, {data: value, expiry });
    }

    get(key: string): any | null {
        const item = this.cache.get(key);

        if(!item) {
            return null;
        }

        if(Date.now() > item.expiry) {
            this.cache.delete(key);
            return null;
        }
        return item.data;
    }
}
const cache = new appCache();
export default cache;