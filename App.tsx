import React, { useEffect, useState } from 'react';
import { I18nManager, Text, ActivityIndicator, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import * as SecureStore from 'expo-secure-store';
import { AuthProvider, useAuth } from './src/auth';
import { ThemeProvider, useTheme, useThemeMode } from './src/theme';
import DashboardScreen from './src/screens/DashboardScreen';
import LoginScreen from './src/screens/LoginScreen';
import OrdersScreen from './src/screens/OrdersScreen';
import ReportsScreen from './src/screens/ReportsScreen';
import MoreScreen from './src/screens/MoreScreen';
import CatalogScreen from './src/screens/CatalogScreen';
import CustomersScreen from './src/screens/CustomersScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import AppLockScreen from './src/screens/AppLockScreen';

I18nManager.allowRTL(true);
I18nManager.forceRTL(false);
(Text as any).defaultProps = { style: { fontFamily: 'IRANYekanX', includeFontPadding: false, flexShrink: 1 } };

const Tab = createBottomTabNavigator();
const FONT_KEY = 'shahanee_font_family';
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
          position: 'absolute', left: 16, right: 16, bottom: 13,
          height: 70, paddingTop: 9, paddingBottom: 8,
          borderRadius: 23, backgroundColor: t.tabBar,
          borderTopWidth: 0, borderWidth: 1, borderColor: t.border,
          flexDirection: 'row-reverse',
          elevation: 13, shadowColor: '#344C48', shadowOpacity: 0.11,
          shadowRadius: 17, shadowOffset: { width: 0, height: 6 },
          direction: 'ltr',
        },
        tabBarItemStyle: { flexDirection: 'column', alignItems: 'center', justifyContent: 'center', direction: 'ltr' },
        tabBarLabelStyle: { fontFamily: 'IRANYekanX-Bold', fontSize: 10, textAlign: 'center', writingDirection: 'rtl', includeFontPadding: false, marginTop: 2 },
        tabBarIcon: ({ color, focused }) => {
          const icons: Record<string, any> = {
            home: focused ? 'home' : 'home-outline',
            orders: focused ? 'receipt' : 'receipt-outline',
            reports: focused ? 'analytics' : 'analytics-outline',
            customers: focused ? 'people' : 'people-outline',
            settings: focused ? 'settings' : 'settings-outline',
            catalog: focused ? 'cube' : 'cube-outline',
            more: focused ? 'apps' : 'apps-outline',
          };
          return <Ionicons name={icons[route.name] || 'apps-outline'} size={focused ? 23 : 21} color={color} />;
        },
      })}
    >
      <Tab.Screen name="home" component={DashboardScreen} options={{ tabBarLabel: 'خانه' }} />
      <Tab.Screen name="reports" component={ReportsScreen} options={{ tabBarLabel: 'گزارش‌ها' }} />
      <Tab.Screen name="orders" component={OrdersScreen} options={{ tabBarLabel: 'سفارش‌ها' }} />
      <Tab.Screen name="customers" component={CustomersScreen} options={{ tabBarLabel: 'مشتریان' }} />
      <Tab.Screen name="settings" component={SettingsScreen} options={{ tabBarLabel: 'تنظیمات' }} />
      <Tab.Screen name="catalog" component={CatalogScreen} options={{ tabBarLabel: 'کالاها' }} />
      <Tab.Screen name="more" component={MoreScreen} options={{ tabBarButton: () => null }} />
    </Tab.Navigator>
  );
}

function Root() {
  const { user, ready, locked } = useAuth();
  const t = useTheme();
  if (!ready) return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: t.bg }}><ActivityIndicator color={t.teal} /></View>;
  return <NavigationContainer key={user ? `authenticated-${user.id}` : 'guest'}>{user ? (locked ? <AppLockScreen /> : <Tabs />) : <LoginScreen />}</NavigationContainer>;
}

function AppShell() {
  const { resolved } = useThemeMode();
  return <><StatusBar style={resolved === 'dark' ? 'light' : 'dark'} /><Root /></>;
}

export default function App() {
  const [fontChoice, setFontChoice] = useState<'yekan' | 'shabnam' | 'iransans' | null>(null);
  useEffect(() => {
    SecureStore.getItemAsync(FONT_KEY).then(value => {
      setFontChoice(value === 'shabnam' || value === 'iransans' ? value : 'yekan');
    }).catch(() => setFontChoice('yekan'));
  }, []);
  const [loaded, fontError] = useFonts({
    IRANYekanX: fontChoice === 'shabnam' ? require('./assets/fonts/Shabnam.ttf') : fontChoice === 'iransans' ? require('./assets/fonts/irsans.ttf') : require('./assets/fonts/IRANYekanX-Regular.ttf'),
    'IRANYekanX-Bold': fontChoice === 'shabnam' ? require('./assets/fonts/Shabnam-Bold.ttf') : fontChoice === 'iransans' ? require('./assets/fonts/irsansb.ttf') : require('./assets/fonts/IRANYekanX-Bold.ttf'),
  });
  if (fontChoice === null) return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F8F6F1' }}><ActivityIndicator size="large" color="#159F9B" /><Text style={{ marginTop: 14, color: '#263438' }}>در حال آماده‌سازی شاهانه…</Text></View>;
  if (!loaded && !fontError) return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F8F6F1' }}><ActivityIndicator size="large" color="#159F9B" /><Text style={{ marginTop: 14, color: '#263438' }}>در حال آماده‌سازی شاهانه…</Text></View>;
  return <ThemeProvider><AuthProvider><AppShell /></AuthProvider></ThemeProvider>;
}
