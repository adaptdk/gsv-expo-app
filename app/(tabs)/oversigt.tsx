/**
 * Lejeaftaler Tab – Rental agreements overview
 */

import React, { useState } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { GSV } from '@/constants/Colors';
import { ScreenHeader } from '@/components/shared/ScreenHeader';

// ---------------------------------------------------------------------------
// Static placeholder data matching OverviewLocationViewData
// ---------------------------------------------------------------------------

type LocationItem = {
  id: string;
  address?: string;
  zip?: string;
  city?: string;
  rentalJob?: string;
  isFavorite?: boolean;
};

const LOCATIONS: LocationItem[] = [
  {
    id: '1',
    address: 'Industriparken 42',
    zip: '2750',
    city: 'Ballerup',
    rentalJob: 'Job #R-2024-1038',
    isFavorite: true,
  },
  {
    id: '2',
    address: 'Hvidsværmervej 135',
    zip: '2610',
    city: 'Rødovre',
    rentalJob: 'Job #R-2024-0992',
  },
  {
    id: '3',
    address: 'Roskildevej 18',
    zip: '2000',
    city: 'Frederiksberg',
    rentalJob: 'Job #R-2024-1101',
  },
  {
    id: '4',
    rentalJob: 'Job #R-2024-0874',
  },
  {
    id: '5',
    address: 'Lyngbyvej 500',
    zip: '2800',
    city: 'Kongens Lyngby',
    rentalJob: 'Job #R-2024-1215',
    isFavorite: true,
  },
  {
    id: '6',
    address: 'Strandvejen 203',
    zip: '2900',
    city: 'Hellerup',
    rentalJob: 'Job #R-2024-1187',
  },
];

// Material Symbols paths (viewBox "0 -960 960 960")
const SEARCH_PATH =
  'M784-120 532-372q-30 24-69 38t-83 14q-109 0-184.5-75.5T120-580q0-109 75.5-184.5T380-840q109 0 184.5 75.5T640-580q0 44-14 83t-38 69l252 252-56 56ZM380-400q75 0 127.5-52.5T560-580q0-75-52.5-127.5T380-760q-75 0-127.5 52.5T200-580q0 75 52.5 127.5T380-400Z';
const ARROW_RIGHT_PATH =
  'M647-440H160v-80h487L423-744l57-56 320 320-320 320-57-56 224-224Z';
const STAR_PATH =
  'M480-269 314-169q-11 7-23 6t-21-8q-9-7-14-17.5t-2-22.5l45-189-149-129q-10-9-12.5-20.5T140-571q4-11 12-18t22-9l194-17 75-178q5-12 15.5-18t21.5-6q11 0 21.5 6t15.5 18l75 178 194 17q14 2 22 9t12 18q4 11 1.5 22.5T820-529L671-400l45 189q3 12-2 22.5T700-171q-9 7-21 8t-23-6L480-269Z';
const STAR_OUTLINE_PATH =
  'M480-269 314-169q-11 7-23 6t-21-8q-9-7-14-17.5t-2-22.5l45-189-149-129q-10-9-12.5-20.5T140-571q4-11 12-18t22-9l194-17 75-178q5-12 15.5-18t21.5-6q11 0 21.5 6t15.5 18l75 178 194 17q14 2 22 9t12 18q4 11 1.5 22.5T820-529L671-400l45 189q3 12-2 22.5T700-171q-9 7-21 8t-23-6L480-269Zm0-80 124 72-33-141 111-96-146-13-56-134-56 134-146 13 111 96-33 141 124-72Z';

type FilterType = 'alle' | 'favoritter';

// ---------------------------------------------------------------------------
// FilterTabs
// ---------------------------------------------------------------------------

