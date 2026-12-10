
import React from 'react';
import { I18nManager, Text, ActivityIndicator, View, useColorScheme } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { AuthProvider, useAuth } from './src/auth';
import { useTheme } from './src/theme';
import DashboardScreen from './src/screens/DashboardScreen';
import LoginScreen from './src/screens/LoginScreen';
import Placeholder from './src/screens/Placeholder';
import CatalogScreen from './src/screens/CatalogScreen';
import OrdersScreen from './src/screens/OrdersScreen';
import ReportsScreen from './src/screens/ReportsScreen';
import SettingsScreen from './src/screens/SettingsScreen';

// راست‌چین کردن کل برنامه. بار اول بعد از نصب، برنامه را یک بار کامل ببندید و دوباره باز کنید.
I18nManager.allowRTL(true);
I18nManager.forceRTL(true);

// فونت پیش‌فرض همه متن‌ها: IRANYekanX
(Text as any).defaultProps = { style: { fontFamily: 'IRANYekanX' } };

const Tab = createBottomTabNavigator();

const ICONS: Record<string, any> = {
  home: 'home-outline',
  reports: 'stats-chart-outline',
  notifications: 'notifications-outline',
  settings: 'settings-outline',
  more: 'cube-outline',
};

function Tabs() {
  const t = useTheme();
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: t.teal,
        tabBarInactiveTintColor: t.muted,
        tabBarStyle: {
          backgroundColor: t.tabBar,
          borderTopColor: t.border,
          height: 78,
          paddingTop: 8,
          paddingBottom: 10,
          flexDirection: 'row-reverse',
          direction: 'rtl',
        },
        tabBarItemStyle: { flexDirection: 'column', alignItems: 'center', justifyContent: 'center' },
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
          <Ionicons name={ICONS[route.name]} size={23} color={color} />
        ),
      })}
    >
      {/* ترتیب آرایه = از راست به چپ در حالت RTL */}
      <Tab.Screen name="home" component={DashboardScreen} options={{ tabBarLabel: 'خانه' }} />
      <Tab.Screen name="reports" component={ReportsScreen} options={{ tabBarLabel: 'گزارش‌ها' }} />
      <Tab.Screen name="orders" component={OrdersScreen} options={{ tabBarLabel: 'سفارش‌ها', tabBarIcon: ({ color }) => <Ionicons name="bag-handle-outline" size={23} color={color} /> }} />
      <Tab.Screen name="notifications" options={{ tabBarLabel: 'اعلان‌ها' }}>
        {() => <Placeholder title="اعلان‌ها" />}
      </Tab.Screen>
      <Tab.Screen name="settings" component={SettingsScreen} options={{ tabBarLabel: 'تنظیمات' }} />
      <Tab.Screen name="more" component={CatalogScreen} options={{ tabBarLabel: 'کالاها' }} />
    </Tab.Navigator>
  );
}

function Root() {
  const { user, ready } = useAuth();
  const t = useTheme();

  if (!ready) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: t.bg }}>
        <ActivityIndicator color={t.teal} />
      </View>
    );
  }

  return <NavigationContainer>{user ? <Tabs /> : <LoginScreen />}</NavigationContainer>;
}

export default function App() {
  const scheme = useColorScheme();
  const [loaded, fontError] = useFonts({
    IRANYekanX: require('./assets/fonts/IRANYekanX-Regular.ttf'),
    'IRANYekanX-Bold': require('./assets/fonts/IRANYekanX-Bold.ttf'),
  });

  if (!loaded && !fontError) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FDF6EE' }}>
        <ActivityIndicator size="large" color="#0799A5" />
        <Text style={{ marginTop: 14, color: '#1F2A30' }}>در حال آماده‌سازی شاهانه…</Text>
      </View>
    );
  }

  return (
    <AuthProvider>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      <Root />
    </AuthProvider>
  );
}
