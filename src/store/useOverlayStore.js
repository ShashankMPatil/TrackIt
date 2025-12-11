import { create } from "zustand";

export const useOverlayStore = create((set) => ({
	overlayVisible: false,
	currentTransaction: null,

	showOverlay: (transaction) =>
		set({ overlayVisible: true, currentTransaction: transaction }),

	hideOverlay: () => set({ overlayVisible: false, currentTransaction: null }),
}));
