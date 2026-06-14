import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  Image, 
  ScrollView, 
  StyleSheet, 
  Pressable, 
  FlatList,
  Dimensions
} from 'react-native';
import { ArrowLeft, Star, Clock, ShoppingCart } from 'lucide-react-native';
import { useCart } from '../context/CartContext';
import { getRestaurants } from '../services/db';
import FoodItemCard from '../components/FoodItemCard';
import SkeletonLoader from '../components/SkeletonLoader';
import colors from '../theme/colors';

const { width } = Dimensions.get('window');

export const RestaurantScreen = ({ route, navigation }) => {
  const { restaurantId } = route.params;
  const { cartItems, addToCart, removeFromCart, getTotals, restaurantId: cartRestId } = useCart();
  const [restaurant, setRestaurant] = useState(null);
  const [activeTab, setActiveTab] = useState('starters'); // starters, mains, drinks, desserts
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchRestaurant = async () => {
      setIsLoading(true);
      try {
        const data = await getRestaurants();
        const found = data.find((r) => r.id === restaurantId);
        setRestaurant(found || null);
      } catch (e) {
        console.error('Error fetching restaurant details:', e);
      } finally {
        setTimeout(() => {
          setIsLoading(false);
        }, 800);
      }
    };
    fetchRestaurant();
  }, [restaurantId]);

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <SkeletonLoader width={width} height={220} borderRadius={0} />
        <View style={{ padding: 16 }}>
          <SkeletonLoader width={220} height={24} borderRadius={4} style={{ marginBottom: 8 }} />
          <SkeletonLoader width={160} height={16} borderRadius={4} style={{ marginBottom: 20 }} />
          <View style={{ flexDirection: 'row', gap: 12, marginBottom: 24 }}>
            <SkeletonLoader width={80} height={36} borderRadius={18} />
            <SkeletonLoader width={80} height={36} borderRadius={18} />
            <SkeletonLoader width={80} height={36} borderRadius={18} />
          </View>
          <SkeletonLoader width={width - 32} height={100} borderRadius={12} style={{ marginBottom: 12 }} />
          <SkeletonLoader width={width - 32} height={100} borderRadius={12} />
        </View>
      </View>
    );
  }

  if (!restaurant) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Restaurant not found.</Text>
        <Pressable style={styles.errorButton} onPress={() => navigation.goBack()}>
          <Text style={styles.errorButtonText}>Go Back</Text>
        </Pressable>
      </View>
    );
  }

  const menuItems = restaurant.menu[activeTab] || [];
  const totals = getTotals();
  const hasItemsFromThisRest = cartRestId === restaurantId && totals.itemCount > 0;

  const tabs = [
    { id: 'starters', name: 'Starters' },
    { id: 'mains', name: 'Mains' },
    { id: 'drinks', name: 'Drinks' },
    { id: 'desserts', name: 'Desserts' },
  ];

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: hasItemsFromThisRest ? 110 : 30 }}>
        {/* Cover Photo */}
        <View style={styles.coverContainer}>
          <Image source={{ uri: restaurant.image }} style={styles.coverImage} resizeMode="cover" />
          <Pressable 
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <ArrowLeft size={18} color={colors.textDark} strokeWidth={2.5} />
          </Pressable>
        </View>

        {/* Restaurant Profile Card */}
        <View style={styles.profileContainer}>
          <View style={styles.titleRow}>
            <Text style={styles.restName}>{restaurant.name}</Text>
            <View style={styles.ratingBadge}>
              <Star size={13} color={colors.secondary} fill={colors.secondary} />
              <Text style={styles.ratingText}>{restaurant.rating.toFixed(1)}</Text>
            </View>
          </View>
          
          <Text style={styles.cuisine}>{restaurant.cuisineLabel}</Text>

          <View style={styles.dividerLine} />

          <View style={styles.detailsRow}>
            <View style={styles.detailItem}>
              <Clock size={15} color={colors.textMuted} />
              <Text style={styles.detailTextBold}>{restaurant.deliveryTime}</Text>
            </View>
            <View style={styles.verticalDivider} />
            <View style={styles.detailItem}>
              <Text style={styles.detailTextMuted}>Min. Order: </Text>
              <Text style={styles.detailTextBold}>${restaurant.minOrder.toFixed(2)}</Text>
            </View>
          </View>
        </View>

        {/* Tabs Bar */}
        <View style={styles.tabsContainer}>
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <Pressable 
                key={tab.id}
                style={[styles.tabButton, isActive && styles.tabButtonActive]}
                onPress={() => setActiveTab(tab.id)}
              >
                <Text style={[styles.tabText, isActive && styles.tabTextActive]}>
                  {tab.name}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Menu Items List */}
        <View style={styles.menuContainer}>
          {menuItems.length > 0 ? (
            menuItems.map((item) => {
              const cartItem = cartItems.find((i) => i.id === item.id);
              const qty = cartItem ? cartItem.quantity : 0;
              
              return (
                <FoodItemCard 
                  key={item.id}
                  item={item}
                  quantity={qty}
                  onAdd={() => addToCart(item, restaurant.id, restaurant.name)}
                  onRemove={() => removeFromCart(item.id)}
                />
              );
            })
          ) : (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No items available in this section.</Text>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Floating Sticky Cart Summary */}
      {hasItemsFromThisRest && (
        <View style={styles.stickyCart}>
          <View style={styles.cartInfo}>
            <View style={styles.cartIconWrapper}>
              <ShoppingCart size={18} color={colors.white} />
              <View style={styles.cartBadge}>
                <Text style={styles.cartBadgeText}>{totals.itemCount}</Text>
              </View>
            </View>
            <View>
              <Text style={styles.cartLabel}>Subtotal</Text>
              <Text style={styles.cartTotal}>${totals.subtotal.toFixed(2)}</Text>
            </View>
          </View>

          <Pressable 
            style={({ pressed }) => [
              styles.viewCartButton,
              pressed && styles.viewCartPressed
            ]}
            onPress={() => navigation.navigate('Cart')}
          >
            <Text style={styles.viewCartText}>View Cart</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: colors.background,
  },
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  errorText: {
    fontSize: 16,
    color: colors.textMuted,
    marginBottom: 16,
    fontWeight: '600',
  },
  errorButton: {
    backgroundColor: colors.primary,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
  },
  errorButtonText: {
    color: colors.white,
    fontWeight: '800',
  },
  coverContainer: {
    position: 'relative',
    height: 220,
    width: '100%',
    backgroundColor: colors.border,
  },
  coverImage: {
    width: '100%',
    height: '100%',
  },
  backButton: {
    position: 'absolute',
    top: 40,
    left: 16,
    backgroundColor: colors.white,
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#111827',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 4,
  },
  profileContainer: {
    padding: 20,
    backgroundColor: colors.cardBg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    shadowColor: '#111827',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.015,
    shadowRadius: 8,
    elevation: 1,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
    marginBottom: 4,
  },
  restName: {
    flex: 1,
    fontSize: 22,
    fontWeight: '900',
    color: colors.textDark,
    letterSpacing: -0.5,
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.secondaryLight,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 4,
  },
  ratingText: {
    fontSize: 11,
    fontWeight: '850',
    color: '#92400E',
  },
  cuisine: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.textMuted,
    marginBottom: 14,
  },
  dividerLine: {
    height: 1,
    backgroundColor: colors.border,
    marginBottom: 14,
  },
  detailsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  detailTextBold: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textDark,
  },
  detailTextMuted: {
    fontSize: 13,
    color: colors.textMuted,
    fontWeight: '500',
  },
  verticalDivider: {
    width: 1.5,
    height: 14,
    backgroundColor: colors.divider,
  },
  tabsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: colors.cardBg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: 10,
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: 'transparent',
  },
  tabButtonActive: {
    backgroundColor: colors.primaryLight,
  },
  tabText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textMuted,
  },
  tabTextActive: {
    color: colors.primary,
  },
  menuContainer: {
    padding: 16,
  },
  emptyContainer: {
    padding: 32,
    alignItems: 'center',
  },
  emptyText: {
    color: colors.textLight,
    fontSize: 13,
    fontWeight: '600',
  },
  stickyCart: {
    position: 'absolute',
    bottom: 24,
    left: 16,
    right: 16,
    backgroundColor: colors.primary,
    borderRadius: 18,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 8,
  },
  cartInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  cartIconWrapper: {
    position: 'relative',
    backgroundColor: 'rgba(255,255,255,0.2)',
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cartBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: colors.white,
    borderRadius: 8,
    width: 16,
    height: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cartBadgeText: {
    color: colors.primary,
    fontSize: 9,
    fontWeight: '900',
  },
  cartLabel: {
    fontSize: 10,
    color: colors.white,
    opacity: 0.85,
    fontWeight: '600',
  },
  cartTotal: {
    fontSize: 15,
    fontWeight: '900',
    color: colors.white,
  },
  viewCartButton: {
    backgroundColor: colors.white,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  viewCartPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.96 }],
  },
  viewCartText: {
    color: colors.primary,
    fontWeight: '900',
    fontSize: 13,
  },
});

export default RestaurantScreen;
