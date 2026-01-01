import React, { useState, useEffect } from "react";
import { initDatabase } from "./src/services/DatabaseService";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AppNavigator } from "./src/navigation/AppNavigator";
import TransactionOverlay from "./src/components/TransactionOverlay";
import OnboardingScreen from "./src/screens/OnboardingScreen";
import { useOverlayStore } from "./src/store/useOverlayStore";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { smsService } from "./src/services/SmsService";

export default function App() {
	const { overlayVisible, currentTransaction, hideOverlay, showOverlay, setSmsEnabled } = useOverlayStore();
	const [isFirstRun, setIsFirstRun] = useState(null);

	useEffect(() => {
		const initialize = async () => {
			try {
				await initDatabase();
				const firstRunFlag = await AsyncStorage.getItem("isFirstRun");
				setIsFirstRun(firstRunFlag === null); // First run if no flag exists

				// Initialize SMS service for transaction detection
				if (firstRunFlag !== null) { // Only for non-first-run users
					const smsEnabled = await smsService.startListening();
					setSmsEnabled(smsEnabled);

					// Add SMS listener for auto-overlay
					smsService.addListener((transaction) => {
						console.log('Auto-showing overlay for SMS transaction:', transaction);
						showOverlay(transaction);
					});
				}
			} catch (error) {
				console.error("Error during initialization:", error);
				setIsFirstRun(false); // Fallback to skip onboarding if there's an error
			}
		};
		
		initialize();

		// Cleanup SMS listener when app unmounts
		return () => {
			smsService.stopListening();
		};
	}, []);

	const handleOnboardingComplete = async () => {
		setIsFirstRun(false);
		
		// Start SMS service after onboarding
		const smsEnabled = await smsService.startListening();
		setSmsEnabled(smsEnabled);

		// Add SMS listener
		smsService.addListener((transaction) => {
			console.log('Auto-showing overlay for SMS transaction:', transaction);
			showOverlay(transaction);
		});
	};

	// Show loading until we determine if it's first run
	if (isFirstRun === null) {
		return null; // You could add a splash screen component here
	}

	// Show onboarding for first-time users
	if (isFirstRun) {
		return (
			<SafeAreaProvider>
				<OnboardingScreen onComplete={handleOnboardingComplete} />
			</SafeAreaProvider>
		);
	}

	// Show main app for returning users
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
