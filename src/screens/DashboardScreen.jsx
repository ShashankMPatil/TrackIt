import React, { useEffect, useState, useRef } from "react";
import { LinearGradient } from "expo-linear-gradient";
import { useFocusEffect } from "@react-navigation/native";

import {
	LayoutAnimation,
	Platform,
	UIManager,
	Animated,
	View,
	Text,
	StyleSheet,
	ScrollView,
	TouchableOpacity,
	Image,
	RefreshControl,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialIcons } from "@expo/vector-icons";
import { BarChart } from "react-native-chart-kit";
import { Colors } from "../constants/Colors";
import { useOverlayStore } from "../../src/store/useOverlayStore";
import {
	getTransactions,
	getMonthlyStats,
	getExpenseByMonthRange,
	getCategorySpendingsByRange,
} from "../services/DatabaseService";
import { getUserProfile } from "../services/UserService";

// Native date formatting utility
const formatDate = (date, pattern) => {
	const d = new Date(date);
	if (pattern === 'h:mm a') {
		return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
	}
	if (pattern === 'MMM dd') {
		return d.toLocaleDateString('en-US', { month: 'short', day: '2-digit' });
	}
	return d.toLocaleDateString();
};
if (
	Platform.OS === "android" &&
	UIManager.setLayoutAnimationEnabledExperimental
) {
	UIManager.setLayoutAnimationEnabledExperimental(true);
}

