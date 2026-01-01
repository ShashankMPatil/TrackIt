import React, { useEffect, useState, useRef } from "react";
import { LinearGradient } from "expo-linear-gradient";
import { useWindowDimensions } from "react-native";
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
import { BarChart } from "react-native-gifted-charts";
import { Colors } from "../constants/Colors";
import { useOverlayStore } from "../../src/store/useOverlayStore";
// import { getTransactions, getMonthlyStats, initDatabase } from '../services/DatabaseService';
import {
    getTransactions,
    getMonthlyStats,
    getExpenseByMonthRange,
    getCategorySpendingsByRange,
} from "../services/DatabaseService";

import { format } from "date-fns";
if (
    Platform.OS === "android" &&
    UIManager.setLayoutAnimationEnabledExperimental
) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
}

const DashboardScreen = () => {
    const [transactions, setTransactions] = useState([]);
    const [expandedId, setExpandedId] = useState(null);
    const [barData, setBarData] = useState([]);
    const [spendings, setSpendings] = useState([]);
    const { lastUpdated } = useOverlayStore();
    const animatedBars = React.useRef({}).current;

    const [stats, setStats] = useState({ income: 5000, expense: 3420 });
    const [refreshing, setRefreshing] = useState(false);
    const [period, setPeriod] = useState("M");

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

    const getDateRangeForPeriod = (period) => {
        const now = new Date();
        let start;

        switch (period) {
            case "W": {
                const day = now.getDay();
                start = new Date(now);
                start.setDate(now.getDate() - day);
                start.setHours(0, 0, 0, 0);
                break;
            }
            case "M":
                start = new Date(now.getFullYear(), now.getMonth(), 1);
                break;
            case "3M":
                start = new Date(now.getFullYear(), now.getMonth() - 2, 1);
                break;
            case "6M":
                start = new Date(now.getFullYear(), now.getMonth() - 5, 1);
                break;
            case "Y":
                start = new Date(now.getFullYear(), 0, 1);
                break;
            case "All":
            default:
                start = new Date(0);
        }

        return {
            start: start.getTime(),
            end: now.getTime(),
        };
    };

    const loadData = async () => {
        // COMMENTED OUT - Database code
        // const now = new Date();
        // const txs = await getTransactions(10);
        // const monthlyStats = await getMonthlyStats(now.getMonth(), now.getFullYear());
        // setTransactions(txs);
        // setStats(monthlyStats);

        // DUMMY DATA for UI testing
        // const dummyTransactions = [
        // 	{
        // 		id: 1,
        // 		amount: 420,
        // 		type: "debit",
        // 		categoryName: "Food",
        // 		categoryIcon: "fastfood",
        // 		categoryColor: "#FFB74D",
        // 		merchant: "Swiggy",
        // 		date: Date.now() - 3600000,
        // 	},
        // 	{
        // 		id: 2,
        // 		amount: 150,
        // 		type: "debit",
        // 		categoryName: "Travel",
        // 		categoryIcon: "directions-bus",
        // 		categoryColor: "#4FC3F7",
        // 		merchant: "Uber",
        // 		date: Date.now() - 7200000,
        // 	},
        // 	{
        // 		id: 3,
        // 		amount: 2500,
        // 		type: "credit",
        // 		categoryName: "Salary",
        // 		categoryIcon: "attach-money",
        // 		categoryColor: "#81C784",
        // 		merchant: "Company Inc",
        // 		date: Date.now() - 86400000,
        // 	},
        // ];
        // setTransactions(dummyTransactions);
        // const now = new Date();

        // const txs = await getTransactions(10);
        // const monthlyStats = await getMonthlyStats(
        // 	now.getMonth(),
        // 	now.getFullYear()
        // );

        // setTransactions(txs);
        // setStats(monthlyStats);
        const now = new Date();

        // Existing logic (unchanged)
        const txs = await getTransactions(10);
        const monthlyStats = await getMonthlyStats(
            now.getMonth(),
            now.getFullYear()
        );

        setTransactions(txs);
        setStats(monthlyStats);

        // 🔑 NEW analytics logic
        const { start, end } = getDateRangeForPeriod(period);

        // Bar chart
        const monthlyRows = await getExpenseByMonthRange(start, end);

        const bars = monthlyRows.map((row, index) => ({
            value: row.total || 0,
            label: row.month.slice(5), // MM
            ...(index === monthlyRows.length - 1 && {
                frontColor: Colors.primary,
            }),
        }));

        setBarData(bars);

        // Spendings breakdown
        const categoryData = await getCategorySpendingsByRange(start, end);
        setSpendings(categoryData);
    };

    // useEffect(() => {
    // 	loadData();
    // }, [period]);
    useEffect(() => {
        loadData();
    }, [period, lastUpdated]);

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
                        uri: "https://ui-avatars.com/api/?name=Shashank&background=0F2E76&color=fff",
                    }}
                    style={styles.avatar}
                />
                <View>
                    <Text style={styles.greeting}>Hello, Shashank</Text>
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
                            ₹{stats.income.toFixed(2)}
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
                            ₹{stats.expense.toFixed(2)}
                        </Text>
                    </View>
                </View>
            </View>
        </View>
    );

    
    const renderChart = () => {
        const maxVal =
            spendings.length > 0 ? Math.max(...spendings.map((s) => s.value)) : 1;

        return (
            <View style={styles.analyticsContainer}>
                {/* Header */}
                <View style={styles.analyticsHeaderRow}>
                    <Text style={styles.analyticsTitle}>Analytics</Text>

                    {/* Period Tabs */}
                    <View style={styles.analyticsTabs}>
                        {["All", "W", "M", "3M", "6M", "Y"].map((t) => (
                            <TouchableOpacity
                                key={t}
                                onPress={() => setPeriod(t)}
                                style={[
                                    styles.analyticsTab,
                                    period === t && styles.analyticsTabActive,
                                ]}>
                                <Text
                                    style={[
                                        styles.analyticsTabText,
                                        period === t && styles.analyticsTabTextActive,
                                    ]}>
                                    {t}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                {/* Total */}
                <Text style={styles.analyticsAmount}>₹{stats.expense.toFixed(2)}</Text>

                {/* Bar Chart */}
                <View style={{ marginTop: 10, marginBottom: 10 }}>
                    <BarChart
                        data={barData}
                        height={160}
                        barWidth={26}
                        noOfSections={4}
                        spacing={18}
                        xAxisLabelTextStyle={{
                            fontSize: 12,
                            color: Colors.textSecondary,
                        }}
                        frontColor="rgba(0,0,0,0.15)"
                        hideRules
                        yAxisThickness={0}
                        xAxisThickness={0}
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

                    // setExpandedId(isExpanded ? null : item.id);
                    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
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
                            {item.categoryName} • {format(new Date(item.date), "h:mm a")}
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
    periodTabs: {
        flexDirection: "row",
        backgroundColor: Colors.background,
        borderRadius: 12,
        padding: 4,
    },
    periodTab: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 8,
    },
    activePeriodTab: {
        backgroundColor: Colors.white,
        elevation: 1,
    },
    periodText: {
        fontSize: 12,
        color: Colors.textSecondary,
    },
    activePeriodText: {
        color: Colors.text,
        fontWeight: "600",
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

    analyticsTabs: {
        flexDirection: "row",
        backgroundColor: Colors.background,
        padding: 4,
        borderRadius: 12,
    },

    analyticsTab: {
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 8,
    },

    analyticsTabActive: {
        backgroundColor: Colors.white,
        elevation: 1,
    },

    analyticsTabText: {
        fontSize: 12,
        color: Colors.textSecondary,
    },

    analyticsTabTextActive: {
        color: Colors.text,
        fontWeight: "700",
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
});

export default DashboardScreen;
