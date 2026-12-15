import React from 'react';
import { I18nManager, Text, ActivityIndicator, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { AuthProvider, useAuth } from './src/auth';
import { ThemeProvider, useTheme, useThemeMode } from './src/theme';
import DashboardScreen from './src/screens/DashboardScreen';
import LoginScreen from './src/screens/LoginScreen';
import CatalogScreen from './src/screens/CatalogScreen';
import OrdersScreen from './src/screens/OrdersScreen';
import ReportsScreen from './src/screens/ReportsScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import CustomersScreen from './src/screens/CustomersScreen';
import AppLockScreen from './src/screens/AppLockScreen';

I18nManager.allowRTL(true);
I18nManager.forceRTL(false);
(Text as any).defaultProps = { style: { fontFamily: 'IRANYekanX', includeFontPadding: false, flexShrink: 1 } };

const Tab = createBottomTabNavigator();
const ICONS: Record<string, any> = {
  home: 'grid-outline',
  reports: 'analytics-outline',
  settings: 'settings-outline',
  more: 'shirt-outline',
  customers: 'people-outline',
};

function Tabs() {
  const t = useTheme();
  return (
    <Tab.Navigator
      id="ShahaneeTabs"
      initialRouteName="home"
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: t.teal,
        tabBarInactiveTintColor: t.muted,
        tabBarStyle: {
          position: 'absolute',
          left: 14,
          right: 14,
          bottom: 12,
          height: 68,
          paddingTop: 8,
          paddingBottom: 8,
          borderRadius: 22,
          backgroundColor: t.tabBar,
          borderTopWidth: 0,
          borderWidth: 1,
          borderColor: t.border,
          elevation: 12,
          shadowColor: '#344C48',
          shadowOpacity: 0.10,
          shadowRadius: 16,
          shadowOffset: { width: 0, height: 6 },
          direction: 'rtl',
        },
        tabBarItemStyle: { flexDirection: 'column', alignItems: 'center', justifyContent: 'center', direction: 'rtl' },
        tabBarIconStyle: { marginTop: 0, marginBottom: 2 },
        tabBarLabelStyle: {
          fontFamily: 'IRANYekanX-Bold',
          fontSize: 9,
          textAlign: 'center',
          writingDirection: 'rtl',
          includeFontPadding: false,
          marginTop: 1,
        },
        tabBarIcon: ({ color, focused }) => <Ionicons name={ICONS[route.name] || 'apps-outline'} size={focused ? 23 : 21} color={color} />,
      })}
    >
      <Tab.Screen name="home" component={DashboardScreen} options={{ tabBarLabel: 'خانه' }} />
      <Tab.Screen name="reports" component={ReportsScreen} options={{ tabBarLabel: 'گزارش‌ها' }} />
      <Tab.Screen name="orders" component={OrdersScreen} options={{ tabBarLabel: 'سفارش‌ها', tabBarIcon: ({ color, focused }) => <Ionicons name={focused ? 'receipt' : 'receipt-outline'} size={focused ? 23 : 21} color={color} /> }} />
      <Tab.Screen name="customers" component={CustomersScreen} options={{ tabBarLabel: 'مشتریان' }} />
      <Tab.Screen name="settings" component={SettingsScreen} options={{ tabBarLabel: 'تنظیمات' }} />
      <Tab.Screen name="more" component={CatalogScreen} options={{ tabBarLabel: 'کالاها' }} />
    </Tab.Navigator>
  );
}

function Root() {
  const { user, ready, locked, hasSavedSession, connectionIssue } = useAuth();
  const t = useTheme();
  if (!ready) return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: t.bg }}><ActivityIndicator color={t.teal} /></View>;
  return <NavigationContainer key={user ? `authenticated-${user.id}` : 'guest'}>{user ? (locked ? <AppLockScreen /> : <Tabs />) : (hasSavedSession && !connectionIssue ? <AppLockScreen /> : <LoginScreen />)}</NavigationContainer>;
}

function AppShell() {
  const { resolved } = useThemeMode();
  return <><StatusBar style={resolved === 'dark' ? 'light' : 'dark'} /><Root /></>;
}

export default function App() {
  const [loaded, fontError] = useFonts({
    IRANYekanX: require('./assets/fonts/IRANYekanX-Regular.ttf'),
    'IRANYekanX-Bold': require('./assets/fonts/IRANYekanX-Bold.ttf'),
  });
  if (!loaded && !fontError) return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F8F6F1' }}><ActivityIndicator size="large" color="#159F9B" /><Text style={{ marginTop: 14, color: '#263438' }}>در حال آماده‌سازی شاهانه…</Text></View>;
  return <ThemeProvider><AuthProvider><AppShell /></AuthProvider></ThemeProvider>;
}
