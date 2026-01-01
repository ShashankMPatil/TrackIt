import { create } from "zustand";

export const useOverlayStore = create((set) => ({
	overlayVisible: false,
	currentTransaction: null,
	lastUpdated: 0,
	smsEnabled: false, //sms newly added

	notifyUpdate: () => set({ lastUpdated: Date.now() }),

	showOverlay: (transaction) =>
		set({ overlayVisible: true, currentTransaction: transaction }),

	hideOverlay: () =>
		set((s) => ({
			overlayVisible: false,
			currentTransaction: null,
			lastUpdated: Date.now(), // 🔥 trigger refresh
		})),

	setSmsEnabled: (enabled) => set({ smsEnabled: enabled }), // sms newly added

	reset: () =>
		set({
			overlayVisible: false,
			currentTransaction: null,
			lastUpdated: Date.now(), // 🔥 also refresh after delete-all
		}),
}));
