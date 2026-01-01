import React, { useState } from "react";
import {
	View,
	Text,
	StyleSheet,
	TextInput,
	TouchableOpacity,
	KeyboardAvoidingView,
	Platform,
	Alert,
	StatusBar,
	ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialIcons } from "@expo/vector-icons";
import { Colors } from "../constants/Colors";
import AsyncStorage from "@react-native-async-storage/async-storage";

const OnboardingScreen = ({ onComplete }) => {
	const [formData, setFormData] = useState({
		userName: "",
		email: "",
		bankBalance: "",
	});

	const [errors, setErrors] = useState({});

	const validateForm = () => {
		const newErrors = {};

		if (!formData.userName.trim()) {
			newErrors.userName = "Name is required";
		}

		if (!formData.email.trim()) {
			newErrors.email = "Email is required";
		} else if (!/\S+@\S+\.\S+/.test(formData.email)) {
			newErrors.email = "Please enter a valid email";
		}

		if (!formData.bankBalance.trim()) {
			newErrors.bankBalance = "Bank balance is required";
		} else if (isNaN(parseFloat(formData.bankBalance))) {
			newErrors.bankBalance = "Please enter a valid amount";
		}

		setErrors(newErrors);
		return Object.keys(newErrors).length === 0;
	};

	const handleSubmit = async () => {
		if (!validateForm()) {
			return;
		}

		try {
			// Store user data
			await AsyncStorage.setItem("userProfile", JSON.stringify(formData));
			await AsyncStorage.setItem("isFirstRun", "false");
			
			Alert.alert(
				"Welcome to TrackIt! 🎉",
				"Your profile has been set up successfully.",
				[
					{
						text: "Get Started",
						onPress: onComplete,
					},
				]
			);
		} catch (error) {
			console.error("Error saving user data:", error);
			Alert.alert("Error", "Failed to save your information. Please try again.");
		}
	};

	const renderInput = (
		field,
		label,
		placeholder,
		icon,
		keyboardType = "default"
	) => (
		<View style={styles.inputContainer}>
			<Text style={styles.label}>{label}</Text>
			<View style={[styles.inputWrapper, errors[field] && styles.inputError]}>
				<MaterialIcons
					name={icon}
					size={24}
					color={errors[field] ? Colors.expense : Colors.primary}
					style={styles.inputIcon}
				/>
				<TextInput
					style={styles.input}
					placeholder={placeholder}
					placeholderTextColor={Colors.textSecondary}
					value={formData[field]}
					onChangeText={(value) => {
						setFormData({ ...formData, [field]: value });
						if (errors[field]) {
							setErrors({ ...errors, [field]: null });
						}
					}}
					keyboardType={keyboardType}
					autoCapitalize={field === "email" ? "none" : "words"}
				/>
			</View>
			{errors[field] && <Text style={styles.errorText}>{errors[field]}</Text>}
		</View>
	);

	return (
		<SafeAreaView style={styles.container}>
			<StatusBar barStyle="light-content" backgroundColor={Colors.primary} />
			<KeyboardAvoidingView
				behavior={Platform.OS === "ios" ? "padding" : "height"}
				style={styles.keyboardView}>
				
				{/* Header */}
				<View style={styles.header}>
					<View style={styles.iconContainer}>
						<MaterialIcons name="account-balance-wallet" size={48} color={Colors.white} />
					</View>
					<Text style={styles.title}>Welcome to TrackIt</Text>
					<Text style={styles.subtitle}>
						Let's get you set up with your financial profile
					</Text>
				</View>

				{/* Form Container with ScrollView */}
				<View style={styles.formContainer}>
					<ScrollView 
						style={styles.formScrollView}
						contentContainerStyle={styles.formScrollContent}
						keyboardShouldPersistTaps="handled"
						showsVerticalScrollIndicator={false}>
						
						<Text style={styles.formTitle}>Tell us about yourself</Text>
						
						{renderInput(
							"userName",
							"Your Name",
							"Enter your full name",
							"person"
						)}

						{renderInput(
							"email",
							"Email Address",
							"Enter your email address",
							"email",
							"email-address"
						)}

						{renderInput(
							"bankBalance",
							"Current Bank Balance",
							"Enter your current balance",
							"account-balance",
							"numeric"
						)}

						{/* Submit Button */}
						<TouchableOpacity
							style={[
								styles.submitButton,
								(!formData.userName || !formData.email || !formData.bankBalance) &&
									styles.submitButtonDisabled,
							]}
							onPress={handleSubmit}
							disabled={!formData.userName || !formData.email || !formData.bankBalance}>
							<Text style={styles.submitText}>Complete Setup</Text>
							<MaterialIcons name="arrow-forward" size={20} color={Colors.white} />
						</TouchableOpacity>

						<Text style={styles.disclaimer}>
							Your information is stored locally and securely on your device.
						</Text>
						
						{/* Extra space for keyboard */}
						<View style={styles.extraSpace} />
					</ScrollView>
				</View>
			</KeyboardAvoidingView>
		</SafeAreaView>
	);
};

