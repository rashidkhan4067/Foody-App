import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  ScrollView, 
  StyleSheet, 
  Pressable, 
  Image, 
  FlatList,
  Dimensions
} from 'react-native';
import { Search, MapPin, SlidersHorizontal, Star } from 'lucide-react-native';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { getRestaurants } from '../services/db';
import { categories, heroBanners, popularDishes } from '../services/seedData';
import RestaurantCard from '../components/RestaurantCard';
import SkeletonLoader from '../components/SkeletonLoader';
import colors from '../theme/colors';

const { width } = Dimensions.get('window');

export const HomeScreen = ({ navigation }) => {
  const { profile } = useAuth();
  const { addToCart } = useCart();
  const [restaurants, setRestaurants] = useState([]);
  const [filteredRestaurants, setFilteredRestaurants] = useState([]);
  const [filteredDishes, setFilteredDishes] = useState(popularDishes);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchRestaurantsData = async () => {
      setIsLoading(true);
      try {
        const data = await getRestaurants();
        setRestaurants(data);
        setFilteredRestaurants(data);
      } catch (error) {
        console.error('Error fetching restaurants:', error);
      } finally {
        setTimeout(() => {
          setIsLoading(false);
        }, 1200);
      }
    };
    fetchRestaurantsData();
  }, []);

  // ----------------------------------------------------
  // FILTERING LOGIC
  // ----------------------------------------------------
  useEffect(() => {
    let resultRest = restaurants;
    let resultDish = popularDishes;

    if (selectedCategory !== 'all') {
      resultRest = restaurants.filter(
        (r) => r.cuisineType.toLowerCase() === selectedCategory.toLowerCase()
      );
      resultDish = popularDishes.filter((dish) => {
        const rest = restaurants.find((r) => r.id === dish.restaurantId);
        return rest && rest.cuisineType.toLowerCase() === selectedCategory.toLowerCase();
      });
    }

    if (searchQuery.trim() !== '') {
      const query = searchQuery.toLowerCase().trim();
      resultRest = resultRest.filter(
        (r) => r.name.toLowerCase().includes(query) || r.cuisineLabel.toLowerCase().includes(query)
      );
      resultDish = resultDish.filter(
        (d) => d.name.toLowerCase().includes(query) || d.restaurantName.toLowerCase().includes(query)
      );
    }

    setFilteredRestaurants(resultRest);
    setFilteredDishes(resultDish);
  }, [selectedCategory, searchQuery, restaurants]);

  const userGreeting = () => {
    if (profile?.name) {
      return `Hello, ${profile.name.split(' ')[0]}! 👋`;
    }
    return 'Hello, Foodie! 👋';
  };

  // ----------------------------------------------------
  // RENDER HELPERS
  // ----------------------------------------------------
  const renderCategoryChip = ({ item }) => {
    const isSelected = selectedCategory === item.id;
    return (
      <Pressable 
        style={[
          styles.categoryChip,
          isSelected && styles.categoryChipSelected
        ]}
        onPress={() => setSelectedCategory(item.id)}
      >
        <View style={[
          styles.categoryIconWrapper,
          isSelected && styles.categoryIconWrapperSelected
        ]}>
          <Text style={styles.categoryIcon}>{item.icon}</Text>
        </View>
        <Text style={[
          styles.categoryName,
          isSelected && styles.categoryNameSelected
        ]}>
          {item.name}
        </Text>
      </Pressable>
    );
  };

  const renderSkeleton = () => (
    <View style={styles.skeletonContainer}>
      <SkeletonLoader width={width - 32} height={140} borderRadius={18} style={{ marginBottom: 16 }} />
      <View style={{ flexDirection: 'row', gap: 12, marginBottom: 24 }}>
        <SkeletonLoader width={90} height={40} borderRadius={20} />
        <SkeletonLoader width={105} height={40} borderRadius={20} />
        <SkeletonLoader width={100} height={40} borderRadius={20} />
        <SkeletonLoader width={90} height={40} borderRadius={20} />
      </View>
      <SkeletonLoader width={150} height={22} borderRadius={4} style={{ marginBottom: 16 }} />
      <SkeletonLoader width={width - 32} height={250} borderRadius={18} style={{ marginBottom: 16 }} />
      <SkeletonLoader width={width - 32} height={250} borderRadius={18} />
    </View>
  );

  if (isLoading) {
    return (
      <SafeAreaWrapper>
        <View style={styles.header}>
          <View style={styles.headerWelcomeRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.welcomeGreeting}>Welcome Back</Text>
              <View style={styles.locationContainer}>
                <MapPin size={13} color={colors.primary} />
                <Text style={styles.locationValue} numberOfLines={1}>Loading address...</Text>
              </View>
            </View>
          </View>
        </View>
        {renderSkeleton()}
      </SafeAreaWrapper>
    );
  }

  const featuredRestaurants = filteredRestaurants.filter(r => r.featured);

  return (
    <SafeAreaWrapper>
      <ScrollView 
        style={styles.container} 
        showsVerticalScrollIndicator={false}
        stickyHeaderIndices={[1]}
      >
        {/* Header Section */}
        <View style={styles.header}>
          <View style={styles.headerWelcomeRow}>
            <View style={{ flex: 1, marginRight: 12 }}>
              <Text style={styles.welcomeGreeting}>{userGreeting()}</Text>
              <View style={styles.locationContainer}>
                <MapPin size={13} color={colors.primary} />
                <Text style={styles.locationValue} numberOfLines={1}>
                  {profile?.address || 'Set your address in Profile'}
                </Text>
              </View>
            </View>
            <Pressable onPress={() => navigation.navigate('Profile')} style={styles.avatarButton}>
              {profile?.avatar ? (
                <Image source={{ uri: profile.avatar }} style={styles.avatarImage} />
              ) : (
                <View style={styles.avatarFallback}>
                  <Text style={styles.avatarFallbackText}>
                    {profile?.name ? profile.name.charAt(0).toUpperCase() : 'U'}
                  </Text>
                </View>
              )}
            </Pressable>
          </View>
        </View>

        {/* Search Bar - Sticky Header */}
        <View style={styles.searchContainer}>
          <View style={styles.searchBarWrapper}>
            <View style={styles.searchBar}>
              <Search size={18} color={colors.textLight} />
              <TextInput 
                style={styles.searchInput}
                placeholder="Search restaurants, cuisines, dishes..."
                placeholderTextColor={colors.textLight}
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
            </View>
            <Pressable style={styles.filterButton}>
              <SlidersHorizontal size={16} color={colors.primary} strokeWidth={2.5} />
            </Pressable>
          </View>
        </View>

        {/* Hero Promos Banner */}
        <View style={styles.bannerContainer}>
          <FlatList
            data={heroBanners}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <View style={[styles.bannerCard, { backgroundColor: item.color }]}>
                <View style={styles.bannerTextContainer}>
                  <View style={styles.promoBadge}>
                    <Text style={styles.promoBadgeText}>PROMO</Text>
                  </View>
                  <Text style={styles.bannerTitle}>{item.title}</Text>
                  <Text style={styles.bannerDesc} numberOfLines={2}>
                    {item.description}
                  </Text>
                </View>
                <Image source={{ uri: item.image }} style={styles.bannerImage} />
              </View>
            )}
          />
        </View>

        {/* Categories Section */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Explore Categories</Text>
        </View>
        <FlatList
          data={categories}
          horizontal
          showsHorizontalScrollIndicator={false}
          renderItem={renderCategoryChip}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.categoriesList}
        />

        {/* Featured Restaurants (Horizontal) */}
        {featuredRestaurants.length > 0 && (
          <View>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Featured Culinary Spots</Text>
            </View>
            <FlatList
              data={featuredRestaurants}
              horizontal
              showsHorizontalScrollIndicator={false}
              keyExtractor={(item) => item.id}
              contentContainerStyle={styles.featuredList}
              renderItem={({ item }) => (
                <View style={styles.featuredCardWrapper}>
                  <RestaurantCard 
                    restaurant={item} 
                    onPress={() => navigation.navigate('Restaurant', { restaurantId: item.id })}
                  />
                </View>
              )}
            />
          </View>
        )}

        {/* Popular Dishes */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Popular Today</Text>
        </View>
        {filteredDishes.length > 0 ? (
          <View style={styles.dishesGrid}>
            {filteredDishes.map((dish) => (
              <Pressable 
                key={dish.id} 
                style={styles.dishCard}
                onPress={() => navigation.navigate('Restaurant', { restaurantId: dish.restaurantId })}
              >
                <Image source={{ uri: dish.image }} style={styles.dishImage} />
                <View style={styles.dishInfo}>
                  <Text style={styles.dishName} numberOfLines={1}>{dish.name}</Text>
                  <Text style={styles.dishRest} numberOfLines={1}>{dish.restaurantName}</Text>
                  <View style={styles.dishFooter}>
                    <Text style={styles.dishPrice}>${dish.price.toFixed(2)}</Text>
                    <View style={styles.dishRating}>
                      <Star size={10} color={colors.secondary} fill={colors.secondary} />
                      <Text style={styles.dishRatingText}>{dish.rating.toFixed(1)}</Text>
                    </View>
                  </View>
                </View>
              </Pressable>
            ))}
          </View>
        ) : (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No dishes found matching your criteria.</Text>
          </View>
        )}

        {/* All Restaurants List */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>All Restaurants</Text>
        </View>
        <View style={styles.allRestaurantsContainer}>
          {filteredRestaurants.length > 0 ? (
            filteredRestaurants.map((item) => (
              <RestaurantCard 
                key={item.id} 
                restaurant={item}
                onPress={() => navigation.navigate('Restaurant', { restaurantId: item.id })}
              />
            ))
          ) : (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No restaurants found matching your criteria.</Text>
            </View>
          )}
        </View>
        
        {/* Extra spacing at the bottom */}
        <View style={{ height: 80 }} />
      </ScrollView>
    </SafeAreaWrapper>
  );
};

