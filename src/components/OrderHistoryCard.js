import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Calendar, ShoppingBag, ChevronRight } from 'lucide-react-native';
import colors from '../theme/colors';

export const OrderHistoryCard = ({ order, onTrackPress, onReorderPress }) => {
  const isDelivered = order.status === 'Delivered';
  
  // Format Date
  const formatDate = (dateStr) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return dateStr;
    }
  };

  // Status Style Helper
  const getStatusBadgeStyles = (status) => {
    switch (status) {
      case 'Delivered':
        return { bg: '#E6F4EA', text: '#137333' };
      case 'Preparing':
        return { bg: '#FEF3C7', text: '#B06000' };
      case 'Out for Delivery':
        return { bg: '#E8F0FE', text: '#1A73E8' };
      default:
        return { bg: colors.primaryLight, text: colors.primary };
    }
  };

  const statusStyles = getStatusBadgeStyles(order.status);

  return (
    <View style={styles.cardContainer}>
      <View style={styles.header}>
        <View style={styles.restaurantInfo}>
          <ShoppingBag size={15} color={colors.primary} style={styles.icon} />
          <Text style={styles.restaurantName} numberOfLines={1}>
            {order.restaurantName}
          </Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: statusStyles.bg }]}>
          <Text style={[styles.statusText, { color: statusStyles.text }]}>{order.status}</Text>
        </View>
      </View>

      <View style={styles.detailsContainer}>
        <View style={styles.dateRow}>
          <Calendar size={11} color={colors.textMuted} />
          <Text style={styles.dateText}>{formatDate(order.createdAt)}</Text>
        </View>

        <Text style={styles.itemsSummary} numberOfLines={2}>
          {order.items.map(item => `${item.name} (x${item.quantity})`).join(', ')}
        </Text>
      </View>

      <View style={styles.footer}>
        <View style={styles.priceContainer}>
          <Text style={styles.priceLabel}>Total Amount</Text>
          <Text style={styles.priceValue}>${order.total.toFixed(2)}</Text>
        </View>

        {!isDelivered ? (
          <Pressable 
            style={[styles.actionButton, styles.trackButton]}
            onPress={onTrackPress}
          >
            <Text style={styles.trackButtonText}>Track</Text>
            <ChevronRight size={13} color={colors.white} strokeWidth={2.5} />
          </Pressable>
        ) : (
          <Pressable 
            style={[styles.actionButton, styles.reorderButton]}
            onPress={onReorderPress}
          >
            <Text style={styles.reorderButtonText}>Reorder</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    backgroundColor: colors.cardBg,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: '#111827',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.02,
    shadowRadius: 8,
    elevation: 2,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  restaurantInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 8,
  },
  icon: {
    marginRight: 6,
  },
  restaurantName: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.textDark,
    letterSpacing: -0.2,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.1,
  },
  detailsContainer: {
    marginBottom: 14,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginBottom: 6,
  },
  dateText: {
    fontSize: 12,
    color: colors.textMuted,
    fontWeight: '500',
  },
  itemsSummary: {
    fontSize: 12,
    color: colors.textMuted,
    lineHeight: 16,
    fontWeight: '500',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 12,
  },
  priceContainer: {
    flexDirection: 'column',
  },
  priceLabel: {
    fontSize: 10,
    color: colors.textLight,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.2,
  },
  priceValue: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.textDark,
  },
  actionButton: {
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  trackButton: {
    backgroundColor: colors.primary,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  trackButtonText: {
    color: colors.white,
    fontSize: 12,
    fontWeight: '800',
  },
  reorderButton: {
    backgroundColor: colors.white,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  reorderButtonText: {
    color: colors.textDark,
    fontSize: 12,
    fontWeight: '800',
  },
});

export default OrderHistoryCard;
