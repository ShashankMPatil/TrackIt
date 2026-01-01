import React from "react";
import {
	View,
	Text,
	StyleSheet,
	ScrollView,
	TouchableOpacity,
	Image,
	Switch,
	Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialIcons } from "@expo/vector-icons";
import { Colors } from "../constants/Colors";
import { simulateNotification } from "../services/NotificationService";
import { hexToRgba } from "../utils/hexToRgba";
import { useOverlayStore } from "../store/useOverlayStore"; // delete
import { resetApp } from "../services/UserService";
import { getUserProfile } from "../services/UserService";
import { smsService } from "../services/SmsService"; // sms newly added

const ProfileScreen = (props) => {
	const [notificationsEnabled, setNotificationsEnabled] = React.useState(true);
	const [biometricEnabled, setBiometricEnabled] = React.useState(false);
	const [userProfile, setUserProfile] = React.useState({ userName: "User", email: "", bankBalance: "0" });
	const { showOverlay, reset } = useOverlayStore(); // delete

	React.useEffect(() => {
		const loadUserProfile = async () => {
			const profile = await getUserProfile();
			if (profile) {
				setUserProfile(profile);
			}
		};
		loadUserProfile();
	}, []);

	const renderSettingItem = (
		icon,
		title,
		subtitle,
		trailing,
		onPress,
		color = Colors.primary
	) => (
		<TouchableOpacity
			style={styles.settingItem}
			onPress={onPress}
			disabled={onPress ? false : true}>
			<View
				style={[
					styles.iconContainer,
					{ backgroundColor: hexToRgba(color, 0.15) },
				]}>
				<MaterialIcons name={icon} size={24} color={color} />
			</View>
			<View style={styles.settingText}>
				<Text style={styles.settingTitle}>{title}</Text>
				{subtitle && <Text style={styles.settingSubtitle}>{subtitle}</Text>}
			</View>
			{trailing || (
				<MaterialIcons
					name="chevron-right"
					size={24}
					color={Colors.textSecondary}
				/>
			)}
		</TouchableOpacity>
	);

	return (
		<SafeAreaView style={styles.container}>
			<ScrollView contentContainerStyle={styles.scrollContent}>
				<View style={styles.header}>
					<Image
						source={{
							uri: `https://ui-avatars.com/api/?name=${encodeURIComponent(userProfile.userName)}&background=0F2E76&color=fff`,
						}}
						style={styles.avatar}
					/>
				<Text style={styles.name}>{userProfile.userName}</Text>
				<Text style={styles.email}>{userProfile.email}</Text>
				</View>

				<View style={styles.section}>
					<Text style={styles.sectionHeader}>General</Text>
					{renderSettingItem(
						"account-balance-wallet",
						"Bank Balance",
						`₹${parseFloat(userProfile.bankBalance || 0).toFixed(2)}`
					)}
					{renderSettingItem(
						"delete",
						"Delete All Data",
						"Irreversible action",
						undefined,
						() => {
							Alert.alert(
								"Delete Data",
								"Are you sure? This cannot be undone.",
								[
									{ text: "Cancel", style: "cancel" },
									{
										text: "Delete",
										style: "destructive",
										onPress: async () => {
											try {
												const success = await resetApp();
												if (success) {
													reset();
													Alert.alert("Deleted", "All your data and balance have been wiped.");
												} else {
													Alert.alert("Error", "Failed to delete data.");
												}
											} catch (err) {
												console.error(err);
												Alert.alert("Error", "Failed to delete data.");
											}
										},
									},
								]
							);
						},
						Colors.expense
					)}
					{renderSettingItem("logout", "Log Out")}
				</View>

				<View style={styles.section}>
					<Text style={styles.sectionHeader}>Developer</Text>
					{renderSettingItem(
						"refresh",
						"Reset to Onboarding",
						"Clear all data and show onboarding",
						undefined,
						async () => {
							Alert.alert(
								"Reset App",
								"This will clear all data and restart onboarding. Continue?",
								[
									{ text: "Cancel", style: "cancel" },
									{
										text: "Reset",
										style: "destructive",
										onPress: async () => {
											try {
												const success = await resetApp();
												if (success) {
													reset();
													Alert.alert("Reset Complete", "App will restart with onboarding.", [
														{
															text: "OK",
															onPress: () => {
																// Force app reload to trigger onboarding
																require('react-native').DevSettings.reload();
															}
														}
													]);
												}
											} catch (err) {
												console.error(err);
												Alert.alert("Error", "Failed to reset app.");
											}
										}
									}
								]
							);
						},
						Colors.expense
					)}
					{renderSettingItem(
						"sms",
						"Test SMS Reading",
						"Read recent bank SMS messages",
						undefined,
						async () => {
							try {
								const transactions = await smsService.readRecentSMS(5);
								if (transactions.length > 0) {
									Alert.alert(
										"SMS Transactions Found",
										`Found ${transactions.length} transaction(s). First one: ₹${transactions[0].amount} to ${transactions[0].merchant}`,
										[
											{ text: "OK" },
											{
												text: "Show First",
												onPress: () => showOverlay(transactions[0])
											}
										]
									);
								} else {
									Alert.alert("No Transactions", "No bank/UPI SMS found in recent messages.");
								}
							} catch (error) {
								Alert.alert("Error", "Failed to read SMS: " + error.message);
							}
						},
						Colors.secondary
					)}
					{renderSettingItem(
						"notifications",
						"Enable SMS Detection",
						"Auto-detect transactions from SMS",
						undefined,
						async () => {
							const enabled = await smsService.startListening();
							if (enabled) {
								Alert.alert("SMS Detection", "SMS transaction detection is now enabled!");
							} else {
								Alert.alert("Permission Required", "Please grant SMS permissions to enable auto-detection.");
							}
						},
						Colors.primary
					)}
					{renderSettingItem(
						"bug-report",
						"Simulate Notification",
						"Trigger a fake UPI debit",
						undefined,
						() => {
							simulateNotification(
								"Rs. 420.00 debited from a/c XX1234 to GOOGLE PAY on 01-12-25. Ref 12345678"
							);
							Alert.alert(
								"Simulated",
								"Notification triggered! Check the overlay."
							);
						},
						Colors.secondary
					)}
					{renderSettingItem(
						"bug-report",
						"Show Overlay (Test)",
						"Open random overlay for testing",
						undefined,
						() => {
							// Generate random amount between 50 and 5000
							const randomAmount = Math.floor(Math.random() * (5000 - 50 + 1)) + 50;
							
							// Generate random date within this month (January 2026)
							const currentYear = 2026;
							const currentMonth = 0; // January is 0
							const randomDay = Math.floor(Math.random() * 31) + 1; // 1-31
							const randomDate = new Date(currentYear, currentMonth, randomDay);
							
							// Random merchants for testing
							const merchants = [
								"Starbucks Coffee",
								"McDonald's",
								"Amazon Pay",
								"Uber Ride",
								"Metro Card",
								"Zomato Order",
								"Swiggy Food",
								"Big Bazaar",
								"Reliance Fresh",
								"BookMyShow",
								"Netflix Payment",
								"Spotify Premium",
								"Flipkart Shopping",
								"Myntra Fashion",
								"Petrol Pump",
								"Medical Store",
								"Electricity Bill",
								"Mobile Recharge"
							];
							
							const randomMerchant = merchants[Math.floor(Math.random() * merchants.length)];
							
							showOverlay({
								amount: randomAmount,
								type: "debit",
								merchant: randomMerchant,
								date: randomDate.getTime(),
							});
						},
						Colors.primary
					)}
				</View>

				<View style={styles.footer}>
					<Text style={styles.footerText}>
						TrackIt v0.1 • Side project build
					</Text>
				</View>
			</ScrollView>
		</SafeAreaView>
	);
};

