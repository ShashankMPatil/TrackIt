import React, { useState, useEffect } from "react";
import { initDatabase } from "./src/services/DatabaseService";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AppNavigator } from "./src/navigation/AppNavigator";
import TransactionOverlay from "./src/components/TransactionOverlay";
import { useOverlayStore } from "./src/store/useOverlayStore";
export default function App() {
	const { overlayVisible, currentTransaction, hideOverlay } = useOverlayStore();
	useEffect(() => {
		initDatabase();
	}, []);
	return (
		<SafeAreaProvider>
			<AppNavigator />

			<TransactionOverlay
				visible={overlayVisible}
				transaction={currentTransaction}
				onClose={hideOverlay}
				onSave={() => {
					hideOverlay();
				}}
			/>
		</SafeAreaProvider>
	);
}
