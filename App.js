// import "react-native-reanimated";

// import React, { useEffect, useState } from "react";
// import { StatusBar } from "expo-status-bar";
// import { SafeAreaProvider } from "react-native-safe-area-context";
// import { AppNavigator } from "./src/navigation/AppNavigator";
// // import { initDatabase } from './src/services/DatabaseService';
// import {
// 	subscribeToNotifications,
// 	simulateNotification,
// } from "./src/services/NotificationService";
// import TransactionOverlay from "./src/components/TransactionOverlay";
// import { ParsedTransaction } from "./src/types";
// import { Button, View } from "react-native";

// export default function App() {
// 	const [overlayVisible, setOverlayVisible] = useState(false);
// 	const [currentTransaction, setCurrentTransaction] = useState(null);

// 	useEffect(() => {
// 		// COMMENTED OUT - Database initialization
// 		// initDatabase();

// 		// Subscribe to notifications
// 		const unsubscribe = subscribeToNotifications((transaction) => {
// 			setCurrentTransaction(transaction);
// 			setOverlayVisible(true);
// 		});

// 		return unsubscribe;
// 	}, []);

// 	// For development testing
// 	const handleSimulate = () => {
// 		simulateNotification(
// 			"Rs. 420.00 debited from a/c XX1234 to GOOGLE PAY on 01-12-25. Ref 12345678"
// 		);
// 	};

// 	return (
// 		<SafeAreaProvider>
// 			<StatusBar style="dark" />
// 			<AppNavigator />

// 			<TransactionOverlay
// 				visible={overlayVisible}
// 				transaction={currentTransaction}
// 				onClose={() => setOverlayVisible(false)}
// 				onSave={() => setOverlayVisible(false)}
// 			/>

// 			{/* Dev Trigger for testing */}
// 			{/* Remove this in production or hide behind a dev menu */}
// 			{/* <View style={{ position: 'absolute', bottom: 100, right: 20 }}>
//         <Button title="Simulate SMS" onPress={handleSimulate} />
//       </View> */}
// 		</SafeAreaProvider>
// 	);
// }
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