function FilterTabs({
  active,
  onSelect,
}: {
  active: FilterType;
  onSelect: (f: FilterType) => void;
}) {
  return (
    <View style={filterStyles.container}>
      {(['alle', 'favoritter'] as FilterType[]).map((tab) => (
        <Pressable
          key={tab}
          style={[
            filterStyles.tab,
            active === tab && filterStyles.tabActive,
          ]}
          onPress={() => onSelect(tab)}
        >
          <Text
            style={[
              filterStyles.tabText,
              active === tab && filterStyles.tabTextActive,
            ]}
          >
            {tab === 'alle' ? 'Alle' : 'Favoritter'}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

const filterStyles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: GSV.grey500,
    borderRadius: 2,
    height: 44,
    overflow: 'hidden',
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: GSV.white,
  },
  tabActive: {
    backgroundColor: GSV.primaryGreen500,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: GSV.darkJungleGreen,
  },
  tabTextActive: {
    color: GSV.white,
  },
});

// ---------------------------------------------------------------------------
// LocationListItem
// ---------------------------------------------------------------------------

function LocationListItem({
  item,
  onPress,
  onToggleFavorite,
}: {
  item: LocationItem;
  onPress: () => void;
  onToggleFavorite: () => void;
}) {
  const displayAddress = item.address ?? 'Selvhentet';
  const hasAddress = !!item.address;

  return (
    <View style={listItemStyles.container}>
      <Pressable
        style={({ pressed }) => [
          listItemStyles.card,
          pressed && listItemStyles.cardPressed,
        ]}
        onPress={onPress}
      >
        <View style={listItemStyles.content}>
          <Text style={listItemStyles.address} numberOfLines={1}>
            {displayAddress}
          </Text>
          {hasAddress && (item.zip || item.city) && (
            <Text style={listItemStyles.zipCity} numberOfLines={1}>
              {[item.zip, item.city].filter(Boolean).join(' ')}
            </Text>
          )}
          {item.rentalJob && (
            <Text style={listItemStyles.rentalJob} numberOfLines={1}>
              {item.rentalJob}
            </Text>
          )}
        </View>

        <View style={listItemStyles.actions}>
          <Pressable onPress={onToggleFavorite} hitSlop={8} style={listItemStyles.starButton}>
            <Svg width={24} height={24} viewBox="0 -960 960 960">
              <Path
                d={item.isFavorite ? STAR_PATH : STAR_OUTLINE_PATH}
                fill={item.isFavorite ? GSV.yellow500Secondary : GSV.concrete500}
              />
            </Svg>
          </Pressable>
          <Svg width={24} height={24} viewBox="0 -960 960 960">
            <Path d={ARROW_RIGHT_PATH} fill={GSV.greyShades900} />
          </Svg>
        </View>
      </Pressable>
    </View>
  );
}

const listItemStyles = StyleSheet.create({
  container: {
    paddingHorizontal: 22,
    paddingBottom: 8,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: GSV.white,
    borderRadius: 2,
    borderWidth: 1,
    borderColor: GSV.grey500,
    paddingVertical: 12,
    paddingLeft: 16,
    paddingRight: 16,
    minHeight: 72,
  },
  cardPressed: {
    backgroundColor: GSV.grey200,
  },
  content: {
    flex: 1,
    gap: 2,
  },
  address: {
    fontSize: 14,
    fontWeight: '500',
    color: GSV.darkJungleGreen,
  },
  zipCity: {
    fontSize: 13,
    color: GSV.concrete500,
    marginTop: 2,
  },
  rentalJob: {
    fontSize: 13,
    color: GSV.primaryGreen500,
    fontWeight: '500',
    marginTop: 2,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  starButton: {
    padding: 4,
  },
});

// ---------------------------------------------------------------------------
// Oversigt/Lejeaftaler Screen
// ---------------------------------------------------------------------------

export default function OversigtsScreen() {
  const insets = useSafeAreaInsets();
  const [filter, setFilter] = useState<FilterType>('alle');
  const [search, setSearch] = useState('');
  const [locations, setLocations] = useState<LocationItem[]>(LOCATIONS);

  const toggleFavorite = (id: string) => {
    setLocations((prev) =>
      prev.map((loc) =>
        loc.id === id ? { ...loc, isFavorite: !loc.isFavorite } : loc,
      ),
    );
  };

  const filtered = locations.filter((loc) => {
    const matchFilter =
      filter === 'alle' || (filter === 'favoritter' && loc.isFavorite);
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q ||
      loc.address?.toLowerCase().includes(q) ||
      loc.city?.toLowerCase().includes(q) ||
      loc.rentalJob?.toLowerCase().includes(q);
    return matchFilter && matchSearch;
  });

  return (
    <View style={styles.screen}>
      <ScreenHeader title="Lejeaftaler" topInset={insets.top} />

      {/* Filter + search toolbar (white section) */}
      <View style={styles.toolbar}>
        <FilterTabs active={filter} onSelect={setFilter} />
        <View style={styles.searchBar}>
          <Svg width={20} height={20} viewBox="0 -960 960 960" style={styles.searchIcon}>
            <Path d={SEARCH_PATH} fill={GSV.concrete500} />
          </Svg>
          <TextInput
            style={styles.searchInput}
            placeholder="Søg adresse, by eller job…"
            placeholderTextColor={GSV.concrete500}
            value={search}
            onChangeText={setSearch}
            returnKeyType="search"
            clearButtonMode="while-editing"
          />
        </View>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: insets.bottom + 16 },
        ]}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>Ingen lejeaftaler fundet</Text>
          </View>
        }
        renderItem={({ item }) => (
          <LocationListItem
            item={item}
            onPress={() => {/* TODO: navigate to agreement detail */}}
            onToggleFavorite={() => toggleFavorite(item.id)}
          />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: GSV.backgroundGrey100,
  },
  toolbar: {
    backgroundColor: GSV.white,
    paddingHorizontal: 22,
    paddingVertical: 12,
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: GSV.grey500,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: GSV.inputBorderGrey,
    borderRadius: 2,
    paddingHorizontal: 10,
    gap: 8,
    height: 44,
    backgroundColor: GSV.white,
  },
  searchIcon: {},
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: GSV.darkJungleGreen,
  },
  listContent: {
    paddingTop: 8,
  },
  empty: {
    alignItems: 'center',
    paddingTop: 48,
  },
  emptyText: {
    fontSize: 14,
    color: GSV.concrete500,
  },
});
