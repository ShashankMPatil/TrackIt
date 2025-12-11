// import React from "react";
// import { NavigationContainer } from "@react-navigation/native";
// import { createNativeStackNavigator } from "@react-navigation/native-stack";
// import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
// import { MaterialIcons } from "@expo/vector-icons";
// import { Colors } from "../constants/Colors";

// // Placeholder screens
// import DashboardScreen from "../screens/DashboardScreen";
// import ProfileScreen from "../screens/ProfileScreen";
// import { View, Text } from "react-native";

// const Stack = createNativeStackNavigator();
// const Tab = createBottomTabNavigator();

// const ReportsScreen = () => (
// 	<View
// 		style={{
// 			flex: 1,
// 			justifyContent: "center",
// 			alignItems: "center",
// 			backgroundColor: Colors.background,
// 		}}>
// 		<Text>Reports Coming Soon</Text>
// 	</View>
// );

// const TabNavigator = () => {
// 	return (
// 		<Tab.Navigator
// 			screenOptions={{
// 				headerShown: false,
// 				tabBarActiveTintColor: Colors.primary,
// 				tabBarInactiveTintColor: Colors.textSecondary,
// 				tabBarStyle: {
// 					borderTopWidth: 0,
// 					elevation: 10,
// 					height: 60,
// 					paddingBottom: 10,
// 				},
// 			}}>
// 			<Tab.Screen
// 				name="Home"
// 				component={DashboardScreen}
// 				options={{
// 					tabBarIcon: ({ color, size }) => (
// 						<MaterialIcons name="dashboard" size={size} color={color} />
// 					),
// 				}}
// 			/>
// 			<Tab.Screen
// 				name="Reports"
// 				component={ReportsScreen}
// 				options={{
// 					tabBarIcon: ({ color, size }) => (
// 						<MaterialIcons name="bar-chart" size={size} color={color} />
// 					),
// 				}}
// 			/>
// 			<Tab.Screen
// 				name="Profile"
// 				component={ProfileScreen}
// 				options={{
// 					tabBarIcon: ({ color, size }) => (
// 						<MaterialIcons name="person" size={size} color={color} />
// 					),
// 				}}
// 			/>
// 		</Tab.Navigator>
// 	);
// };

// export const AppNavigator = () => {
// 	return (
// 		<NavigationContainer>
// 			<Stack.Navigator screenOptions={{ headerShown: false }}>
// 				<Stack.Screen name="Main" component={TabNavigator} />
// 			</Stack.Navigator>
// 		</NavigationContainer>
// 	);
// };

// // import React from "react";
// // import { NavigationContainer } from "@react-navigation/native";
// // import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
// // import { MaterialIcons } from "@expo/vector-icons";
// // import { Colors } from "../constants/Colors";

// // import DashboardScreen from "../screens/DashboardScreen";
// // import ProfileScreen from "../screens/ProfileScreen";
// // import { View, Text } from "react-native";

// // const Tab = createBottomTabNavigator();

// // const ReportsScreen = () => (
// // 	<View
// // 		style={{
// // 			flex: 1,
// // 			justifyContent: "center",
// // 			alignItems: "center",
// // 			backgroundColor: Colors.background,
// // 		}}>
// // 		<Text>Reports Coming Soon</Text>
// // 	</View>
// // );

// // export const AppNavigator = () => {
// // 	return (
// // 		<NavigationContainer>
// // 			<Tab.Navigator
// // 				screenOptions={{
// // 					headerShown: false,
// // 					tabBarActiveTintColor: Colors.primary,
// // 					tabBarInactiveTintColor: Colors.textSecondary,
// // 					tabBarStyle: {
// // 						borderTopWidth: 0,
// // 						elevation: 10,
// // 						height: 60,
// // 						paddingBottom: 10,
// // 					},
// // 				}}>
// // 				<Tab.Screen
// // 					name="Home"
// // 					component={DashboardScreen}
// // 					options={{
// // 						tabBarIcon: ({ color, size }) => (
// // 							<MaterialIcons name="dashboard" size={size} color={color} />
// // 						),
// // 					}}
// // 				/>
// // 				<Tab.Screen
// // 					name="Reports"
// // 					component={ReportsScreen}
// // 					options={{
// // 						tabBarIcon: ({ color, size }) => (
// // 							// safer icon name; change if you like another
// // 							<MaterialIcons name="insert-chart" size={size} color={color} />
// // 						),
// // 					}}
// // 				/>
// // 				<Tab.Screen
// // 					name="Profile"
// // 					component={ProfileScreen}
// // 					options={{
// // 						tabBarIcon: ({ color, size }) => (
// // 							<MaterialIcons name="person" size={size} color={color} />
// // 						),
// // 					}}
// // 				/>
// // 			</Tab.Navigator>
// // 		</NavigationContainer>
// // 	);
// // };

// src/navigation/AppNavigator.js

import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { MaterialIcons } from "@expo/vector-icons";
import { Colors } from "../constants/Colors";

import DashboardScreen from "../screens/DashboardScreen";
import ProfileScreen from "../screens/ProfileScreen";
import { View, Text } from "react-native";

const Tab = createBottomTabNavigator();

const ReportsScreen = () => (
	<View
		style={{
			flex: 1,
			justifyContent: "center",
			alignItems: "center",
			backgroundColor: Colors.background,
		}}>
		<Text>Reports Coming Soon</Text>
	</View>
);

export const AppNavigator = () => {
	return (
		<NavigationContainer>
			<Tab.Navigator
				screenOptions={{
					headerShown: false,
					tabBarActiveTintColor: Colors.primary,
					tabBarInactiveTintColor: Colors.textSecondary,
					tabBarStyle: {
						borderTopWidth: 0,
						elevation: 10,
						height: 60,
						paddingBottom: 10,
					},
				}}>
				<Tab.Screen
					name="Home"
					component={DashboardScreen}
					options={{
						tabBarIcon: ({ color, size }) => (
							<MaterialIcons name="dashboard" size={size} color={color} />
						),
					}}
				/>
				<Tab.Screen
					name="Reports"
					component={ReportsScreen}
					options={{
						tabBarIcon: ({ color, size }) => (
							// IMPORTANT: use a valid MaterialIcons name
							<MaterialIcons name="insert-chart" size={size} color={color} />
						),
					}}
				/>
				<Tab.Screen
					name="Profile"
					component={ProfileScreen}
					options={{
						tabBarIcon: ({ color, size }) => (
							<MaterialIcons name="person" size={size} color={color} />
						),
					}}
				/>
			</Tab.Navigator>
		</NavigationContainer>
	);
};
