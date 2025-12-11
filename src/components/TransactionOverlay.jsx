import React, { useState, useEffect } from "react";
import {
	View,
	Text,
	StyleSheet,
	Modal,
	TextInput,
	TouchableOpacity,
	KeyboardAvoidingView,
	Platform,
} from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { Colors } from "../constants/Colors";
// import { getCategories, addTransaction } from '../services/DatabaseService';

const TransactionOverlay = ({ visible, transaction, onClose, onSave }) => {
	const [categories, setCategories] = useState([]);
	const [selectedCategory, setSelectedCategory] = useState(null);
	const [note, setNote] = useState("");

	useEffect(() => {
		// COMMENTED OUT - Database code
		// getCategories().then(setCategories);

		// DUMMY DATA for UI testing
		const dummyCategories = [
			{
				id: 1,
				name: "Food",
				icon: "fastfood",
				color: "#FFB74D",
				type: "expense",
			},
			{
				id: 2,
				name: "Travel",
				icon: "directions-bus",
				color: "#4FC3F7",
				type: "expense",
			},
			{
				id: 3,
				name: "Shopping",
				icon: "shopping-bag",
				color: "#F06292",
				type: "expense",
			},
			{
				id: 4,
				name: "Bills",
				icon: "receipt",
				color: "#BA68C8",
				type: "expense",
			},
			{
				id: 5,
				name: "Other",
				icon: "category",
				color: "#90A4AE",
				type: "expense",
			},
		];
		setCategories(dummyCategories);
	}, []);

	const handleSave = async () => {
		if (!transaction || selectedCategory === null) return;

		// COMMENTED OUT - Database save
		// await addTransaction(
		//     transaction.amount,
		//     transaction.type,
		//     selectedCategory,
		//     note,
		//     transaction.date,
		//     transaction.merchant,
		//     transaction.rawText
		// );

		// Just log for testing
		console.log("Transaction saved (dummy):", { selectedCategory, note });

		setNote("");
		setSelectedCategory(null);
		onSave();
	};

	if (!transaction) return null;

	return (
		<Modal
			visible={visible}
			transparent={true}
			animationType="slide"
			onRequestClose={onClose}>
			<KeyboardAvoidingView
				behavior={Platform.OS === "ios" ? "padding" : "height"}
				style={styles.overlay}>
				<View style={styles.content}>
					<View style={styles.handle} />

					<Text style={styles.title}>TrackIt detected a transaction 💸</Text>

					<View style={styles.transactionCard}>
						<Text style={styles.amount}>
							{transaction.type === "credit" ? "+" : "-"}₹
							{transaction.amount.toFixed(2)}
						</Text>
						<Text style={styles.details}>
							{transaction.merchant} •{" "}
							{new Date(transaction.date).toLocaleTimeString([], {
								hour: "2-digit",
								minute: "2-digit",
							})}
						</Text>
					</View>

					<Text style={styles.label}>Select category</Text>
					<View style={styles.chipsContainer}>
						{categories.map((cat) => (
							<TouchableOpacity
								key={cat.id}
								style={[
									styles.chip,
									selectedCategory === cat.id && {
										backgroundColor: cat.color,
										borderColor: cat.color,
									},
								]}
								onPress={() => setSelectedCategory(cat.id)}>
								<MaterialIcons
									name={cat.icon}
									size={16}
									color={
										selectedCategory === cat.id ? Colors.white : Colors.text
									}
								/>
								<Text
									style={[
										styles.chipText,
										selectedCategory === cat.id && { color: Colors.white },
									]}>
									{cat.name}
								</Text>
							</TouchableOpacity>
						))}
					</View>

					<TextInput
						style={styles.input}
						placeholder="Add note (optional)"
						placeholderTextColor={Colors.textSecondary}
						value={note}
						onChangeText={setNote}
					/>

					<View style={styles.buttonRow}>
						<TouchableOpacity style={styles.skipButton} onPress={onClose}>
							<Text style={styles.skipText}>Skip</Text>
						</TouchableOpacity>

						<TouchableOpacity
							style={[
								styles.saveButton,
								!selectedCategory && styles.disabledButton,
							]}
							onPress={handleSave}
							disabled={!selectedCategory}>
							<Text style={styles.saveText}>Save</Text>
						</TouchableOpacity>
					</View>
				</View>
			</KeyboardAvoidingView>
		</Modal>
	);
};

const styles = StyleSheet.create({
	overlay: {
		flex: 1,
		backgroundColor: "rgba(0,0,0,0.5)",
		justifyContent: "flex-end",
	},
	content: {
		backgroundColor: Colors.white,
		borderTopLeftRadius: 24,
		borderTopRightRadius: 24,
		padding: 24,
		paddingBottom: 40,
	},
	handle: {
		width: 40,
		height: 4,
		backgroundColor: " #E0E0E0",
		borderRadius: 2,
		alignSelf: "center",
		marginBottom: 20,
	},
	title: {
		fontSize: 16,
		fontWeight: "600",
		color: Colors.text,
		marginBottom: 16,
		textAlign: "center",
	},
	transactionCard: {
		backgroundColor: Colors.background,
		padding: 16,
		borderRadius: 16,
		alignItems: "center",
		marginBottom: 24,
	},
	amount: {
		fontSize: 24,
		fontWeight: "bold",
		color: Colors.text,
		marginBottom: 4,
	},
	details: {
		fontSize: 14,
		color: Colors.textSecondary,
	},
	label: {
		fontSize: 14,
		fontWeight: "600",
		color: Colors.text,
		marginBottom: 12,
	},
	chipsContainer: {
		flexDirection: "row",
		flexWrap: "wrap",
		marginBottom: 24,
		gap: 8,
	},
	chip: {
		flexDirection: "row",
		alignItems: "center",
		paddingHorizontal: 12,
		paddingVertical: 8,
		borderRadius: 20,
		borderWidth: 1,
		borderColor: Colors.border,
		backgroundColor: Colors.white,
		gap: 6,
	},
	chipText: {
		fontSize: 14,
		color: Colors.text,
	},
	input: {
		backgroundColor: Colors.background,
		borderRadius: 12,
		padding: 16,
		fontSize: 16,
		color: Colors.text,
		marginBottom: 24,
	},
	buttonRow: {
		flexDirection: "row",
		justifyContent: "space-between",
		alignItems: "center",
	},
	skipButton: {
		padding: 16,
	},
	skipText: {
		fontSize: 16,
		color: Colors.textSecondary,
		fontWeight: "600",
	},
	saveButton: {
		backgroundColor: Colors.primary,
		paddingHorizontal: 32,
		paddingVertical: 16,
		borderRadius: 16,
		elevation: 2,
	},
	disabledButton: {
		backgroundColor: Colors.textSecondary,
		opacity: 0.5,
	},
	saveText: {
		color: Colors.white,
		fontSize: 16,
		fontWeight: "600",
	},
});

export default TransactionOverlay;
