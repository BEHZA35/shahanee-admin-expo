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
  home: 'home-outline',
  reports: 'stats-chart-outline',
  settings: 'settings-outline',
  more: 'cube-outline',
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
          left: 12,
          right: 12,
          bottom: 10,
          height: 70,
          paddingTop: 7,
          paddingBottom: 8,
          backgroundColor: t.tabBar,
          borderTopWidth: 0,
          borderRadius: 22,
          direction: 'rtl',
          elevation: 12,
          shadowColor: '#253B3C',
          shadowOpacity: 0.10,
          shadowRadius: 18,
          shadowOffset: { width: 0, height: 5 },
        },
        tabBarItemStyle: { flexDirection: 'column', alignItems: 'center', justifyContent: 'center', direction: 'rtl' },
        tabBarIconStyle: { marginTop: 0, marginBottom: 2 },
        tabBarLabelStyle: {
          fontFamily: 'IRANYekanX',
          fontSize: 10,
          textAlign: 'center',
          writingDirection: 'rtl',
          includeFontPadding: false,
          marginTop: 1,
        },
        tabBarIcon: ({ color, focused }) => (
          <View style={{
            width: 42, height: 34, borderRadius: 13,
            alignItems: 'center', justifyContent: 'center',
            backgroundColor: focused ? t.teal + '18' : 'transparent',
          }}>
            <Ionicons name={ICONS[route.name] || (route.name === 'orders' ? 'bag-handle-outline' : 'cube-outline')} size={22} color={color} />
          </View>
        ),
      })}
    >
      <Tab.Screen name="home" component={DashboardScreen} options={{ tabBarLabel: 'خانه' }} />
      <Tab.Screen name="reports" component={ReportsScreen} options={{ tabBarLabel: 'گزارش‌ها' }} />
      <Tab.Screen name="orders" component={OrdersScreen} options={{ tabBarLabel: 'سفارش‌ها', tabBarIcon: ({ color }) => <Ionicons name="bag-handle-outline" size={23} color={color} /> }} />
      <Tab.Screen name="customers" component={CustomersScreen} options={{ tabBarLabel: 'مشتریان' }} />
      <Tab.Screen name="settings" component={SettingsScreen} options={{ tabBarLabel: 'تنظیمات' }} />
      <Tab.Screen name="more" component={CatalogScreen} options={{ tabBarLabel: 'کالاها' }} />
    </Tab.Navigator>
  );
}

function Root() {
  const { user, ready, locked, hasSavedSession, connectionIssue } = useAuth();
  const t = useTheme();
  if (!ready) {
    return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: t.bg }}><ActivityIndicator color={t.teal} /></View>;
  }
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
  if (!loaded && !fontError) {
    return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FDF6EE' }}><ActivityIndicator size="large" color="#0799A5" /><Text style={{ marginTop: 14, color: '#1F2A30' }}>در حال آماده‌سازی شاهانه…</Text></View>;
  }
  return <ThemeProvider><AuthProvider><AppShell /></AuthProvider></ThemeProvider>;
}
