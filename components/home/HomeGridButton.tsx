import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SvgProps } from 'react-native-svg';
import { GSV } from '@/constants/Colors';
import ArrowRightIcon from '@/assets/vector/ic_home_button_arrow_right.svg';

type Props = {
  label: string;
  Icon: React.FC<SvgProps>;
  onPress: () => void;
};

export function HomeGridButton({ label, Icon, onPress }: Props) {
  return (
    <TouchableOpacity style={styles.button} onPress={onPress} activeOpacity={0.8}>
      <View style={styles.iconRow}>
        <Icon width={40} height={40} />
      </View>
      <View style={styles.labelRow}>
        <Text style={styles.label} numberOfLines={2} adjustsFontSizeToFit>
          {label}
        </Text>
        <ArrowRightIcon width={24} height={24} />
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    flex: 1,
    backgroundColor: GSV.green700,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: GSV.green700,
    paddingVertical: 16,
    paddingHorizontal: 16,
  },
  iconRow: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    marginBottom: 8,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    flex: 1,
    fontWeight: '600',
    fontSize: 14,
    color: GSV.white,
    marginRight: 4,
  },
});
