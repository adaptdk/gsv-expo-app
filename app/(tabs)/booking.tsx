/**
 * Booking Tab – Browse equipment categories and book rentals
 */

import React, { useState } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import Svg, { Path } from 'react-native-svg';

import { GSV } from '@/constants/Colors';
import { ScreenHeader, HeaderIconButton } from '@/components/shared/ScreenHeader';

// ---------------------------------------------------------------------------
// Static placeholder category data
// ---------------------------------------------------------------------------

type CategoryItem = {
  id: string;
  title: string;
  hasDiscount?: boolean;
  children?: CategoryItem[];
};

const CATEGORIES: CategoryItem[] = [
  {
    id: 'c1',
    title: 'Containere',
    children: [
      { id: 'c1-1', title: 'Container 4 m³' },
      { id: 'c1-2', title: 'Container 7 m³' },
      { id: 'c1-3', title: 'Container 10 m³' },
      { id: 'c1-4', title: 'Container 12 m³' },
    ],
  },
  {
    id: 'c2',
    title: 'Maskiner',
    children: [
      { id: 'c2-1', title: 'Minigravemaskine' },
      { id: 'c2-2', title: 'Gummihjulslæsser' },
      { id: 'c2-3', title: 'Dumper' },
    ],
  },
  {
    id: 'c3',
    title: 'Hejs & Lift',
    children: [
      { id: 'c3-1', title: 'Teleskoplift', hasDiscount: true },
      { id: 'c3-2', title: 'Saxlift' },
      { id: 'c3-3', title: 'Mastklimber' },
    ],
  },
  {
    id: 'c4',
    title: 'Stillads',
    children: [
      { id: 'c4-1', title: 'Rulstillads' },
      { id: 'c4-2', title: 'Facadestillads' },
    ],
  },
  {
    id: 'c5',
    title: 'Pumper',
    children: [
      { id: 'c5-1', title: 'Membranpumpe' },
      { id: 'c5-2', title: 'Centrifugalpumpe' },
    ],
  },
  {
    id: 'c6',
    title: 'El & Varme',
    children: [
      { id: 'c6-1', title: 'Generator' },
      { id: 'c6-2', title: 'Lysstreng' },
      { id: 'c6-3', title: 'Varmeblæser' },
    ],
  },
];

// Material Symbols path for chevron down (viewBox "0 -960 960 960")
const CHEVRON_DOWN_PATH = 'M480-345 240-585l56-56 184 184 184-184 56 56-240 240Z';
const CHEVRON_RIGHT_PATH = 'M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z';
const ARROW_RIGHT_PATH = 'M647-440H160v-80h487L423-744l57-56 320 320-320 320-57-56 224-224Z';
const SEARCH_PATH = 'M784-120 532-372q-30 24-69 38t-83 14q-109 0-184.5-75.5T120-580q0-109 75.5-184.5T380-840q109 0 184.5 75.5T640-580q0 44-14 83t-38 69l252 252-56 56ZM380-400q75 0 127.5-52.5T560-580q0-75-52.5-127.5T380-760q-75 0-127.5 52.5T200-580q0 75 52.5 127.5T380-400Z';
const CART_PATH = 'M280-80q-33 0-56.5-23.5T200-160q0-33 23.5-56.5T280-240q33 0 56.5 23.5T360-160q0 33-23.5 56.5T280-80zm400 0q-33 0-56.5-23.5T600-160q0-33 23.5-56.5T680-240q33 0 56.5 23.5T760-160q0 33-23.5 56.5T680-80zM246-720l96 200h280l110-200H246zm-38-80h590q23 0 35 20.5t1 41.5L692-482q-11 20-29.5 31T622-440H324l-44 80h480v80H280q-45 0-68-39.5t-2-78.5l54-98-144-304H40v-80h130l38 80zm134 280h280-280z';

// ---------------------------------------------------------------------------
// Accordion row
// ---------------------------------------------------------------------------

