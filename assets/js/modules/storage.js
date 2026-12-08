export function safeSetItem(key, value) {
    try {
        localStorage.setItem(key, value);
        return true;
    } catch (e) {
        if (e.name === "QuotaExceededError") {
            console.error(`Storage quota exceeded for key: ${key}`);
            return false;
        }
        return false;
    }
}

export function safeGetItem(key, defaultValue = null) {
    try {
        return localStorage.getItem(key) || defaultValue;
    } catch (e) {
        return defaultValue;
    }
}

export function safeRemoveItem(key) {
    try {
        localStorage.removeItem(key);
        return true;
    } catch (e) {
        return false;
    }
}

export function safeParseJSON(key, defaultValue = null) {
    const raw = safeGetItem(key);
    if (!raw) return defaultValue;
    try {
        const parsed = JSON.parse(raw);
        return parsed && typeof parsed === 'object' ? parsed : defaultValue;
    } catch (e) {
        return defaultValue;
    }
}