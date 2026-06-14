import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, ActivityIndicator } from 'react-native';
import { ClipboardList } from 'lucide-react-native';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { getOrders } from '../services/db';
import OrderHistoryCard from '../components/OrderHistoryCard';
import colors from '../theme/colors';

export const OrdersListScreen = ({ navigation }) => {
  const { profile } = useAuth();
  const { addToCart } = useCart();
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const fetchOrders = async () => {
      if (!profile?.uid) return;
      setIsLoading(true);
      try {
        const history = await getOrders(profile.uid);
        setOrders(history);
      } catch (e) {
        console.error('Error fetching orders:', e);
      } finally {
        setIsLoading(false);
      }
    };

    // Refetch orders when screen is focused or profile loads
    const unsubscribe = navigation.addListener('focus', () => {
      fetchOrders();
    });

    fetchOrders();

    return unsubscribe;
  }, [navigation, profile]);

  const handleReorder = (order) => {
    if (order.items && order.items.length > 0) {
      order.items.forEach((item) => {
        addToCart(
          {
            id: item.id,
            name: item.name,
            price: item.price,
            image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=150&q=80',
            description: 'Order item replenishment',
          },
          order.restaurantId,
          order.restaurantName
        );
      });
      navigation.navigate('Cart');
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>My Orders</Text>
      </View>

      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator color={colors.primary} size="large" />
        </View>
      ) : orders.length > 0 ? (
        <ScrollView contentContainerStyle={styles.listContainer} showsVerticalScrollIndicator={false}>
          {orders.map((order) => (
            <OrderHistoryCard 
              key={order.id}
              order={order}
              onTrackPress={() => navigation.navigate('OrderTracking', { orderId: order.id })}
              onReorderPress={() => handleReorder(order)}
            />
          ))}
          <View style={{ height: 60 }} />
        </ScrollView>
      ) : (
        <View style={styles.emptyContainer}>
          <ClipboardList size={48} color={colors.textLight} />
          <Text style={styles.emptyTitle}>No Orders Yet</Text>
          <Text style={styles.emptySubtitle}>You haven't ordered anything yet. Browse restaurants and enjoy a tasty meal!</Text>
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
  header: {
    paddingHorizontal: 16,
    paddingTop: 24,
    paddingBottom: 12,
    backgroundColor: colors.background,
    borderBottomWidth: 1,
    borderColor: colors.border,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: colors.textDark,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listContainer: {
    padding: 16,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '850',
    color: colors.textDark,
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 12,
    color: colors.textMuted,
    textAlign: 'center',
    lineHeight: 18,
  },
});

export default OrdersListScreen;
