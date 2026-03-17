import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Dimensions,
  FlatList,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ViewToken,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import Svg, { Path } from 'react-native-svg';

import { GSV } from '@/constants/Colors';
import { HomeGridButton } from '@/components/home/HomeGridButton';
import { ImageSliderStepper } from '@/components/home/ImageSliderStepper';

import FrontLoaderIcon from '@/assets/vector/ic_front_loader.svg';
import ReorderIcon from '@/assets/vector/ic_reorder.svg';
import CancelOrderIcon from '@/assets/vector/ic_cancel_order.svg';
import ErrorBrokenIcon from '@/assets/vector/ic_error_broken.svg';

const GSV_LOGO = require('@/assets/images/gsv_logo_clean.png');

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

/** Represents a single slide in the image carousel. */
type SliderItem = {
  id: string;
  uri: string;
};

const SLIDER_ITEMS: SliderItem[] = [
  {
    id: '1',
    uri: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=800&q=80',
  },
  {
    id: '2',
    uri: 'https://images.unsplash.com/photo-1581094794329-c8112a89af12?w=800&q=80',
  },
  {
    id: '3',
    uri: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&q=80',
  },
];

const SLIDER_AUTO_ADVANCE_MS = 5000;
const SLIDER_HEIGHT = 213;

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// ---------------------------------------------------------------------------
// ImageSlider
// ---------------------------------------------------------------------------

function ImageSlider({ items }: { items: SliderItem[] }) {
  const listRef = useRef<FlatList<SliderItem>>(null);
  const currentIndexRef = useRef(0);
  const [currentIndex, setCurrentIndex] = useState(0);

  const onViewableItemsChanged = useCallback(
    ({ viewableItems }: { viewableItems: ViewToken[] }) => {
      if (viewableItems.length > 0 && viewableItems[0].index != null) {
        const idx = viewableItems[0].index;
        currentIndexRef.current = idx;
        setCurrentIndex(idx);
      }
    },
    [],
  );

  const viewabilityConfig = useRef({ viewAreaCoveragePercentThreshold: 50 });

  useEffect(() => {
    if (items.length < 2) return;
    const timer = setInterval(() => {
      const next = (currentIndexRef.current + 1) % items.length;
      listRef.current?.scrollToIndex({ index: next, animated: true });
    }, SLIDER_AUTO_ADVANCE_MS);
    return () => clearInterval(timer);
  }, [items.length]);

  return (
    <View style={sliderStyles.container}>
      <FlatList
        ref={listRef}
        data={items}
        keyExtractor={(item) => item.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig.current}
        renderItem={({ item }) => (
          <Image
            source={{ uri: item.uri }}
            style={sliderStyles.slide}
            resizeMode="cover"
          />
        )}
      />
      <View style={sliderStyles.stepper}>
        <ImageSliderStepper
          numberOfImages={items.length}
          currentImage={currentIndex}
        />
      </View>
    </View>
  );
}

const sliderStyles = StyleSheet.create({
  container: {
    marginHorizontal: 22,
    marginBottom: 8,
  },
  slide: {
    width: SCREEN_WIDTH - 44,
    height: SLIDER_HEIGHT,
    borderRadius: 8,
  },
  stepper: {
    marginTop: 12,
  },
});

// ---------------------------------------------------------------------------
// Home Header
// ---------------------------------------------------------------------------

// Material Symbols paths (viewBox "0 -960 960 960")
const ACCOUNT_CIRCLE_PATH =
  'M234-276q51-39 114-61.5T480-360q69 0 132 22.5T726-276q35-41 54.5-93T800-480q0-133-93.5-226.5T480-800q-133 0-226.5 93.5T160-480q0 59 19.5 111t54.5 93zm246-164q-59 0-99.5-40.5T340-580q0-59 40.5-99.5T480-720q59 0 99.5 40.5T620-580q0 59-40.5 99.5T480-440zm0 360q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80zm0-80q53 0 100-15.5t86-44.5q-39-29-86-44.5T480-280q-53 0-100 15.5T294-220q39 29 86 44.5T480-160zm0-360q26 0 43-17t17-43q0-26-17-43t-43-17q-26 0-43 17t-17 43q0 26 17 43t43 17zm0-60zm0 360z';

