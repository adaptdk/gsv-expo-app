import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { GSV } from '@/constants/Colors';

type ScreenHeaderProps = {
  title: string;
  topInset?: number;
  leftAction?: React.ReactNode;
  rightAction?: React.ReactNode;
};

export function ScreenHeader({
  title,
  topInset = 0,
  leftAction,
  rightAction,
}: ScreenHeaderProps) {
  return (
    <View style={[styles.header, { paddingTop: topInset + 12 }]}>
      <View style={styles.side}>{leftAction}</View>
      <Text style={styles.title} numberOfLines={1}>
        {title}
      </Text>
      <View style={styles.side}>{rightAction}</View>
    </View>
  );
}

type HeaderIconButtonProps = {
  children: React.ReactNode;
  onPress?: () => void;
};

export function HeaderIconButton({ children, onPress }: HeaderIconButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      hitSlop={12}
      style={({ pressed }) => [styles.iconButton, pressed && styles.iconButtonPressed]}
    >
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: GSV.primaryGreen500,
    paddingBottom: 14,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    flex: 1,
    color: GSV.white,
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
  },
  side: {
    width: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconButton: {
    padding: 4,
  },
  iconButtonPressed: {
    opacity: 0.7,
  },
});
