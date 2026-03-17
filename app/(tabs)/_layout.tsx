import React from 'react';
import { withLayoutContext } from 'expo-router';
import { createNativeBottomTabNavigator } from '@bottom-tabs/react-navigation';

import { GSV } from '@/constants/Colors';

const TAB_ICONS = {
  home:           require('@/assets/images/tab-icons/ic_tab_home.png'),
  homeActive:     require('@/assets/images/tab-icons/ic_tab_home_green.png'),
  rentals:        require('@/assets/images/tab-icons/ic_tab_rentals.png'),
  rentalsActive:  require('@/assets/images/tab-icons/ic_tab_rentals_green.png'),
  booking:        require('@/assets/images/tab-icons/ic_tab_booking.png'),
  bookingActive:  require('@/assets/images/tab-icons/ic_tab_booking_green.png'),
  scan:           require('@/assets/images/tab-icons/ic_tab_scan.png'),
  scanActive:     require('@/assets/images/tab-icons/ic_tab_scan_green.png'),
};

const { Navigator } = createNativeBottomTabNavigator();
const NativeTabs = withLayoutContext(Navigator);

export default function TabLayout() {
  return (
    <NativeTabs
      screenOptions={{
        tabBarActiveTintColor: GSV.primaryGreen500,
      }}
    >
      <NativeTabs.Screen
        name="index"
        options={{
          title: 'Hjem',
          headerShown: false,
          tabBarIcon: ({ focused }: { focused: boolean }) => focused ? TAB_ICONS.homeActive : TAB_ICONS.home,
        }}
      />

      <NativeTabs.Screen
        name="oversigt"
        options={{
          title: 'Lejeaftaler',
          headerShown: false,
          tabBarIcon: ({ focused }: { focused: boolean }) => focused ? TAB_ICONS.rentalsActive : TAB_ICONS.rentals,
        }}
      />

      <NativeTabs.Screen
        name="booking"
        options={{
          title: 'Bestil',
          headerShown: false,
          tabBarIcon: ({ focused }: { focused: boolean }) => focused ? TAB_ICONS.bookingActive : TAB_ICONS.booking,
        }}
      />

      <NativeTabs.Screen
        name="scan"
        options={{
          title: 'Scan',
          headerShown: false,
          tabBarIcon: ({ focused }: { focused: boolean }) => focused ? TAB_ICONS.scanActive : TAB_ICONS.scan,
        }}
      />
    </NativeTabs>
  );
}
