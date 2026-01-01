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
import { deleteAllData } from "../services/DatabaseService";

const ProfileScreen = (props) => {
	const [notificationsEnabled, setNotificationsEnabled] = React.useState(true);
	const [biometricEnabled, setBiometricEnabled] = React.useState(false);
	const { showOverlay, reset } = useOverlayStore(); // delete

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
							uri: "https://ui-avatars.com/api/?name=Shashank&background=0F2E76&color=fff",
						}}
						style={styles.avatar}
					/>
					<Text style={styles.name}>Shashank</Text>
					<Text style={styles.email}>shashank@example.com</Text>
				</View>

				<View style={styles.section}>
					<Text style={styles.sectionHeader}>General</Text>
					{renderSettingItem(
						"account-balance-wallet",
						"Monthly Budget",
						"₹25,000.00"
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
												await deleteAllData();
												reset();

												Alert.alert("Deleted", "All your data has been wiped.");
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
						"Open overlay manually",
						undefined,
						() => {
							showOverlay({
								amount: 15000,
								type: "debit",
								merchant: "Laptop",
								date: new Date(new Date().getFullYear() - 1, 10, 20).getTime(),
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
