import React, { useState } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AppNavigator } from "./src/navigation/AppNavigator";
import TransactionOverlay from "./src/components/TransactionOverlay";
import { useOverlayStore } from "./src/store/useOverlayStore";
export default function App() {
	const { overlayVisible, currentTransaction, hideOverlay } = useOverlayStore();

	return (
		<SafeAreaProvider>
			<AppNavigator />

			<TransactionOverlay
				visible={overlayVisible}
				transaction={currentTransaction}
				onClose={hideOverlay}
				onSave={hideOverlay}
			/>
		</SafeAreaProvider>
	);
}
