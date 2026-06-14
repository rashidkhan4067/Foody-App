import React from 'react';
import { View, Text, Image, StyleSheet, Pressable } from 'react-native';
import { Plus, Minus } from 'lucide-react-native';
import colors from '../theme/colors';

export const FoodItemCard = ({ item, quantity = 0, onAdd, onRemove }) => {
  return (
    <View style={styles.cardContainer}>
      <View style={styles.textContainer}>
        <Text style={styles.name}>{item.name}</Text>
        <Text style={styles.description} numberOfLines={2}>
          {item.description}
        </Text>
        <Text style={styles.price}>${item.price.toFixed(2)}</Text>
      </View>

      <View style={styles.imageWrapper}>
        <Image 
          source={{ uri: item.image }} 
          style={styles.image} 
          resizeMode="cover"
        />
        
        {quantity === 0 ? (
          <Pressable 
            style={({ pressed }) => [
              styles.addButton,
              pressed && styles.buttonPressed
            ]}
            onPress={onAdd}
          >
            <Plus size={13} color={colors.primary} strokeWidth={3} />
            <Text style={styles.addButtonText}>ADD</Text>
          </Pressable>
        ) : (
          <View style={styles.quantityContainer}>
            <Pressable 
              style={styles.quantityButton} 
              onPress={onRemove}
            >
              <Minus size={11} color={colors.white} strokeWidth={3} />
            </Pressable>
            <Text style={styles.quantityText}>{quantity}</Text>
            <Pressable 
              style={styles.quantityButton} 
              onPress={onAdd}
            >
              <Plus size={11} color={colors.white} strokeWidth={3} />
            </Pressable>
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    backgroundColor: colors.cardBg,
    flexDirection: 'row',
    padding: 14,
    borderRadius: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#111827',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.02,
    shadowRadius: 8,
    elevation: 2,
  },
  textContainer: {
    flex: 1,
    marginRight: 16,
  },
  name: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.textDark,
    marginBottom: 4,
    letterSpacing: -0.2,
  },
  description: {
    fontSize: 12,
    color: colors.textMuted,
    lineHeight: 16,
    marginBottom: 10,
  },
  price: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.primary,
  },
  imageWrapper: {
    position: 'relative',
    width: 96,
    height: 96,
  },
  image: {
    width: '100%',
    height: '100%',
    borderRadius: 14,
    backgroundColor: colors.border,
  },
  addButton: {
    position: 'absolute',
    bottom: -6,
    left: '8%',
    right: '8%',
    backgroundColor: colors.white,
    borderWidth: 1.5,
    borderColor: '#FFE0DA', // Soft red border matching primary tone
    borderRadius: 10,
    paddingVertical: 5,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  buttonPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.96 }],
  },
  addButtonText: {
    color: colors.primary,
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 0.4,
  },
  quantityContainer: {
    position: 'absolute',
    bottom: -6,
    left: '4%',
    right: '4%',
    backgroundColor: colors.primary,
    borderRadius: 10,
    paddingVertical: 4,
    paddingHorizontal: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 5,
    elevation: 3,
  },
  quantityButton: {
    width: 22,
    height: 22,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quantityText: {
    color: colors.white,
    fontSize: 12,
    fontWeight: '900',
  },
});

export default FoodItemCard;
