import React from 'react';
import { StyleSheet, View } from 'react-native';
import { GSV } from '@/constants/Colors';

type Props = {
  numberOfImages: number;
  currentImage: number;
};

export function ImageSliderStepper({ numberOfImages, currentImage }: Props) {
  return (
    <View style={styles.row}>
      {Array.from({ length: numberOfImages }, (_, i) => (
        <View
          key={i}
          style={[
            styles.dot,
            i === currentImage ? styles.dotActive : styles.dotInactive,
            i !== numberOfImages - 1 && styles.dotSpacing,
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    height: 10,
  },
  dot: {
    height: 10,
    borderRadius: 5,
  },
  dotActive: {
    width: 25,
    backgroundColor: GSV.yellow600,
  },
  dotInactive: {
    width: 10,
    backgroundColor: GSV.yellow400,
  },
  dotSpacing: {
    marginRight: 4,
  },
});
