import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  StyleSheet, 
  Pressable, 
  Image, 
  ScrollView, 
  ActivityIndicator,
  Alert
} from 'react-native';
import { Camera, LogOut, Phone, MapPin, User, Mail, ClipboardList } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { getOrders, uploadProfileAvatar } from '../services/db';
import OrderHistoryCard from '../components/OrderHistoryCard';
import colors from '../theme/colors';

export const ProfileScreen = ({ navigation }) => {
  const { profile, updateProfileDetails, logout, isDemoMode } = useAuth();
  const { addToCart } = useCart();
  const { showToast } = useToast();

  const [name, setName] = useState(profile?.name || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [address, setAddress] = useState(profile?.address || '');
  const [avatar, setAvatar] = useState(profile?.avatar || '');

  const [orders, setOrders] = useState([]);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isLoadingOrders, setIsLoadingOrders] = useState(false);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);

  useEffect(() => {
    if (profile) {
      setName(profile.name || '');
      setPhone(profile.phone || '');
      setAddress(profile.address || '');
      setAvatar(profile.avatar || '');
      fetchUserOrders();
    }
  }, [profile]);

  const fetchUserOrders = async () => {
    if (!profile?.uid) return;
    setIsLoadingOrders(true);
    try {
      const history = await getOrders(profile.uid);
      setOrders(history);
    } catch (e) {
      console.error('Error fetching order history:', e);
    } finally {
      setIsLoadingOrders(false);
    }
  };

  const handleSaveDetails = async () => {
    if (!name.trim() || !phone.trim() || !address.trim()) {
      showToast('All fields must be filled.', 'danger');
      return;
    }

    setIsUpdating(true);
    try {
      await updateProfileDetails({
        name: name.trim(),
        phone: phone.trim(),
        address: address.trim(),
      });
    } catch (e) {
      console.error(e);
    } finally {
      setIsUpdating(false);
    }
  };

  const handlePickAvatar = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        showToast('Storage permission is required to upload photos.', 'danger');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.7,
      });

      if (!result.canceled && result.assets && result.assets[0].uri) {
        const selectedUri = result.assets[0].uri;
        setIsUploadingPhoto(true);
        showToast('Uploading profile image...', 'info');

        const downloadUrl = await uploadProfileAvatar(profile.uid, selectedUri);
        await updateProfileDetails({ avatar: downloadUrl });
        setAvatar(downloadUrl);
        setIsUploadingPhoto(false);
      }
    } catch (error) {
      console.error('Image picker error:', error);
      showToast('Photo upload failed.', 'danger');
      setIsUploadingPhoto(false);
    }
  };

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
      showToast(`Copied items from ${order.restaurantName}!`, 'success');
      navigation.navigate('Cart');
    }
  };

  const hasChanges = 
    name.trim() !== (profile?.name || '') ||
    phone.trim() !== (profile?.phone || '') ||
    address.trim() !== (profile?.address || '');

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Profile Header */}
      <View style={styles.headerCard}>
        <View style={styles.avatarWrapper}>
          {avatar ? (
            <Image source={{ uri: avatar }} style={styles.avatarImage} />
          ) : (
            <View style={styles.avatarPlaceholder}>
              <User size={38} color={colors.primary} />
            </View>
          )}
          {isUploadingPhoto ? (
            <View style={styles.uploadingOverlay}>
              <ActivityIndicator color={colors.white} />
            </View>
          ) : (
            <Pressable style={styles.cameraIconBtn} onPress={handlePickAvatar}>
              <Camera size={13} color={colors.white} />
            </Pressable>
          )}
        </View>

        <Text style={styles.profileEmail}>{profile?.email}</Text>
        {isDemoMode && (
          <View style={styles.demoBadge}>
            <Text style={styles.demoBadgeText}>DEMO MODE</Text>
          </View>
        )}
      </View>

      {/* Editable Fields Form */}
      <View style={styles.formCard}>
        <Text style={styles.sectionTitle}>Profile Details</Text>

        <View style={styles.inputRow}>
          <User size={16} color={colors.textLight} style={styles.inputIcon} />
          <TextInput 
            style={styles.textInput}
            value={name}
            onChangeText={setName}
            placeholder="Full Name"
            placeholderTextColor={colors.textLight}
          />
        </View>

        <View style={styles.inputRow}>
          <Phone size={16} color={colors.textLight} style={styles.inputIcon} />
          <TextInput 
            style={styles.textInput}
            value={phone}
            onChangeText={setPhone}
            placeholder="Phone Number"
            placeholderTextColor={colors.textLight}
            keyboardType="phone-pad"
          />
        </View>

        <View style={[styles.inputRow, styles.multilineContainer]}>
          <MapPin size={16} color={colors.textLight} style={[styles.inputIcon, { marginTop: 14 }]} />
          <TextInput 
            style={[styles.textInput, styles.multilineInput]}
            value={address}
            onChangeText={setAddress}
            placeholder="Delivery Address"
            placeholderTextColor={colors.textLight}
            multiline
            numberOfLines={2}
          />
        </View>

        {hasChanges && (
          <Pressable 
            style={({ pressed }) => [
              styles.saveBtn,
              pressed && styles.btnPressed,
              isUpdating && styles.btnDisabled
            ]}
            onPress={handleSaveDetails}
            disabled={isUpdating}
          >
            {isUpdating ? (
              <ActivityIndicator color={colors.white} />
            ) : (
              <Text style={styles.saveBtnText}>Save Changes</Text>
            )}
          </Pressable>
        )}
      </View>

      {/* Order History Section */}
      <View style={styles.historyCard}>
        <View style={styles.historyHeader}>
          <ClipboardList size={18} color={colors.textDark} />
          <Text style={styles.sectionTitle}>Order History</Text>
        </View>

        {isLoadingOrders ? (
          <ActivityIndicator color={colors.primary} style={{ marginVertical: 20 }} />
        ) : orders.length > 0 ? (
          orders.map((order) => (
            <OrderHistoryCard 
              key={order.id}
              order={order}
              onTrackPress={() => navigation.navigate('OrderTracking', { orderId: order.id })}
              onReorderPress={() => handleReorder(order)}
            />
          ))
        ) : (
          <View style={styles.emptyHistory}>
            <Text style={styles.emptyText}>You haven't placed any orders yet.</Text>
          </View>
        )}
      </View>

      {/* Logout Button */}
      <Pressable 
        style={({ pressed }) => [
          styles.logoutBtn,
          pressed && styles.logoutPressed
        ]}
        onPress={logout}
      >
        <LogOut size={16} color={colors.danger} />
        <Text style={styles.logoutBtnText}>Log Out</Text>
      </Pressable>

      <View style={{ height: 60 }} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: 16,
  },
  headerCard: {
    backgroundColor: colors.cardBg,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    padding: 24,
    marginBottom: 16,
    marginTop: 20,
    shadowColor: '#111827',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.015,
    shadowRadius: 8,
    elevation: 2,
  },
  avatarWrapper: {
    position: 'relative',
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#111827',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 3,
  },
  avatarImage: {
    width: '100%',
    height: '100%',
    borderRadius: 45,
  },
  avatarPlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  cameraIconBtn: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: colors.primary,
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.white,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  uploadingOverlay: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.4)',
    borderRadius: 45,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileEmail: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.textDark,
    marginTop: 16,
  },
  demoBadge: {
    backgroundColor: colors.warning,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    marginTop: 8,
  },
  demoBadgeText: {
    fontSize: 9,
    fontWeight: '900',
    color: colors.white,
    letterSpacing: 0.2,
  },
  formCard: {
    backgroundColor: colors.cardBg,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 18,
    marginBottom: 16,
    shadowColor: '#111827',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.015,
    shadowRadius: 8,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '850',
    color: colors.textDark,
    marginBottom: 16,
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 16,
    marginBottom: 14,
    height: 50,
  },
  multilineContainer: {
    height: 70,
    alignItems: 'flex-start',
  },
  inputIcon: {
    marginRight: 10,
  },
  textInput: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: colors.textDark,
    height: '100%',
  },
  multilineInput: {
    paddingTop: 12,
    textAlignVertical: 'top',
  },
  saveBtn: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 3,
  },
  btnPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.985 }],
  },
  btnDisabled: {
    backgroundColor: colors.textLight,
  },
  saveBtnText: {
    color: colors.white,
    fontSize: 14,
    fontWeight: '800',
  },
  historyCard: {
    backgroundColor: colors.cardBg,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 18,
    marginBottom: 16,
    shadowColor: '#111827',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.015,
    shadowRadius: 8,
    elevation: 2,
  },
  historyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  emptyHistory: {
    paddingVertical: 20,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 13,
    color: colors.textMuted,
    fontWeight: '500',
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.cardBg,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: 14,
    padding: 15,
    gap: 8,
    marginTop: 8,
    marginBottom: 20,
    shadowColor: '#111827',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.01,
    shadowRadius: 4,
    elevation: 1,
  },
  logoutPressed: {
    backgroundColor: '#FFF5F4',
    borderColor: '#FFEBEA',
  },
  logoutBtnText: {
    color: colors.danger,
    fontSize: 14,
    fontWeight: '800',
  },
});

export default ProfileScreen;
