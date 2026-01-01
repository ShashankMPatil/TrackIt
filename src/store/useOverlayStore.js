// import { create } from "zustand";

// export const useOverlayStore = create((set) => ({
// 	overlayVisible: false,
// 	currentTransaction: null,
// 	lastUpdated: 0,

// 	notifyUpdate: () => set({ lastUpdated: Date.now() }),

// 	showOverlay: (transaction) =>
// 		set({ overlayVisible: true, currentTransaction: transaction }),

// 	hideOverlay: () => set({ overlayVisible: false, currentTransaction: null }),
// 	reset: () =>
// 		set({
// 			overlayVisible: false,
// 			currentTransaction: null,
// 		}),
// }));
import { create } from "zustand";

export const useOverlayStore = create((set) => ({
	overlayVisible: false,
	currentTransaction: null,
	lastUpdated: 0,

	notifyUpdate: () => set({ lastUpdated: Date.now() }),

	showOverlay: (transaction) =>
		set({ overlayVisible: true, currentTransaction: transaction }),

	hideOverlay: () =>
		set((s) => ({
			overlayVisible: false,
			currentTransaction: null,
			lastUpdated: Date.now(), // 🔥 trigger refresh
		})),

	reset: () =>
		set({
			overlayVisible: false,
			currentTransaction: null,
			lastUpdated: Date.now(), // 🔥 also refresh after delete-all
		}),
}));