const styles = StyleSheet.create({
	container: {
		flex: 1,
		backgroundColor: Colors.primary,
	},
	keyboardView: {
		flex: 1,
	},
	header: {
		flex: 0.35,
		justifyContent: "center",
		alignItems: "center",
		paddingHorizontal: 24,
		paddingTop: 20,
	},
	iconContainer: {
		width: 100,
		height: 100,
		borderRadius: 50,
		backgroundColor: "rgba(255,255,255,0.2)",
		justifyContent: "center",
		alignItems: "center",
		marginBottom: 24,
	},
	title: {
		fontSize: 28,
		fontWeight: "bold",
		color: Colors.white,
		marginBottom: 12,
		textAlign: "center",
	},
	subtitle: {
		fontSize: 16,
		color: "rgba(255,255,255,0.8)",
		textAlign: "center",
		lineHeight: 24,
	},
	formContainer: {
		flex: 0.65,
		backgroundColor: Colors.white,
		borderTopLeftRadius: 32,
		borderTopRightRadius: 32,
	},
	formScrollView: {
		flex: 1,
	},
	formScrollContent: {
		paddingHorizontal: 24,
		paddingTop: 32,
		paddingBottom: 40,
	},
	formTitle: {
		fontSize: 20,
		fontWeight: "600",
		color: Colors.text,
		marginBottom: 32,
		textAlign: "center",
	},
	inputContainer: {
		marginBottom: 20,
	},
	label: {
		fontSize: 14,
		fontWeight: "600",
		color: Colors.text,
		marginBottom: 8,
	},
	inputWrapper: {
		flexDirection: "row",
		alignItems: "center",
		backgroundColor: Colors.background,
		borderRadius: 16,
		borderWidth: 2,
		borderColor: "transparent",
		paddingHorizontal: 16,
		paddingVertical: 4,
	},
	inputError: {
		borderColor: Colors.expense,
	},
	inputIcon: {
		marginRight: 12,
	},
	input: {
		flex: 1,
		fontSize: 16,
		color: Colors.text,
		paddingVertical: 16,
	},
	errorText: {
		fontSize: 12,
		color: Colors.expense,
		marginTop: 4,
		marginLeft: 16,
	},
	submitButton: {
		backgroundColor: Colors.primary,
		borderRadius: 16,
		paddingVertical: 18,
		paddingHorizontal: 24,
		flexDirection: "row",
		justifyContent: "center",
		alignItems: "center",
		marginTop: 32,
		marginBottom: 16,
		elevation: 3,
		shadowColor: Colors.primary,
		shadowOffset: { width: 0, height: 4 },
		shadowOpacity: 0.3,
		shadowRadius: 8,
	},
	submitButtonDisabled: {
		backgroundColor: Colors.textSecondary,
		opacity: 0.6,
	},
	submitText: {
		fontSize: 16,
		fontWeight: "600",
		color: Colors.white,
		marginRight: 8,
	},
	disclaimer: {
		fontSize: 12,
		color: Colors.textSecondary,
		textAlign: "center",
		lineHeight: 16,
	},
	extraSpace: {
		height: 100,
	},
});

export default OnboardingScreen;