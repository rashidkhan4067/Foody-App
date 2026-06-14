import React, { useState } from 'react';
import { 
  View, 
  Text, 
  ScrollView, 
  StyleSheet, 
  Pressable, 
  TextInput, 
  ActivityIndicator,
  Platform,
  KeyboardAvoidingView
} from 'react-native';
import { Trash2, Plus, Minus, MapPin, Ticket, ChevronRight, X } from 'lucide-react-native';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import colors from '../theme/colors';

export const CartScreen = ({ navigation }) => {
  const { 
    cartItems, 
    restaurantName, 
    addToCart, 
    removeFromCart, 
    clearCart,
    applyPromo, 
    removePromo, 
    appliedPromo, 
    promoCode,
    getTotals, 
    checkout 
  } = useCart();

  const { profile } = useAuth();
  const { showToast } = useToast();
  const [couponText, setCouponText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const totals = getTotals();

  // ----------------------------------------------------
  // HANDLERS
  // ----------------------------------------------------
  const handleApplyCoupon = () => {
    if (!couponText.trim()) {
      showToast('Please enter a coupon code.', 'warning');
      return;
    }
    applyPromo(couponText.trim());
    setCouponText('');
  };

  const handlePlaceOrder = async () => {
    if (!profile?.address) {
      showToast('Please set your delivery address in Profile first.', 'danger');
      navigation.navigate('Profile');
      return;
    }

    setIsSubmitting(true);
    try {
      const placedOrder = await checkout(profile.address);
      if (placedOrder) {
        // Navigate to Order Tracking with order ID
        navigation.navigate('OrderTracking', { orderId: placedOrder.id });
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <View style={styles.emptyIconContainer}>
          <Text style={styles.emptyIcon}>🛍️</Text>
        </View>
        <Text style={styles.emptyTitle}>Your Cart is Empty</Text>
        <Text style={styles.emptySubtitle}>Add some delicious meals from your favorite spots to place an order!</Text>
        <Pressable 
          style={({ pressed }) => [
            styles.browseButton,
            pressed && styles.browseButtonPressed
          ]}
          onPress={() => navigation.navigate('Main', { screen: 'HomeStack' })}
        >
          <Text style={styles.browseButtonText}>Browse Restaurants</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Header Restaurant Info */}
        <View style={styles.restHeader}>
          <View style={{ flex: 1, marginRight: 12 }}>
            <Text style={styles.restHeaderLabel}>Ordering From</Text>
            <Text style={styles.restHeaderName}>{restaurantName}</Text>
          </View>
          <Pressable onPress={clearCart} style={styles.clearButton}>
            <Trash2 size={15} color={colors.danger} />
            <Text style={styles.clearText}>Clear Cart</Text>
          </Pressable>
        </View>

        {/* Cart Items List */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Selected Items</Text>
          {cartItems.map((item) => (
            <View key={item.id} style={styles.cartItemRow}>
              <View style={styles.itemInfo}>
                <Text style={styles.itemName} numberOfLines={1}>{item.name}</Text>
                <Text style={styles.itemPrice}>${item.price.toFixed(2)}</Text>
              </View>

              <View style={styles.quantityContainer}>
                <Pressable 
                  style={styles.quantityBtn}
                  onPress={() => removeFromCart(item.id)}
                >
                  <Minus size={11} color={colors.primary} strokeWidth={3} />
                </Pressable>
                <Text style={styles.quantityText}>{item.quantity}</Text>
                <Pressable 
                  style={styles.quantityBtn}
                  onPress={() => addToCart(item, item.restaurantId, restaurantName)}
                >
                  <Plus size={11} color={colors.primary} strokeWidth={3} />
                </Pressable>
              </View>

              <Text style={styles.itemTotal}>
                ${(item.price * item.quantity).toFixed(2)}
              </Text>
            </View>
          ))}
        </View>

        {/* Coupon Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Apply Promo Code</Text>
          {!appliedPromo ? (
            <View style={styles.couponInputContainer}>
              <Ticket size={16} color={colors.textLight} style={styles.couponIcon} />
              <TextInput 
                style={styles.couponInput}
                placeholder="Try FOODY50 or FREEDEL"
                placeholderTextColor={colors.textLight}
                value={couponText}
                onChangeText={setCouponText}
                autoCapitalize="characters"
              />
              <Pressable style={styles.couponApplyBtn} onPress={handleApplyCoupon}>
                <Text style={styles.couponApplyText}>Apply</Text>
              </Pressable>
            </View>
          ) : (
            <View style={styles.appliedPromoContainer}>
              <View style={styles.promoDetails}>
                <Ticket size={16} color={colors.success} />
                <View>
                  <Text style={styles.appliedPromoCode}>{promoCode}</Text>
                  <Text style={styles.appliedPromoDesc}>
                    {appliedPromo === 'FOODY50' ? '50% off food subtotal' : 'Free delivery fee applied'}
                  </Text>
                </View>
              </View>
              <Pressable style={styles.promoRemoveBtn} onPress={removePromo}>
                <X size={15} color={colors.textMuted} strokeWidth={2.5} />
              </Pressable>
            </View>
          )}
        </View>

        {/* Delivery Address Box */}
        <View style={styles.section}>
          <View style={styles.addressTitleRow}>
            <Text style={styles.sectionTitle}>Delivery Destination</Text>
            <Pressable 
              style={styles.editAddressBtn}
              onPress={() => navigation.navigate('Profile')}
            >
              <Text style={styles.editAddressText}>Change Address</Text>
              <ChevronRight size={13} color={colors.primary} strokeWidth={2.5} />
            </Pressable>
          </View>
          
          <View style={styles.addressCard}>
            <MapPin size={16} color={colors.primary} style={styles.addressIcon} />
            <Text style={styles.addressText} numberOfLines={2}>
              {profile?.address || 'Set your delivery location in profile settings'}
            </Text>
          </View>
        </View>

        {/* Bill Details */}
        <View style={[styles.section, styles.billSection]}>
          <Text style={styles.sectionTitle}>Bill Breakdown</Text>
          
          <View style={styles.billRow}>
            <Text style={styles.billLabel}>Item Subtotal</Text>
            <Text style={styles.billValue}>${totals.subtotal.toFixed(2)}</Text>
          </View>

          {totals.discount > 0 && (
            <View style={styles.billRow}>
              <Text style={[styles.billLabel, styles.promoDiscountText]}>Promo Discount</Text>
              <Text style={[styles.billValue, styles.promoDiscountText]}>-${totals.discount.toFixed(2)}</Text>
            </View>
          )}

          <View style={styles.billRow}>
            <Text style={styles.billLabel}>Delivery Fee</Text>
            <Text style={styles.billValue}>
              {totals.deliveryFee === 0 ? 'FREE' : `$${totals.deliveryFee.toFixed(2)}`}
            </Text>
          </View>

          <View style={styles.billRow}>
            <Text style={styles.billLabel}>GST / Sales Tax (8%)</Text>
            <Text style={styles.billValue}>${totals.tax.toFixed(2)}</Text>
          </View>

          <View style={styles.billDivider} />

          <View style={[styles.billRow, { marginTop: 4 }]}>
            <Text style={styles.billGrandLabel}>Total Amount</Text>
            <Text style={styles.billGrandValue}>${totals.total.toFixed(2)}</Text>
          </View>
        </View>

        {/* Place Order Sticky Bottom Panel */}
        <View style={styles.checkoutPanel}>
          <Pressable 
            style={({ pressed }) => [
              styles.checkoutBtn,
              pressed && styles.checkoutBtnPressed,
              isSubmitting && styles.checkoutBtnDisabled
            ]}
            onPress={handlePlaceOrder}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <ActivityIndicator color={colors.white} />
            ) : (
              <View style={styles.checkoutBtnContent}>
                <Text style={styles.checkoutBtnText}>Place Order</Text>
                <View style={styles.checkoutBtnDivider} />
                <Text style={styles.checkoutBtnTotal}>${totals.total.toFixed(2)}</Text>
              </View>
            )}
          </Pressable>
        </View>
        
        <View style={{ height: 40 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    padding: 16,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: colors.background,
  },
  emptyIconContainer: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  emptyIcon: {
    fontSize: 40,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: colors.textDark,
    marginBottom: 8,
    letterSpacing: -0.5,
  },
  emptySubtitle: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textMuted,
    textAlign: 'center',
    lineHeight: 19,
    marginBottom: 24,
    paddingHorizontal: 20,
  },
  browseButton: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingVertical: 13,
    paddingHorizontal: 24,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 3,
  },
  browseButtonPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.975 }],
  },
  browseButtonText: {
    color: colors.white,
    fontWeight: '800',
    fontSize: 14,
  },
  restHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.cardBg,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 16,
    shadowColor: '#111827',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.015,
    shadowRadius: 8,
    elevation: 1,
  },
  restHeaderLabel: {
    fontSize: 10,
    color: colors.textLight,
    textTransform: 'uppercase',
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  restHeaderName: {
    fontSize: 16,
    fontWeight: '900',
    color: colors.textDark,
    marginTop: 2,
    letterSpacing: -0.2,
  },
  clearButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderWidth: 1.5,
    borderColor: '#FFEBEA',
    backgroundColor: '#FFF5F4',
    borderRadius: 8,
  },
  clearText: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.danger,
  },
  section: {
    backgroundColor: colors.cardBg,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 16,
    shadowColor: '#111827',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.015,
    shadowRadius: 8,
    elevation: 1,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '850',
    color: colors.textDark,
    marginBottom: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  cartItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  itemInfo: {
    flex: 1,
    marginRight: 12,
  },
  itemName: {
    fontSize: 13,
    fontWeight: '750',
    color: colors.textDark,
    marginBottom: 2,
  },
  itemPrice: {
    fontSize: 11,
    color: colors.textMuted,
    fontWeight: '600',
  },
  quantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: 10,
    padding: 2,
    marginHorizontal: 12,
  },
  quantityBtn: {
    width: 24,
    height: 24,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quantityText: {
    fontSize: 13,
    fontWeight: '900',
    color: colors.textDark,
    paddingHorizontal: 8,
  },
  itemTotal: {
    fontSize: 13,
    fontWeight: '900',
    color: colors.textDark,
    width: 60,
    textAlign: 'right',
  },
  couponInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 48,
  },
  couponIcon: {
    marginRight: 8,
  },
  couponInput: {
    flex: 1,
    fontSize: 13,
    fontWeight: '700',
    color: colors.textDark,
  },
  couponApplyBtn: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: colors.primaryLight,
    borderRadius: 8,
  },
  couponApplyText: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: '900',
  },
  appliedPromoContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#E6F4EA',
    borderWidth: 1.5,
    borderColor: '#34A853' + '20',
    borderRadius: 12,
    padding: 12,
  },
  promoDetails: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  appliedPromoCode: {
    fontSize: 13,
    fontWeight: '900',
    color: '#137333',
  },
  appliedPromoDesc: {
    fontSize: 11,
    color: colors.textMuted,
    fontWeight: '600',
  },
  promoRemoveBtn: {
    padding: 4,
  },
  addressTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  editAddressBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  editAddressText: {
    fontSize: 12,
    color: colors.primary,
    fontWeight: '800',
  },
  addressCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 12,
  },
  addressIcon: {
    marginRight: 8,
  },
  addressText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textDark,
    flex: 1,
    lineHeight: 16,
  },
  billSection: {
    paddingBottom: 20,
  },
  billRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 6,
  },
  billLabel: {
    fontSize: 12,
    color: colors.textMuted,
    fontWeight: '600',
  },
  billValue: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textDark,
  },
  promoDiscountText: {
    color: colors.danger,
    fontWeight: '800',
  },
  billDivider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 10,
  },
  billGrandLabel: {
    fontSize: 14,
    fontWeight: '900',
    color: colors.textDark,
  },
  billGrandValue: {
    fontSize: 16,
    fontWeight: '950',
    color: colors.textDark,
  },
  checkoutPanel: {
    marginTop: 8,
    marginBottom: 20,
  },
  checkoutBtn: {
    backgroundColor: colors.primary,
    borderRadius: 14,
    padding: 16,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.18,
    shadowRadius: 8,
    elevation: 4,
  },
  checkoutBtnPressed: {
    opacity: 0.95,
    transform: [{ scale: 0.985 }],
  },
  checkoutBtnDisabled: {
    backgroundColor: colors.textLight,
  },
  checkoutBtnContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkoutBtnText: {
    color: colors.white,
    fontSize: 15,
    fontWeight: '900',
  },
  checkoutBtnDivider: {
    width: 1.5,
    height: 18,
    backgroundColor: 'rgba(255,255,255,0.35)',
    marginHorizontal: 16,
  },
  checkoutBtnTotal: {
    color: colors.white,
    fontSize: 15,
    fontWeight: '900',
  },
});

export default CartScreen;