const CART_PATH =
  'M280-80q-33 0-56.5-23.5T200-160q0-33 23.5-56.5T280-240q33 0 56.5 23.5T360-160q0 33-23.5 56.5T280-80zm400 0q-33 0-56.5-23.5T600-160q0-33 23.5-56.5T680-240q33 0 56.5 23.5T760-160q0 33-23.5 56.5T680-80zM246-720l96 200h280l110-200H246zm-38-80h590q23 0 35 20.5t1 41.5L692-482q-11 20-29.5 31T622-440H324l-44 80h480v80H280q-45 0-68-39.5t-2-78.5l54-98-144-304H40v-80h130l38 80zm134 280h280-280z';

function HomeHeader({
  onProfilePress,
  onCartPress,
  topInset,
}: {
  onProfilePress: () => void;
  onCartPress: () => void;
  topInset: number;
}) {
  return (
    <View style={[headerStyles.container, { paddingTop: topInset + 12 }]}>
      <TouchableOpacity onPress={onProfilePress} hitSlop={12} style={headerStyles.iconButton}>
        <Svg width={28} height={28} viewBox="0 -960 960 960" fill={GSV.darkJungleGreen}>
          <Path d={ACCOUNT_CIRCLE_PATH} fill={GSV.darkJungleGreen} />
        </Svg>
      </TouchableOpacity>

      <Image
        source={GSV_LOGO}
        style={headerStyles.logo}
        resizeMode="contain"
      />

      <TouchableOpacity onPress={onCartPress} hitSlop={12} style={headerStyles.iconButton}>
        <Svg width={28} height={28} viewBox="0 -960 960 960" fill={GSV.darkJungleGreen}>
          <Path d={CART_PATH} fill={GSV.darkJungleGreen} />
        </Svg>
      </TouchableOpacity>
    </View>
  );
}

const headerStyles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 22,
    paddingBottom: 12,
    backgroundColor: GSV.white,
  },
  logo: {
    width: 90,
    height: 48,
  },
  iconButton: {
    padding: 4,
  },
});

// ---------------------------------------------------------------------------
// Home Screen
// ---------------------------------------------------------------------------

export default function HjemScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  return (
    <View style={styles.screen}>
      <HomeHeader
        onProfilePress={() => router.push('/profile')}
        onCartPress={() => {}}
        topInset={insets.top}
      />
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: insets.bottom + 24 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Image slider */}
        <ImageSlider items={SLIDER_ITEMS} />

        {/* Section title */}
        <Text style={styles.sectionTitle}>Hvad kan vi hjælpe med?</Text>

        {/* 2 × 2 action grid */}
        <View style={styles.grid}>
          <View style={styles.gridRow}>
            <HomeGridButton
              label="Bestil"
              Icon={FrontLoaderIcon}
              onPress={() => router.push('/(tabs)/booking')}
            />
            <View style={styles.gridGap} />
            <HomeGridButton
              label="Genbestil"
              Icon={ReorderIcon}
              onPress={() => router.push('/(tabs)/oversigt')}
            />
          </View>

          <View style={styles.gridRowGap} />

          <View style={styles.gridRow}>
            <HomeGridButton
              label="Afmeld"
              Icon={CancelOrderIcon}
              onPress={() => router.push('/(tabs)/booking')}
            />
            <View style={styles.gridGap} />
            <HomeGridButton
              label="Fejlmeld"
              Icon={ErrorBrokenIcon}
              onPress={() => router.push('/(tabs)/booking')}
            />
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: GSV.backgroundGrey100,
  },
  content: {
    paddingTop: 16,
  },
  sectionTitle: {
    fontWeight: '700',
    fontSize: 16,
    color: GSV.green800,
    paddingHorizontal: 30,
    marginBottom: 16,
    marginTop: 20,
  },
  grid: {
    paddingHorizontal: 30,
  },
  gridRow: {
    flexDirection: 'row',
  },
  gridGap: {
    width: 12,
  },
  gridRowGap: {
    height: 12,
  },
});
