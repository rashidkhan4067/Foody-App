import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Pressable, Image, ScrollView } from 'react-native';
import { Phone, MessageSquare, Home, Check, MapPin, Clock } from 'lucide-react-native';
import colors from '../theme/colors';

export const OrderTrackingScreen = ({ route, navigation }) => {
  const { orderId } = route.params || { orderId: `demo_order_${Date.now()}` };
  
  // Statuses: Confirmed, Preparing, Out for Delivery, Delivered
  const [statusIndex, setStatusIndex] = useState(0); 
  const [countdownMinutes, setCountdownMinutes] = useState(25);

  const statuses = [
    { label: 'Order Confirmed', desc: 'Your order has been received by the restaurant' },
    { label: 'Preparing Food', desc: 'The chef is cooking your delicious meal' },
    { label: 'Out for Delivery', desc: 'Rider Michael is speeding to your location' },
    { label: 'Delivered', desc: 'Enjoy your warm food!' },
  ];

  // ----------------------------------------------------
  // SIMULATION TIMERS
  // ----------------------------------------------------
  useEffect(() => {
    // Progress status every 8 seconds for visual demonstration
    const statusTimer = setInterval(() => {
      setStatusIndex((prev) => {
        if (prev < statuses.length - 1) {
          // Adjust countdown as progress happens
          setCountdownMinutes((mins) => Math.max(0, mins - 7));
          return prev + 1;
        }
        clearInterval(statusTimer);
        return prev;
      });
    }, 8000);

    // Minor countdown timer tick
    const countdownTimer = setInterval(() => {
      setCountdownMinutes((mins) => {
        if (mins > 1) return mins - 1;
        return mins;
      });
    }, 15000);

    return () => {
      clearInterval(statusTimer);
      clearInterval(countdownTimer);
    };
  }, []);

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.orderNumberLabel}>Order Tracking</Text>
          <Text style={styles.orderNumber}>{orderId}</Text>
        </View>
        <Pressable 
          style={({ pressed }) => [
            styles.homeBtn,
            pressed && styles.buttonPressed
          ]}
          onPress={() => navigation.navigate('Main', { screen: 'HomeStack' })}
        >
          <Home size={16} color={colors.primary} />
        </Pressable>
      </View>

      {/* Timer Card */}
      <View style={styles.timerCard}>
        <View style={styles.timerContent}>
          <Clock size={36} color={colors.primary} />
          <View>
            <Text style={styles.timerLabel}>Estimated Delivery</Text>
            <Text style={styles.timerTime}>
              {statusIndex === 3 ? 'Delivered 🎉' : `${countdownMinutes} - ${countdownMinutes + 5} min`}
            </Text>
          </View>
        </View>
        <View style={styles.deliveryProgressLine}>
          <View style={[
            styles.deliveryProgressFill, 
            { width: `${(statusIndex / (statuses.length - 1)) * 100}%` }
          ]} />
        </View>
      </View>

      {/* Rider Information Panel */}
      {statusIndex >= 2 && (
        <View style={styles.riderCard}>
          <Image 
            source={{ uri: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=120&q=80' }} 
            style={styles.riderImage}
          />
          <View style={styles.riderDetails}>
            <Text style={styles.riderName}>Michael Rider</Text>
            <Text style={styles.riderCarrier}>Foody Delivery Partner</Text>
          </View>
          <View style={styles.riderActions}>
            <Pressable style={styles.riderActionBtn}>
              <Phone size={15} color={colors.primary} />
            </Pressable>
            <Pressable style={styles.riderActionBtn}>
              <MessageSquare size={15} color={colors.primary} />
            </Pressable>
          </View>
        </View>
      )}

      {/* Tracking Timeline */}
      <View style={styles.timelineCard}>
        <Text style={styles.timelineTitle}>Delivery Updates</Text>
        
        <View style={styles.stepsContainer}>
          {statuses.map((step, idx) => {
            const isCompleted = idx < statusIndex;
            const isActive = idx === statusIndex;
            const isUpcoming = idx > statusIndex;

            return (
              <View key={idx} style={styles.stepRow}>
                {/* Step Connector Dots */}
                <View style={styles.iconColumn}>
                  <View style={[
                    styles.stepBadge,
                    isCompleted && styles.stepBadgeCompleted,
                    isActive && styles.stepBadgeActive,
                    isUpcoming && styles.stepBadgeUpcoming
                  ]}>
                    {isCompleted ? (
                      <Check size={11} color={colors.white} strokeWidth={3} />
                    ) : (
                      <View style={[
                        styles.innerDot,
                        isActive && styles.innerDotActive
                      ]} />
                    )}
                  </View>
                  {idx < statuses.length - 1 && (
                    <View style={[
                      styles.connectorLine,
                      isCompleted && styles.connectorLineCompleted
                    ]} />
                  )}
                </View>

                {/* Step Description */}
                <View style={styles.textColumn}>
                  <Text style={[
                    styles.stepLabel,
                    isActive && styles.stepLabelActive,
                    isUpcoming && styles.stepLabelUpcoming
                  ]}>
                    {step.label}
                  </Text>
                  <Text style={[
                    styles.stepDesc,
                    isUpcoming && styles.stepDescUpcoming
                  ]}>
                    {step.desc}
                  </Text>
                </View>
              </View>
            );
          })}
        </View>
      </View>

      {/* Delivery Map Simulation Placeholder */}
      <View style={styles.mapCard}>
        <View style={styles.mapHeader}>
          <MapPin size={16} color={colors.primary} />
          <Text style={styles.mapHeaderTitle}>Live Delivery Route</Text>
        </View>
        <View style={styles.mapPlaceholder}>
          <Text style={styles.mapText}>
            {statusIndex === 0 && '📍 Preparing courier assignment...'}
            {statusIndex === 1 && '🍽️ Order is cooking inside kitchen...'}
            {statusIndex === 2 && '🚴 Rider Michael is heading to your door!'}
            {statusIndex === 3 && '🏁 Rider arrived! Thank you for ordering.'}
          </Text>
        </View>
      </View>
      
      <View style={{ height: 40 }} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    marginTop: 20,
  },
  orderNumberLabel: {
    fontSize: 10,
    color: colors.textLight,
    textTransform: 'uppercase',
    fontWeight: '805',
    letterSpacing: 0.3,
  },
  orderNumber: {
    fontSize: 16,
    fontWeight: '900',
    color: colors.textDark,
  },
  homeBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  buttonPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.96 }],
  },
  timerCard: {
    backgroundColor: colors.cardBg,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 18,
    marginBottom: 16,
    shadowColor: '#111827',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.02,
    shadowRadius: 10,
    elevation: 2,
  },
  timerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginBottom: 16,
  },
  timerLabel: {
    fontSize: 11,
    color: colors.textMuted,
    fontWeight: '600',
  },
  timerTime: {
    fontSize: 19,
    fontWeight: '900',
    color: colors.textDark,
  },
  deliveryProgressLine: {
    height: 6,
    backgroundColor: colors.border,
    borderRadius: 3,
    overflow: 'hidden',
  },
  deliveryProgressFill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: 3,
  },
  riderCard: {
    backgroundColor: colors.cardBg,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: '#111827',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.015,
    shadowRadius: 8,
    elevation: 2,
  },
  riderImage: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: colors.border,
  },
  riderDetails: {
    flex: 1,
    marginLeft: 12,
  },
  riderName: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.textDark,
  },
  riderCarrier: {
    fontSize: 10,
    color: colors.textMuted,
    marginTop: 2,
    fontWeight: '600',
  },
  riderActions: {
    flexDirection: 'row',
    gap: 8,
  },
  riderActionBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timelineCard: {
    backgroundColor: colors.cardBg,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 18,
    marginBottom: 16,
    shadowColor: '#111827',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.02,
    shadowRadius: 10,
    elevation: 2,
  },
  timelineTitle: {
    fontSize: 14,
    fontWeight: '900',
    color: colors.textDark,
    marginBottom: 16,
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  stepsContainer: {
    paddingLeft: 4,
  },
  stepRow: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  iconColumn: {
    alignItems: 'center',
    width: 24,
    marginRight: 16,
  },
  stepBadge: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  stepBadgeCompleted: {
    backgroundColor: colors.success,
  },
  stepBadgeActive: {
    backgroundColor: colors.white,
    borderWidth: 2,
    borderColor: colors.primary,
  },
  stepBadgeUpcoming: {
    backgroundColor: colors.white,
    borderWidth: 2,
    borderColor: colors.border,
  },
  innerDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.textLight,
  },
  innerDotActive: {
    backgroundColor: colors.primary,
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  connectorLine: {
    width: 2,
    flex: 1,
    backgroundColor: colors.border,
    position: 'absolute',
    top: 22,
    bottom: -10,
  },
  connectorLineCompleted: {
    backgroundColor: colors.success,
  },
  textColumn: {
    flex: 1,
    paddingBottom: 22,
  },
  stepLabel: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.textDark,
  },
  stepLabelActive: {
    color: colors.primary,
  },
  stepLabelUpcoming: {
    color: colors.textLight,
  },
  stepDesc: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 4,
    lineHeight: 15,
    fontWeight: '600',
  },
  stepDescUpcoming: {
    color: colors.textLight,
  },
  mapCard: {
    backgroundColor: colors.cardBg,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 18,
    marginBottom: 20,
    shadowColor: '#111827',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.02,
    shadowRadius: 10,
    elevation: 2,
  },
  mapHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  mapHeaderTitle: {
    fontSize: 14,
    fontWeight: '900',
    color: colors.textDark,
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  mapPlaceholder: {
    height: 120,
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  mapText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textMuted,
  },
});

export default OrderTrackingScreen;
