import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  Alert,
  StyleSheet,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { getAuthData } from '../services/auth';
import { NavigationProp, useNavigation } from '@react-navigation/native';
import { RootStackParamList } from '../types/navigation';
import { io } from 'socket.io-client';
import Feather from 'react-native-vector-icons/Feather';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const API_BASE_URL = 'http://192.168.1.104:5000';

type Notification = {
  _id: string;
  user: { email: string; displayName: string; id: string };
  course: { _id: string; title: string };
  status: 'pending' | 'approved' | 'declined';
  createdAt?: string;
};

const COLORS = {
  primary: '#087E8B',
  primaryDark: '#0B3954',
  text: '#1C1C1C',
  sub: '#6E6E6E',
  bg: '#F8F1F1',
  white: '#FFFFFF',
  border: '#E7ECEE',
  success: '#10B981',
  danger: '#EF4444',
  warning: '#F59E0B',
  pending: '#F59E0B',
  approved: '#10B981',
  declined: '#EF4444',
};

const NotificationsScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const insets = useSafeAreaInsets();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [socket, setSocket] = useState<any>(null);

  const fetchNotifications = async () => {
    try {
      const { token, user } = await getAuthData();
      if (!token || !user) {
        Alert.alert('Error', 'Please log in to view notifications');
        return;
      }

      const response = await fetch(`${API_BASE_URL}/api/notifications/my-notifications`, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to load notifications: ${response.status}`);
      }

      const data = await response.json();
      setNotifications(data.notifications.filter((n: Notification) => n.status !== 'declined')); // Filter out declined
    } catch (error) {
      console.error('Error fetching notifications:', error);
      Alert.alert('Error', 'Failed to load notifications');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    const socketIo = io(API_BASE_URL, {
      transports: ['websocket'],
      reconnection: true,
      reconnectionAttempts: 5,
    });
    setSocket(socketIo);

    const initializeNotifications = async () => {
      const { user } = await getAuthData();
      if (user) {
        socketIo.emit('join', user.id);
        console.log('Joined room:', user.id);
      }
      await fetchNotifications();
    };

    initializeNotifications();

    socketIo.on('newNotification', (notification: Notification) => {
      console.log('Received new notification:', notification);
      setNotifications((prev) => [notification, ...prev]);
    });

    socketIo.on('notificationUpdated', (updatedNotification: Notification) => {
      console.log('Received updated notification:', updatedNotification);
      setNotifications((prev) =>
        updatedNotification.status === 'declined'
          ? prev.filter((n) => n._id !== updatedNotification._id) // Remove declined
          : prev.map((n) => (n._id === updatedNotification._id ? updatedNotification : n))
      );
    });

    return () => {
      socketIo.disconnect();
      console.log('Socket disconnected');
    };
  }, []);

const onRefresh = async () => {
  setRefreshing(true);
  await fetchNotifications();
};

// handleAction is declared later with enhanced logging and confirmation UI
// In your processAction function, update the success handling:
const processAction = async (notificationId: string, action: 'approve' | 'decline') => {
  console.log('🚀 processAction started:', { notificationId, action });
  
  try {
    console.log('📱 Step 1: Getting auth data...');
    const { token, user } = await getAuthData();
    console.log('📱 Auth data retrieved:', { 
      hasToken: !!token, 
      userEmail: user?.email,
      userId: user?.id 
    });
    
    if (!token) {
      console.log('❌ No token found');
      Alert.alert('Error', 'Please log in to process requests');
      return;
    }

    console.log('📱 Step 2: Preparing API request...');
    const url = `${API_BASE_URL}/api/notifications/purchase/${notificationId}`;
    console.log('📱 API URL:', url);
    
    console.log('📱 Step 3: Making fetch request...');
    const response = await fetch(url, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ action }),
    });

    console.log('📱 Step 4: Got response:', {
      status: response.status,
      statusText: response.statusText,
      ok: response.ok
    });
    
    if (response.ok) {
      console.log('✅ API call successful');
      const result = await response.json();
      console.log('✅ Response data:', result);
    } else {
      console.log('❌ API error response');
      const errorText = await response.text();
      console.log('❌ Error response body:', errorText);
      throw new Error(`Failed to process request: ${response.status} - ${errorText}`);
    }
  } catch (error: any) {
    console.error('💥 Error in processAction:', error);
    Alert.alert('Error', error.message || 'Failed to process request. Please try again.');
  }
};

const handleAction = async (notificationId: string, action: 'approve' | 'decline', userName: string, courseTitle: string) => {
  console.log('🎯 handleAction called directly:', { action, userName, notificationId, courseTitle });

  try {
    console.log('📱 Step 1: Getting auth data...');
    const { token, user } = await getAuthData();
    console.log('📱 Auth data:', { hasToken: !!token, userEmail: user?.email });

    if (!token) {
      Alert.alert('Error', 'Please log in to process requests');
      return;
    }

    console.log('📱 Step 2: Making API request to:', `${API_BASE_URL}/api/notifications/purchase/${notificationId}`);

    const response = await fetch(`${API_BASE_URL}/api/notifications/purchase/${notificationId}`, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ action }),
    });

    console.log('📱 Step 3: Response status:', response.status);

    if (response.ok) {
      console.log('✅ Request processed successfully!');
      // The socket will update the UI automatically
    } else {
      const errorData = await response.json();
      console.log('❌ API error:', errorData);
      const errorMessage = errorData.error.includes('User is not defined')
        ? 'Invalid user data. Please contact support.'
        : `Failed to process request: ${errorData.message || response.status}`;
      Alert.alert('Error', errorMessage);
    }
  } catch (error: any) {
    console.error('💥 Network error:', error);
    Alert.alert('Error', 'Network error. Please try again.');
  }
};

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return COLORS.pending;
      case 'approved': return COLORS.approved;
      case 'declined': return COLORS.declined;
      default: return COLORS.sub;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return 'clock';
      case 'approved': return 'check-circle';
      case 'declined': return 'x-circle';
      default: return 'bell';
    }
  };

  const renderNotification = ({ item }: { item: Notification }) => {
    const userName = item.user.displayName || item.user.email.split('@')[0];
    const statusColor = getStatusColor(item.status);
    const statusIcon = getStatusIcon(item.status);

    return (
      <View style={styles.notificationCard}>
        <View style={styles.notificationHeader}>
          <View style={[styles.iconCircle, { backgroundColor: `${statusColor}20` }]}>
            <Feather name={statusIcon} size={20} color={statusColor} />
          </View>
          <View style={styles.notificationContent}>
            <Text style={styles.userName}>{userName}</Text>
            <Text style={styles.notificationMessage}>
              wants to enroll in <Text style={styles.courseTitle}>{item.course.title}</Text>
            </Text>
          </View>
        </View>
        <View style={styles.statusRow}>
          <View style={[styles.statusBadge, { backgroundColor: `${statusColor}15` }]}>
            <Feather name={statusIcon} size={12} color={statusColor} />
            <Text style={[styles.statusText, { color: statusColor }]}>
              {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
            </Text>
          </View>
        </View>
        {item.status === 'pending' && (
          <View style={styles.actions}>
            <TouchableOpacity
              style={[styles.actionBtn, styles.approveBtn]}
              onPress={() => handleAction(item._id, 'approve', userName, item.course.title)}
              activeOpacity={0.8}
            >
              <Feather name="check" size={18} color={COLORS.white} />
              <Text style={styles.actionBtnText}>Approve</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionBtn, styles.declineBtn]}
              onPress={() => handleAction(item._id, 'decline', userName, item.course.title)}
              activeOpacity={0.8}
            >
              <Feather name="x" size={18} color={COLORS.white} />
              <Text style={styles.actionBtnText}>Decline</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    );
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Feather name="arrow-left" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Notifications</Text>
        <View style={styles.placeholder} />
      </View>
      {loading ? (
        <View style={styles.centerContent}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>Loading notifications...</Text>
        </View>
      ) : notifications.length === 0 ? (
        <View style={styles.centerContent}>
          <View style={styles.emptyIcon}>
            <Feather name="bell-off" size={48} color={COLORS.sub} />
          </View>
          <Text style={styles.emptyTitle}>No Notifications</Text>
          <Text style={styles.emptyText}>
            You don't have any enrollment requests at the moment
          </Text>
        </View>
      ) : (
        <FlatList
          data={notifications}
          keyExtractor={(item) => item._id}
          renderItem={renderNotification}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={COLORS.primary}
              colors={[COLORS.primary]}
            />
          }
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  backBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.text,
  },
  placeholder: {
    width: 40,
  },
  listContent: {
    padding: 16,
  },
  notificationCard: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  notificationHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  notificationContent: {
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 4,
  },
  notificationMessage: {
    fontSize: 14,
    color: COLORS.sub,
    lineHeight: 20,
  },
  courseTitle: {
    fontWeight: '600',
    color: COLORS.primaryDark,
  },
  statusRow: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    columnGap: 6,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  actions: {
    flexDirection: 'row',
    marginTop: 16,
    gap: 10,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    columnGap: 6,
  },
  approveBtn: {
    backgroundColor: COLORS.success,
  },
  declineBtn: {
    backgroundColor: COLORS.danger,
  },
  actionBtnText: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: '600',
  },
  centerContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  loadingText: {
    fontSize: 16,
    color: COLORS.sub,
    marginTop: 16,
  },
  emptyIcon: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: `${COLORS.sub}10`,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 15,
    color: COLORS.sub,
    textAlign: 'center',
    lineHeight: 22,
  },
});

export default NotificationsScreen;