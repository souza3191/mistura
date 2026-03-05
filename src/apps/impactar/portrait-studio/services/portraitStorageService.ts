import { PortraitGeneratedItem } from '../types/portraitTypes';

// Database name and version
const DB_NAME = 'ImpactarPortraitDB';
const DB_VERSION = 1;
const PORTRAIT_STORE = 'portraits';
const HISTORY_STORE = 'history';

// Initialize IndexedDB
const initDB = (): Promise<IDBDatabase> => {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, DB_VERSION);

        request.onerror = () => {
            reject(new Error('Failed to initialize portrait database'));
        };

        request.onsuccess = () => {
            resolve(request.result);
        };

        request.onupgradeneeded = (event) => {
            const db = (event.target as IDBOpenDBRequest).result;

            // Create portrait store if it doesn't exist
            if (!db.objectStoreNames.contains(PORTRAIT_STORE)) {
                const portraitStore = db.createObjectStore(PORTRAIT_STORE, { keyPath: 'id' });
                portraitStore.createIndex('timestamp', 'timestamp', { unique: false });
            }

            // Create history store if it doesn't exist
            if (!db.objectStoreNames.contains(HISTORY_STORE)) {
                const historyStore = db.createObjectStore(HISTORY_STORE, { keyPath: 'id' });
                historyStore.createIndex('timestamp', 'timestamp', { unique: false });
            }
        };
    });
};

// Save a portrait to the database
export const savePortrait = async (portrait: PortraitGeneratedItem): Promise<void> => {
    try {
        const db = await initDB();
        return new Promise((resolve, reject) => {
            const transaction = db.transaction([PORTRAIT_STORE], 'readwrite');
            const store = transaction.objectStore(PORTRAIT_STORE);

            const request = store.put(portrait);

            request.onsuccess = () => resolve();
            request.onerror = () => reject(new Error('Failed to save portrait'));
        });
    } catch (error) {
        console.error('Error saving portrait:', error);
        throw error;
    }
};

// Get all portraits from the database
export const getAllPortraits = async (): Promise<PortraitGeneratedItem[]> => {
    try {
        const db = await initDB();
        return new Promise((resolve, reject) => {
            const transaction = db.transaction([PORTRAIT_STORE], 'readonly');
            const store = transaction.objectStore(PORTRAIT_STORE);
            const index = store.index('timestamp');

            const request = index.openCursor(null, 'prev'); // Get newest first

            const portraits: PortraitGeneratedItem[] = [];

            request.onsuccess = () => {
                const cursor = request.result;
                if (cursor) {
                    portraits.push(cursor.value);
                    cursor.continue();
                } else {
                    resolve(portraits);
                }
            };

            request.onerror = () => reject(new Error('Failed to get portraits'));
        });
    } catch (error) {
        console.error('Error getting portraits:', error);
        throw error;
    }
};

// Delete a portrait from the database
export const deletePortrait = async (id: string): Promise<void> => {
    try {
        const db = await initDB();
        return new Promise((resolve, reject) => {
            const transaction = db.transaction([PORTRAIT_STORE], 'readwrite');
            const store = transaction.objectStore(PORTRAIT_STORE);

            const request = store.delete(id);

            request.onsuccess = () => resolve();
            request.onerror = () => reject(new Error('Failed to delete portrait'));
        });
    } catch (error) {
        console.error('Error deleting portrait:', error);
        throw error;
    }
};

// Clear all portraits from the database
export const clearAllPortraits = async (): Promise<void> => {
    try {
        const db = await initDB();
        return new Promise((resolve, reject) => {
            const transaction = db.transaction([PORTRAIT_STORE], 'readwrite');
            const store = transaction.objectStore(PORTRAIT_STORE);

            const request = store.clear();

            request.onsuccess = () => resolve();
            request.onerror = () => reject(new Error('Failed to clear portraits'));
        });
    } catch (error) {
        console.error('Error clearing portraits:', error);
        throw error;
    }
};

// Save a portrait to history
export const savePortraitToHistory = async (portrait: PortraitGeneratedItem): Promise<void> => {
    try {
        const db = await initDB();
        return new Promise((resolve, reject) => {
            const transaction = db.transaction([HISTORY_STORE], 'readwrite');
            const store = transaction.objectStore(HISTORY_STORE);

            const request = store.put(portrait);

            request.onsuccess = () => resolve();
            request.onerror = () => reject(new Error('Failed to save portrait to history'));
        });
    } catch (error) {
        console.error('Error saving portrait to history:', error);
        throw error;
    }
};

// Get all portraits from history
export const getPortraitHistory = async (): Promise<PortraitGeneratedItem[]> => {
    try {
        const db = await initDB();
        return new Promise((resolve, reject) => {
            const transaction = db.transaction([HISTORY_STORE], 'readonly');
            const store = transaction.objectStore(HISTORY_STORE);
            const index = store.index('timestamp');

            const request = index.openCursor(null, 'prev'); // Get newest first

            const portraits: PortraitGeneratedItem[] = [];

            request.onsuccess = () => {
                const cursor = request.result;
                if (cursor) {
                    portraits.push(cursor.value);
                    cursor.continue();
                } else {
                    resolve(portraits);
                }
            };

            request.onerror = () => reject(new Error('Failed to get portrait history'));
        });
    } catch (error) {
        console.error('Error getting portrait history:', error);
        throw error;
    }
};

// Clear portrait history
export const clearPortraitHistory = async (): Promise<void> => {
    try {
        const db = await initDB();
        return new Promise((resolve, reject) => {
            const transaction = db.transaction([HISTORY_STORE], 'readwrite');
            const store = transaction.objectStore(HISTORY_STORE);

            const request = store.clear();

            request.onsuccess = () => resolve();
            request.onerror = () => reject(new Error('Failed to clear portrait history'));
        });
    } catch (error) {
        console.error('Error clearing portrait history:', error);
        throw error;
    }
};