const styles = StyleSheet.create({
	container: {
		flex: 1,
		backgroundColor: Colors.background,
	},
	scrollContent: {
		padding: 20,
	},
	header: {
		alignItems: "center",
		marginBottom: 32,
	},
	avatar: {
		width: 80,
		height: 80,
		borderRadius: 40,
		marginBottom: 16,
	},
	name: {
		fontSize: 24,
		fontWeight: "bold",
		color: Colors.text,
		marginBottom: 4,
	},
	email: {
		fontSize: 14,
		color: Colors.textSecondary,
	},
	section: {
		marginBottom: 24,
		backgroundColor: Colors.white,
		borderRadius: 16,
		padding: 16,
		elevation: 1,
		shadowColor: "#000",
		shadowOffset: { width: 0, height: 1 },
		shadowOpacity: 0.05,
		shadowRadius: 2,
	},
	sectionHeader: {
		fontSize: 14,
		fontWeight: "600",
		color: Colors.textSecondary,
		marginBottom: 16,
		textTransform: "uppercase",
		letterSpacing: 1,
	},
	settingItem: {
		flexDirection: "row",
		alignItems: "center",
		marginBottom: 20,
	},
	iconContainer: {
		width: 40,
		height: 40,
		borderRadius: 12,
		justifyContent: "center",
		alignItems: "center",
		marginRight: 16,
	},
	settingText: {
		flex: 1,
	},
	settingTitle: {
		fontSize: 16,
		fontWeight: "500",
		color: Colors.text,
		marginBottom: 2,
	},
	settingSubtitle: {
		fontSize: 12,
		color: Colors.textSecondary,
	},
	footer: {
		alignItems: "center",
		marginTop: 20,
		marginBottom: 40,
	},
	footerText: {
		fontSize: 12,
		color: Colors.textSecondary,
	},
});

export default ProfileScreen;
