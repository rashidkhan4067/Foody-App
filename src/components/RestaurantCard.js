import React from 'react';
import { View, Text, Image, StyleSheet, Pressable } from 'react-native';
import { Star, Clock, ShoppingBag } from 'lucide-react-native';
import colors from '../theme/colors';

export const RestaurantCard = ({ restaurant, onPress }) => {
  return (
    <Pressable 
      style={({ pressed }) => [
        styles.cardContainer,
        pressed && styles.cardPressed
      ]}
      onPress={onPress}
    >
      <View style={styles.imageContainer}>
        <Image 
          source={{ uri: restaurant.image }} 
          style={styles.image}
          resizeMode="cover"
        />
        {restaurant.tags && restaurant.tags.length > 0 && (
          <View style={styles.tagContainer}>
            {restaurant.tags.map((tag, idx) => {
              const isPromo = tag.includes('OFF') || tag.includes('%');
              return (
                <View 
                  key={idx} 
                  style={[
                    styles.tag, 
                    isPromo ? styles.promoTag : styles.deliveryTag
                  ]}
                >
                  <Text style={[
                    styles.tagText,
                    isPromo ? styles.promoTagText : styles.deliveryTagText
                  ]}>
                    {tag}
                  </Text>
                </View>
              );
            })}
          </View>
        )}
      </View>

      <View style={styles.infoContainer}>
        <View style={styles.headerRow}>
          <Text style={styles.name} numberOfLines={1}>
            {restaurant.name}
          </Text>
          <View style={styles.ratingBadge}>
            <Star size={12} color={colors.secondary} fill={colors.secondary} />
            <Text style={styles.ratingText}>{restaurant.rating.toFixed(1)}</Text>
          </View>
        </View>
        
        <Text style={styles.cuisine} numberOfLines={1}>
          {restaurant.cuisineLabel}
        </Text>

        <View style={styles.dividerLine} />

        <View style={styles.metricsRow}>
          <View style={styles.metricItem}>
            <Clock size={13} color={colors.textMuted} />
            <Text style={styles.metricText}>{restaurant.deliveryTime}</Text>
          </View>

          <View style={styles.dividerDot} />

          <View style={styles.metricItem}>
            <ShoppingBag size={13} color={colors.textMuted} />
            <Text style={styles.metricText}>Min. ${restaurant.minOrder.toFixed(2)}</Text>
          </View>
        </View>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    backgroundColor: colors.cardBg,
    borderRadius: 18,
    overflow: 'hidden',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: '#111827',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.03,
    shadowRadius: 12,
    elevation: 3,
  },
  cardPressed: {
    transform: [{ scale: 0.985 }],
    opacity: 0.95,
  },
  imageContainer: {
    width: '100%',
    height: 170,
    position: 'relative',
    backgroundColor: colors.border,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  tagContainer: {
    position: 'absolute',
    top: 14,
    left: 14,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  tag: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  promoTag: {
    backgroundColor: colors.primary,
  },
  deliveryTag: {
    backgroundColor: '#E6F4EA', // Light soft emerald tint
  },
  tagText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  promoTagText: {
    color: colors.white,
  },
  deliveryTagText: {
    color: '#137333', // Deep forest green
  },
  infoContainer: {
    padding: 16,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
    gap: 12,
  },
  name: {
    flex: 1,
    fontSize: 17,
    fontWeight: '800',
    color: colors.textDark,
    letterSpacing: -0.3,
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
    fontWeight: '800',
    color: '#92400E', // Premium dark amber text
  },
  cuisine: {
    fontSize: 13,
    color: colors.textMuted,
    fontWeight: '500',
    marginBottom: 12,
  },
  dividerLine: {
    height: 1,
    backgroundColor: colors.border,
    marginBottom: 12,
  },
  metricsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  metricItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  metricText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textMuted,
  },
  dividerDot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: colors.divider,
  },
});

export default RestaurantCard;
