import AsyncStorage from "@react-native-async-storage/async-storage";
import { deleteAllData } from "./DatabaseService";

export const getUserProfile = async () => {
	try {
		const userProfile = await AsyncStorage.getItem("userProfile");
		if (userProfile) {
			return JSON.parse(userProfile);
		}
		return null;
	} catch (error) {
		console.error("Error getting user profile:", error);
		return null;
	}
};

export const updateUserProfile = async (profileData) => {
	try {
		await AsyncStorage.setItem("userProfile", JSON.stringify(profileData));
		return true;
	} catch (error) {
		console.error("Error updating user profile:", error);
		return false;
	}
};

export const clearUserProfile = async () => {
	try {
		await AsyncStorage.removeItem("userProfile");
		await AsyncStorage.removeItem("isFirstRun");
		return true;
	} catch (error) {
		console.error("Error clearing user profile:", error);
		return false;
	}
};

export const resetApp = async () => {
	try {
		await clearUserProfile(); // Clears AsyncStorage (user profile & balance)
		await deleteAllData();    // Clears SQLite (transactions & categories)
		return true;
	} catch (error) {
		console.error("Error resetting app:", error);
		return false;
	}
};

// Force clear for development/testing
export const forceResetForOnboarding = async () => {
	try {
		await AsyncStorage.multiRemove(['userProfile', 'isFirstRun']);
		await deleteAllData();
		return true;
	} catch (error) {
		console.error("Error force resetting:", error);
		return false;
	}
};