const DashboardScreen = () => {
	const [transactions, setTransactions] = useState([]);
	const [expandedId, setExpandedId] = useState(null);
	const [spendings, setSpendings] = useState([]);
	const { lastUpdated } = useOverlayStore();
	const animatedBars = React.useRef({}).current;

	const [stats, setStats] = useState({ income: 5000, expense: 3420 });
	const [refreshing, setRefreshing] = useState(false);
	const [userProfile, setUserProfile] = useState({ userName: "User", email: "", bankBalance: "0" });
	// Add currentMonth state for navigation
	const [currentMonth, setCurrentMonth] = useState(new Date());
	const [weeklyData, setWeeklyData] = useState([]);

	useFocusEffect(
		React.useCallback(() => {
			loadData();
		}, [])
	);
	useEffect(() => {
		spendings.forEach((s) => {
			if (!animatedBars[s.label]) {
				animatedBars[s.label] = new Animated.Value(0);
			}

			Animated.timing(animatedBars[s.label], {
				toValue: s.value,
				duration: 700,
				useNativeDriver: false, // width animation needs false
			}).start();
		});
	}, [spendings]);

	// Month navigation functions
	const goToPreviousMonth = () => {
		setCurrentMonth(prev => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
	};
	
	const goToNextMonth = () => {
		setCurrentMonth(prev => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
	};

	// Generate weekly data for a specific month
	const generateWeeklyData = async (monthDate) => {
		const year = monthDate.getFullYear();
		const month = monthDate.getMonth();
		
		// Get first and last day of the month
		const firstDay = new Date(year, month, 1);
		const lastDay = new Date(year, month + 1, 0);
		
		// Get all transactions for this month
		const allTransactions = await getTransactions(1000); // Get enough to ensure we have all for the month
		const monthTransactions = allTransactions.filter(t => {
			const transactionDate = new Date(t.date);
			return transactionDate >= firstDay && transactionDate <= lastDay && t.type === 'debit';
		});
		
		// Group by weeks
		const weeks = {
			"Week 1": 0,
			"Week 2": 0,
			"Week 3": 0,
			"Week 4": 0
		};
		
		monthTransactions.forEach(transaction => {
			const transactionDate = new Date(transaction.date);
			const weekNumber = Math.ceil(transactionDate.getDate() / 7);
			const weekKey = `Week ${Math.min(weekNumber, 4)}`; // Cap at week 4
			weeks[weekKey] += transaction.amount;
		});
		
		// Convert to chart format
		return [
			{ value: weeks["Week 1"], label: "W1" },
			{ value: weeks["Week 2"], label: "W2" },
			{ value: weeks["Week 3"], label: "W3" },
			{ value: weeks["Week 4"], label: "W4" }
		];
	};

	// Format currency with Indian number system
	const formatCurrency = (amount) => {
		if (amount >= 10000000) { // 1 crore
			return `₹${(amount / 10000000).toFixed(1)}Cr`;
		} else if (amount >= 100000) { // 1 lakh
			return `₹${(amount / 100000).toFixed(1)}L`;
		} else if (amount >= 10000) { // 1 thousand
			return `₹${(amount / 1000).toFixed(1)}k`;
		} else {
			return `₹${amount.toFixed(2)}`;
		}
	};



	const loadData = async () => {
		// Load recent transactions and monthly stats
		const txs = await getTransactions(10);
		const monthlyStats = await getMonthlyStats(
			currentMonth.getMonth(),
			currentMonth.getFullYear()
		);

		// Load user profile
		const profile = await getUserProfile();
		if (profile) {
			setUserProfile(profile);
			// Use bank balance as initial income if no actual income data
			if (monthlyStats.income === 0) {
				monthlyStats.income = parseFloat(profile.bankBalance) || 0;
			}
		}

		setTransactions(txs);
		setStats(monthlyStats);

		// Generate weekly data for the selected month
		const weeklyChartData = await generateWeeklyData(currentMonth);
		setWeeklyData(weeklyChartData);

		// Spendings breakdown for current month
		const monthStart = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1).getTime();
		const monthEnd = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0, 23, 59, 59).getTime();
		const categoryData = await getCategorySpendingsByRange(monthStart, monthEnd);
		setSpendings(categoryData);
	};

	useEffect(() => {
		loadData();
	}, [lastUpdated, currentMonth]);

	const onRefresh = async () => {
		setRefreshing(true);
		await loadData();
		setRefreshing(false);
	};

	const renderHeader = () => (
		<View style={styles.header}>
			<View style={styles.headerLeft}>
				<Image
					source={{
						uri: `https://ui-avatars.com/api/?name=${encodeURIComponent(userProfile.userName)}&background=0F2E76&color=fff`,
					}}
					style={styles.avatar}
				/>
				<View>
					<Text style={styles.greeting}>Hello, {userProfile.userName}</Text>
					<Text style={styles.subGreeting}>Welcome back</Text>
				</View>
			</View>
			<TouchableOpacity style={styles.iconButton}>
				<MaterialIcons
					name="notifications-none"
					size={24}
					color={Colors.text}
				/>
			</TouchableOpacity>
		</View>
	);

	const renderSummaryCard = () => (
		<View style={styles.summaryCard}>
			<Text style={styles.summaryTitle}>This Month</Text>
			<Text style={styles.totalSpent}>₹{stats.expense.toFixed(2)}</Text>
			<View style={styles.statsRow}>
				<View style={styles.statItem}>
					<View
						style={[
							styles.iconCircle,
							{ backgroundColor: "rgba(46, 204, 113, 0.2)" },
						]}>
						<MaterialIcons
							name="arrow-downward"
							size={16}
							color={Colors.income}
						/>
					</View>
					<View>
						<Text style={styles.statLabel}>Income</Text>
						<Text style={[styles.statValue, { color: Colors.income }]}>
							{formatCurrency(stats.income)}
						</Text>
					</View>
				</View>
				<View style={styles.statItem}>
					<View
						style={[
							styles.iconCircle,
							{ backgroundColor: "rgba(231, 76, 60, 0.2)" },
						]}>
						<MaterialIcons
							name="arrow-upward"
							size={16}
							color={Colors.expense}
						/>
					</View>
					<View>
						<Text style={styles.statLabel}>Expense</Text>
						<Text style={[styles.statValue, { color: Colors.expense }]}>
							{formatCurrency(stats.expense)}
						</Text>
					</View>
				</View>
			</View>
		</View>
	);

	
	const renderChart = () => {
		const maxVal =
			spendings.length > 0 ? Math.max(...spendings.map((s) => s.value)) : 1;

		// Get month name for display (3 letters)
		const monthName = currentMonth.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
		
		// Prepare vertical bar data (weeks on X-axis, amounts on Y-axis)
		const verticalWeeklyData = weeklyData.length > 0 ? weeklyData.map(week => ({
			value: week.value / 1000, // Convert to thousands for proper display
			label: week.label, // W1, W2, W3, W4
			frontColor: week.frontColor || "rgba(0,0,0,0.15)"
		})) : [
			{ value: 0, label: "W1" },
			{ value: 0, label: "W2" },
			{ value: 0, label: "W3" },
			{ value: 0, label: "W4" }
		];

		// Calculate max value for proper Y-axis scaling
		const maxDataValue = Math.max(...verticalWeeklyData.map(d => d.value), 1);
		const chartMaxValue = Math.ceil(maxDataValue * 1.2); // Add 20% padding

		return (
			<View style={styles.analyticsContainer}>
				{/* Month Navigation Header */}
				<View style={styles.analyticsHeaderRow}>
					<Text style={styles.analyticsTitle}>Analytics</Text>

					{/* Month Navigation */}
					<View style={styles.monthNavigationTabs}>
						<TouchableOpacity onPress={goToPreviousMonth} style={styles.monthNavButton}>
							<Text style={styles.monthNavText}>{"<"}</Text>
						</TouchableOpacity>
						
						<Text style={styles.monthTitle}>{monthName}</Text>
						
						<TouchableOpacity onPress={goToNextMonth} style={styles.monthNavButton}>
							<Text style={styles.monthNavText}>{">"}</Text>
						</TouchableOpacity>
					</View>
				</View>

				{/* Total */}
				<Text style={styles.analyticsAmount}>₹{stats.expense.toFixed(2)}</Text>

				{/* Vertical Bar Chart */}
				<View style={{ marginTop: 10, marginBottom: 10, alignItems: 'center' }}>
					<BarChart
						data={{
							labels: verticalWeeklyData.map(item => item.label),
							datasets: [{
								data: verticalWeeklyData.map(item => item.value),
								//color: () => Colors.primary, // Set bar fill color
								strokeWidth: 0 // Remove border if needed
							}]
						}}
						width={320}
						height={250}
						yAxisLabel=""
						yAxisSuffix="k"
						yAxisInterval={1}
						segments={4}
						chartConfig={{
							backgroundColor: Colors.white,
							backgroundGradientFrom: Colors.white,
							backgroundGradientTo: Colors.white,
							decimalPlaces: 0,
							color: (opacity = 1) => `rgba(15, 46, 118, ${opacity})`,
							labelColor: (opacity = 1) => Colors.textSecondary,
							style: {
								borderRadius: 16
							},
							propsForBackgroundLines: {
								strokeDasharray: "",
								stroke: Colors.background,
								strokeWidth: 1
							},
							propsForLabels: {
								fontSize: 14,
								fontWeight: '600'
							},
							barPercentage: 0.5,
							formatYLabel: (value) => {
								const num = Math.round(parseFloat(value));
								return `${num}`;
							}
						}}
						style={{
							marginVertical: 8,
							borderRadius: 16
						}}
						fromZero={true}
						showValuesOnTopOfBars={false}
					/>
				</View>

				{/* Spendings Breakdown */}
				<View style={{ marginTop: 20 }}>
					<Text style={styles.spendingsTitle}>Spendings</Text>

					{spendings.map((s) => {
						const widthPercent = (s.value / maxVal) * 100;

						return (
							<View key={s.label} style={styles.spendRow}>
								<Text style={styles.spendLabel}>{s.label}</Text>
								<View style={styles.spendBarTrack}>
									<Animated.View
										style={[
											styles.spendBarFill,
											{
												backgroundColor: s.color,
												width: animatedBars[s.label]
													? animatedBars[s.label].interpolate({
															inputRange: [0, maxVal],
															outputRange: ["0%", `${widthPercent}%`],
													  })
													: "0%",
											},
										]}
									/>
								</View>
								<Text style={styles.spendAmount}>-₹{s.value}</Text>
							</View>
						);
					})}
				</View>
			</View>
		);
	};

	
	const renderTransactionItem = (item) => {
		const isExpanded = expandedId === item.id;
		const hasNote = !!item.note;

		return (
			<TouchableOpacity
				key={item.id}
				activeOpacity={hasNote ? 0.7 : 1}
				onPress={() => {
					if (!hasNote) return;
					setExpandedId(isExpanded ? null : item.id);
				}}>
				<View style={styles.transactionItem}>
					<View
						style={[
							styles.categoryIcon,
							{
								backgroundColor: item.categoryColor || Colors.accents.softMint,
							},
						]}>
						<MaterialIcons
							name={item.categoryIcon || "category"}
							size={20}
							color={Colors.text}
						/>
					</View>

					<View style={styles.transactionDetails}>
						<Text style={styles.merchantText}>
							{item.merchant || item.categoryName || "Unknown"}
						</Text>

						<Text style={styles.subText}>
							{item.categoryName} • {formatDate(item.date, "h:mm a")}
						</Text>

						{/* 🔽 Accordion note */}
						{hasNote && isExpanded && (
							<Text style={styles.noteText}> {item.note}</Text>
						)}
					</View>

					<Text
						style={[
							styles.amountText,
							{
								color: item.type === "credit" ? Colors.income : Colors.expense,
							},
						]}>
						{item.type === "credit" ? "+" : "-"}₹{item.amount.toFixed(2)}
					</Text>
				</View>
			</TouchableOpacity>
		);
	};

	return (
		<SafeAreaView style={styles.container}>
			<ScrollView
				contentContainerStyle={styles.scrollContent}
				refreshControl={
					<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
				}>
				{renderHeader()}
				{renderSummaryCard()}
				{renderChart()}

				<View style={styles.recentSection}>
					<Text style={styles.sectionTitle}>Recent Transactions</Text>
					{transactions.map(renderTransactionItem)}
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
		paddingBottom: 100,
	},
	header: {
		flexDirection: "row",
		justifyContent: "space-between",
		alignItems: "center",
		marginBottom: 24,
	},
	headerLeft: {
		flexDirection: "row",
		alignItems: "center",
	},
	avatar: {
		width: 40,
		height: 40,
		borderRadius: 20,
		marginRight: 12,
	},
	greeting: {
		fontSize: 16,
		fontWeight: "600",
		color: Colors.text,
	},
	subGreeting: {
		fontSize: 12,
		color: Colors.textSecondary,
	},
	iconButton: {
		padding: 8,
		backgroundColor: Colors.white,
		borderRadius: 12,
		elevation: 2,
		shadowColor: "#000",
		shadowOffset: { width: 0, height: 2 },
		shadowOpacity: 0.05,
		shadowRadius: 4,
	},
	summaryCard: {
		backgroundColor: Colors.primary,
		borderRadius: 24,
		padding: 24,
		marginBottom: 24,
		shadowColor: Colors.primary,
		shadowOffset: { width: 0, height: 8 },
		shadowOpacity: 0.3,
		shadowRadius: 12,
		elevation: 8,
	},
	summaryTitle: {
		color: "rgba(255,255,255,0.8)",
		fontSize: 14,
		marginBottom: 8,
	},
	totalSpent: {
		color: Colors.white,
		fontSize: 32,
		fontWeight: "bold",
		marginBottom: 24,
	},
	statsRow: {
		flexDirection: "row",
		justifyContent: "space-between",
	},
	statItem: {
		flexDirection: "row",
		alignItems: "center",
		backgroundColor: "rgba(255,255,255,0.1)",
		padding: 12,
		borderRadius: 16,
		flex: 0.48,
	},
	iconCircle: {
		width: 32,
		height: 32,
		borderRadius: 16,
		justifyContent: "center",
		alignItems: "center",
		marginRight: 12,
	},
	statLabel: {
		color: "rgba(255,255,255,0.8)",
		fontSize: 12,
	},
	statValue: {
		fontSize: 16,
		fontWeight: "600",
	},
	chartContainer: {
		backgroundColor: Colors.white,
		borderRadius: 24,
		padding: 20,
		marginBottom: 24,
		elevation: 2,
		shadowColor: "#000",
		shadowOffset: { width: 0, height: 2 },
		shadowOpacity: 0.05,
		shadowRadius: 4,
	},
	chartHeader: {
		flexDirection: "row",
		justifyContent: "space-between",
		alignItems: "center",
		marginBottom: 20,
	},
	sectionTitle: {
		fontSize: 18,
		fontWeight: "600",
		color: Colors.text,
	},

	recentSection: {
		marginBottom: 20,
	},
	transactionItem: {
		flexDirection: "row",
		alignItems: "center",
		backgroundColor: Colors.white,
		padding: 16,
		borderRadius: 16,
		marginBottom: 12,
		elevation: 1,
		shadowColor: "#000",
		shadowOffset: { width: 0, height: 1 },
		shadowOpacity: 0.05,
		shadowRadius: 2,
	},
	categoryIcon: {
		width: 48,
		height: 48,
		borderRadius: 24,
		justifyContent: "center",
		alignItems: "center",
		marginRight: 16,
	},
	transactionDetails: {
		flex: 1,
	},
	merchantText: {
		fontSize: 16,
		fontWeight: "600",
		color: Colors.text,
		marginBottom: 4,
	},
	subText: {
		fontSize: 12,
		color: Colors.textSecondary,
	},
	amountText: {
		fontSize: 16,
		fontWeight: "600",
	},
	analyticsContainer: {
		backgroundColor: Colors.white,
		padding: 20,
		borderRadius: 24,
		marginBottom: 24,
	},

	analyticsHeaderRow: {
		flexDirection: "row",
		justifyContent: "space-between",
		alignItems: "center",
	},

	analyticsTitle: {
		fontSize: 18,
		fontWeight: "700",
		color: Colors.text,
	},



	analyticsAmount: {
		fontSize: 26,
		fontWeight: "700",
		marginVertical: 12,
		color: Colors.text,
	},

	/* Spendings */
	spendingsTitle: {
		fontSize: 16,
		fontWeight: "700",
		marginBottom: 10,
		color: Colors.text,
	},

	spendRow: {
		marginBottom: 14,
	},

	spendLabel: {
		fontSize: 13,
		color: Colors.text,
		marginBottom: 4,
	},

	spendBarTrack: {
		height: 8,
		backgroundColor: "#EEE",
		borderRadius: 6,
		overflow: "hidden",
	},

	spendBarFill: {
		height: 8,
		borderRadius: 6,
	},

	spendAmount: {
		marginTop: 4,
		fontSize: 13,
		fontWeight: "600",
		color: Colors.textSecondary,
	},
	noteText: {
		marginTop: 6,
		fontSize: 13,
		color: Colors.textSecondary,
		lineHeight: 18,
	},
	// New month navigation styles
	monthNavigationTabs: {
		flexDirection: "row",
		alignItems: "center",
		backgroundColor: Colors.background,
		padding: 4,
		borderRadius: 12,
	},
	monthNavButton: {
		paddingHorizontal: 12,
		paddingVertical: 6,
		borderRadius: 8,
		backgroundColor: Colors.white,
		marginHorizontal: 4,
	},
	monthNavText: {
		fontSize: 16,
		fontWeight: "700",
		color: Colors.text,
	},
	monthTitle: {
		fontSize: 14,
		fontWeight: "600",
		color: Colors.text,
		paddingHorizontal: 8,
		minWidth: 100,
		textAlign: "center",
	},
});

export default DashboardScreen;