const SafeAreaWrapper = ({ children }) => (
  <View style={styles.safeContainer}>
    {children}
  </View>
);

const styles = StyleSheet.create({
  safeContainer: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 18,
    paddingBottom: 8,
    backgroundColor: colors.background,
  },
  headerWelcomeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  welcomeGreeting: {
    fontSize: 22,
    fontWeight: '900',
    color: colors.textDark,
    letterSpacing: -0.5,
    marginBottom: 4,
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  locationValue: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textMuted,
    maxWidth: '90%',
  },
  avatarButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: colors.white,
    shadowColor: '#111827',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  avatarFallback: {
    width: '100%',
    height: '100%',
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarFallbackText: {
    color: colors.primary,
    fontWeight: '900',
    fontSize: 16,
  },
  searchContainer: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: colors.background,
  },
  searchBarWrapper: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.cardBg,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 50,
    shadowColor: '#111827',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.015,
    shadowRadius: 8,
    elevation: 1,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 13,
    fontWeight: '600',
    color: colors.textDark,
  },
  filterButton: {
    width: 50,
    height: 50,
    borderRadius: 14,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 5,
    elevation: 1,
  },
  bannerContainer: {
    marginVertical: 14,
  },
  bannerCard: {
    width: width - 32,
    height: 140,
    borderRadius: 20,
    marginHorizontal: 16,
    flexDirection: 'row',
    overflow: 'hidden',
    padding: 18,
    alignItems: 'center',
  },
  bannerTextContainer: {
    flex: 1,
    justifyContent: 'center',
    zIndex: 2,
  },
  promoBadge: {
    backgroundColor: 'rgba(255,255,255,0.25)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    alignSelf: 'flex-start',
    marginBottom: 8,
  },
  promoBadgeText: {
    color: colors.white,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.3,
  },
  bannerTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: colors.white,
    marginBottom: 4,
    letterSpacing: -0.2,
  },
  bannerDesc: {
    fontSize: 11,
    color: colors.white,
    opacity: 0.9,
    fontWeight: '500',
  },
  bannerImage: {
    width: 105,
    height: 105,
    borderRadius: 16,
    marginLeft: 10,
  },
  sectionHeader: {
    paddingHorizontal: 16,
    marginTop: 18,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: colors.textDark,
    letterSpacing: -0.3,
  },
  categoriesList: {
    paddingHorizontal: 16,
    paddingBottom: 6,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.cardBg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    marginRight: 10,
    gap: 8,
    shadowColor: '#111827',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.01,
    shadowRadius: 4,
    elevation: 1,
  },
  categoryChipSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 2,
  },
  categoryIconWrapper: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryIconWrapperSelected: {
    backgroundColor: 'rgba(255,255,255,0.25)',
  },
  categoryIcon: {
    fontSize: 14,
  },
  categoryName: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textMuted,
    marginRight: 4,
  },
  categoryNameSelected: {
    color: colors.white,
  },
  featuredList: {
    paddingHorizontal: 16,
  },
  featuredCardWrapper: {
    width: width * 0.76,
    marginRight: 16,
  },
  allRestaurantsContainer: {
    paddingHorizontal: 16,
  },
  dishesGrid: {
    paddingHorizontal: 16,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
  },
  dishCard: {
    backgroundColor: colors.cardBg,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    width: (width - 44) / 2,
    overflow: 'hidden',
    shadowColor: '#111827',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.015,
    shadowRadius: 8,
    elevation: 2,
    marginBottom: 4,
  },
  dishImage: {
    width: '100%',
    height: 104,
    backgroundColor: colors.border,
  },
  dishInfo: {
    padding: 12,
  },
  dishName: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.textDark,
    letterSpacing: -0.2,
  },
  dishRest: {
    fontSize: 10,
    color: colors.textMuted,
    marginTop: 2,
    fontWeight: '600',
  },
  dishFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
  },
  dishPrice: {
    fontSize: 13,
    fontWeight: '850',
    color: colors.primary,
  },
  dishRating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: colors.secondaryLight,
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 6,
  },
  dishRatingText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#92400E',
  },
  emptyContainer: {
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  emptyText: {
    fontSize: 13,
    color: colors.textMuted,
    fontWeight: '500',
  },
  skeletonContainer: {
    padding: 16,
  },
});

export default HomeScreen;