function AccordionRow({ item }: { item: CategoryItem }) {
  const [expanded, setExpanded] = useState(false);
  const canExpand = (item.children?.length ?? 0) > 0;

  return (
    <View style={accordion.wrapper}>
      {/* Main category header */}
      <Pressable
        style={({ pressed }) => [
          accordion.categoryRow,
          pressed && accordion.categoryRowPressed,
        ]}
        onPress={() => {
          if (canExpand) setExpanded((prev) => !prev);
        }}
      >
        <View style={accordion.categoryIcon}>
          <MaterialCommunityIcons
            name="package-variant"
            size={28}
            color={GSV.primaryGreen500}
          />
        </View>

        <Text style={accordion.categoryTitle} numberOfLines={1}>
          {item.title}
        </Text>

        {item.hasDiscount && (
          <View style={accordion.discountBadge}>
            <Text style={accordion.discountText}>Online rabat</Text>
          </View>
        )}

        {canExpand && (
          <Svg
            width={24}
            height={24}
            viewBox="0 -960 960 960"
            style={accordion.chevron}
          >
            <Path
              d={expanded ? CHEVRON_DOWN_PATH : CHEVRON_RIGHT_PATH}
              fill={GSV.greyShades900}
            />
          </Svg>
        )}
      </Pressable>

      {/* Sub-categories */}
      {expanded && canExpand && (
        <View>
          {item.children!.map((child) => (
            <Pressable
              key={child.id}
              style={({ pressed }) => [
                accordion.subRow,
                pressed && accordion.subRowPressed,
              ]}
              onPress={() => {/* TODO: navigate to category products */}}
            >
              <Text style={accordion.subTitle} numberOfLines={1}>
                {child.title}
              </Text>
              {child.hasDiscount && (
                <View style={accordion.discountBadge}>
                  <Text style={accordion.discountText}>Online rabat</Text>
                </View>
              )}
              <Svg width={24} height={24} viewBox="0 -960 960 960">
                <Path d={ARROW_RIGHT_PATH} fill={GSV.greyShades900} />
              </Svg>
            </Pressable>
          ))}
        </View>
      )}
    </View>
  );
}

const accordion = StyleSheet.create({
  wrapper: {
    marginBottom: 8,
  },
  categoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: GSV.white,
    borderWidth: 1,
    borderColor: GSV.grey500,
    paddingVertical: 20,
    paddingHorizontal: 20,
    gap: 12,
  },
  categoryRowPressed: {
    backgroundColor: GSV.grey200,
  },
  categoryIcon: {
    width: 40,
    alignItems: 'center',
  },
  categoryTitle: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    color: GSV.darkJungleGreen,
  },
  chevron: {},
  discountBadge: {
    backgroundColor: GSV.yellow500Secondary,
    borderRadius: 2,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  discountText: {
    fontSize: 11,
    fontWeight: '600',
    color: GSV.darkJungleGreen,
  },
  subRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: GSV.grey300,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderBottomWidth: 1,
    borderColor: GSV.grey500,
    paddingVertical: 18,
    paddingHorizontal: 20,
    gap: 12,
  },
  subRowPressed: {
    backgroundColor: GSV.grey400,
  },
  subTitle: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: GSV.darkJungleGreen,
  },
});

// ---------------------------------------------------------------------------
// Booking Screen
// ---------------------------------------------------------------------------

export default function BookingScreen() {
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.screen}>
      <ScreenHeader
        title="Booking"
        topInset={insets.top}
        leftAction={
          <HeaderIconButton>
            <Svg width={26} height={26} viewBox="0 -960 960 960">
              <Path d={SEARCH_PATH} fill={GSV.white} />
            </Svg>
          </HeaderIconButton>
        }
        rightAction={
          <HeaderIconButton>
            <Svg width={26} height={26} viewBox="0 -960 960 960">
              <Path d={CART_PATH} fill={GSV.white} />
            </Svg>
          </HeaderIconButton>
        }
      />

      <FlatList
        data={CATEGORIES}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: insets.bottom + 16 },
        ]}
        renderItem={({ item }) => <AccordionRow item={item} />}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: GSV.backgroundGrey100,
  },
  listContent: {
    paddingTop: 8,
    paddingHorizontal: 0,
  },
});
