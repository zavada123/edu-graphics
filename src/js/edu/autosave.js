/**
 * EduProstir: free drawing is kept in this browser (IndexedDB), so a reload or a closed tab does not lose it.
 * Lessons with a task start from their own picture every time and keep nothing.
 *
 * Nothing leaves the browser. If the storage is blocked (private mode, a full disk), the trainer works as before.
 */

const DB_NAME = 'edu-graphics';
const STORE = 'drafts';
const SAVE_DELAY_MS = 1200;

function open_db() {
	return new Promise((resolve, reject) => {
		const request = indexedDB.open(DB_NAME, 1);
		request.onupgradeneeded = () => request.result.createObjectStore(STORE);
		request.onsuccess = () => resolve(request.result);
		request.onerror = () => reject(request.error);
	});
}

async function run(mode, work) {
	const db = await open_db();
	try {
		return await new Promise((resolve, reject) => {
			const tx = db.transaction(STORE, mode);
			const request = work(tx.objectStore(STORE));
			tx.oncomplete = () => resolve(request.result);
			tx.onerror = () => reject(tx.error);
			tx.onabort = () => reject(tx.error);
		});
	} finally {
		db.close();
	}
}

/** The saved drawing of this free lesson, or null. */
export async function load_draft(key) {
	try {
		const value = await run('readonly', (store) => store.get(key));
		return typeof value === 'string' ? value : null;
	} catch {
		return null;
	}
}

export async function clear_draft(key) {
	try {
		await run('readwrite', (store) => store.delete(key));
	} catch {
		// Storage is blocked: there is nothing to clear.
	}
}

/**
 * @param {string} key
 * @param {() => string} read the drawing as text
 * @returns {() => void} call it after every change; the save waits until the student stops for a moment
 */
export function keep_draft(key, read) {
	let timer = 0;
	const save = async () => {
		try {
			await run('readwrite', (store) => store.put(read(), key));
		} catch {
			// Private mode or a full disk: the drawing stays only on this page.
		}
	};
	window.addEventListener('pagehide', () => {
		if (timer) save();
	});
	return () => {
		clearTimeout(timer);
		timer = setTimeout(() => {
			timer = 0;
			save();
		}, SAVE_DELAY_MS);
	};
}
