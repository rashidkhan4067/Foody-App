import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, ScrollView, StyleSheet, Pressable, Image, FlatList, Dimensions } from 'react-native';
import { Search as SearchIcon, Compass, Star } from 'lucide-react-native';
import { getRestaurants } from '../services/db';
import { categories, popularDishes } from '../services/seedData';
import colors from '../theme/colors';

const { width } = Dimensions.get('window');

export const SearchScreen = ({ navigation }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [allRestaurants, setAllRestaurants] = useState([]);
  const [allDishes, setAllDishes] = useState([]);
  
  const [filteredRest, setFilteredRest] = useState([]);
  const [filteredDishes, setFilteredDishes] = useState([]);

  useEffect(() => {
    const loadData = async () => {
      try {
        const data = await getRestaurants();
        setAllRestaurants(data);

        // Gather all menu items across all restaurants into a single flat array for global search
        const dishesList = [];
        data.forEach((r) => {
          Object.keys(r.menu).forEach((section) => {
            r.menu[section].forEach((item) => {
              dishesList.push({
                ...item,
                restaurantId: r.id,
                restaurantName: r.name,
                rating: r.rating
              });
            });
          });
        });
        setAllDishes(dishesList);
      } catch (e) {
        console.error(e);
      }
    };
    loadData();
  }, []);

  useEffect(() => {
    let rests = allRestaurants;
    let dishes = allDishes;

    if (selectedCategory !== 'all') {
      rests = allRestaurants.filter(r => r.cuisineType === selectedCategory);
      dishes = allDishes.filter((d) => {
        const r = allRestaurants.find(res => res.id === d.restaurantId);
        return r && r.cuisineType === selectedCategory;
      });
    }

    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase().trim();
      rests = rests.filter(r => r.name.toLowerCase().includes(q) || r.cuisineLabel.toLowerCase().includes(q));
      dishes = dishes.filter(d => d.name.toLowerCase().includes(q) || d.description.toLowerCase().includes(q));
    }

    setFilteredRest(rests);
    setFilteredDishes(dishes);
  }, [searchQuery, selectedCategory, allRestaurants, allDishes]);

  return (
    <View style={styles.container}>
      {/* Search Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Search</Text>
        <View style={styles.searchBar}>
          <SearchIcon size={18} color={colors.textLight} />
          <TextInput 
            style={styles.searchInput}
            placeholder="Search restaurants, burgers, desserts..."
            placeholderTextColor={colors.textLight}
            value={searchQuery}
            onChangeText={setSearchQuery}
            autoFocus
          />
        </View>
      </View>

      {/* Category Slider */}
      <View style={styles.categoriesSection}>
        <FlatList
          data={categories}
          horizontal
          showsHorizontalScrollIndicator={false}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.categoryList}
          renderItem={({ item }) => {
            const isSelected = selectedCategory === item.id;
            return (
              <Pressable 
                style={[styles.chip, isSelected && styles.chipSelected]}
                onPress={() => setSelectedCategory(item.id)}
              >
                <Text style={styles.chipText}>{item.icon} {item.name}</Text>
              </Pressable>
            );
          }}
        />
      </View>

      <ScrollView style={styles.resultsContainer} showsVerticalScrollIndicator={false}>
        {/* Restaurants Results */}
        {filteredRest.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Restaurants</Text>
            {filteredRest.map((r) => (
              <Pressable 
                key={r.id} 
                style={styles.restRow}
                onPress={() => navigation.navigate('HomeStack', { screen: 'Restaurant', params: { restaurantId: r.id } })}
              >
                <Image source={{ uri: r.image }} style={styles.restImage} />
                <View style={styles.restInfo}>
                  <Text style={styles.restName}>{r.name}</Text>
                  <Text style={styles.restCuisine}>{r.cuisineLabel}</Text>
                  <View style={styles.ratingRow}>
                    <Star size={12} color={colors.rating} fill={colors.rating} />
                    <Text style={styles.ratingText}>{r.rating}</Text>
                    <Text style={styles.dot}>•</Text>
                    <Text style={styles.timeText}>{r.deliveryTime}</Text>
                  </View>
                </View>
              </Pressable>
            ))}
          </View>
        )}

        {/* Food Items Results */}
        {filteredDishes.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Dishes</Text>
            <View style={styles.grid}>
              {filteredDishes.map((dish) => (
                <Pressable 
                  key={dish.id} 
                  style={styles.gridCard}
                  onPress={() => navigation.navigate('HomeStack', { screen: 'Restaurant', params: { restaurantId: dish.restaurantId } })}
                >
                  <Image source={{ uri: dish.image }} style={styles.gridImage} />
                  <View style={styles.gridInfo}>
                    <Text style={styles.gridName} numberOfLines={1}>{dish.name}</Text>
                    <Text style={styles.gridRest} numberOfLines={1}>{dish.restaurantName}</Text>
                    <Text style={styles.gridPrice}>${dish.price.toFixed(2)}</Text>
                  </View>
                </Pressable>
              ))}
            </View>
          </View>
        )}

        {filteredRest.length === 0 && filteredDishes.length === 0 && (
          <View style={styles.emptyResults}>
            <Compass size={40} color={colors.textLight} />
            <Text style={styles.emptyTextTitle}>No results found</Text>
            <Text style={styles.emptyTextSub}>Try searching for pizza, rolls, chicken, drinks, or desserts.</Text>
          </View>
        )}

        <View style={{ height: 60 }} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 24,
    paddingBottom: 12,
    backgroundColor: colors.background,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: colors.textDark,
    marginBottom: 12,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.cardBg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 48,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.02,
    shadowRadius: 4,
    elevation: 1,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 14,
    color: colors.textDark,
  },
  categoriesSection: {
    paddingVertical: 8,
    backgroundColor: colors.background,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  categoryList: {
    paddingHorizontal: 16,
  },
  chip: {
    backgroundColor: colors.cardBg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 8,
  },
  chipSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textDark,
  },
  resultsContainer: {
    flex: 1,
    padding: 16,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.textDark,
    marginBottom: 12,
  },
  restRow: {
    flexDirection: 'row',
    backgroundColor: colors.cardBg,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 10,
    marginBottom: 10,
    alignItems: 'center',
  },
  restImage: {
    width: 60,
    height: 60,
    borderRadius: 8,
    backgroundColor: colors.border,
  },
  restInfo: {
    flex: 1,
    marginLeft: 12,
  },
  restName: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textDark,
  },
  restCuisine: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 2,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  ratingText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textDark,
    marginLeft: 4,
  },
  dot: {
    fontSize: 11,
    color: colors.textLight,
    marginHorizontal: 6,
  },
  timeText: {
    fontSize: 11,
    color: colors.textMuted,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
  },
  gridCard: {
    backgroundColor: colors.cardBg,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    width: (width - 44) / 2,
    overflow: 'hidden',
  },
  gridImage: {
    width: '100%',
    height: 90,
    backgroundColor: colors.border,
  },
  gridInfo: {
    padding: 10,
  },
  gridName: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textDark,
  },
  gridRest: {
    fontSize: 10,
    color: colors.textMuted,
    marginTop: 2,
  },
  gridPrice: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.primary,
    marginTop: 6,
  },
  emptyResults: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    paddingHorizontal: 24,
  },
  emptyTextTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.textDark,
    marginTop: 16,
    marginBottom: 6,
  },
  emptyTextSub: {
    fontSize: 12,
    color: colors.textMuted,
    textAlign: 'center',
    lineHeight: 16,
  },
});

export default SearchScreen;
