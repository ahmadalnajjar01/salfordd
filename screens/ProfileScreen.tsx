import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  StatusBar,
  Platform,
  Image,
  Dimensions,
  ActivityIndicator,
  Alert,
} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { useNavigation } from '@react-navigation/native';
import type { NavigationProp } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { getStoredToken, clearStoredData, getAuthData } from '../services/auth';
import FabComponent from '../component/FabComponent';
import { RootStackParamList } from '../types/navigation';

type UserProfile = {
  id: string;
  email: string;
  name: string;
  role: 'student' | 'teacher';
  isTeacher: boolean;
  currentCourses: string[];
  history: string[];
  certificates: string[];
  avatarUrl: string;
};

const { width, height } = Dimensions.get('window');

const scale = (size: number) => (width / 375) * size;
const verticalScale = (size: number) => (height / 812) * size;
const moderateScale = (size: number, factor = 0.5) => size + (scale(size) - size) * factor;

const COLORS = {
  primary: '#00838F',
  text: '#1F2937',
  textSecondary: '#6B7280',
  textLight: '#9CA3AF',
  background: '#F3F4F6',
  white: '#FFFFFF',
  black: '#000000',
  border: '#E5E7EB',
  cardBg: '#FFFFFF',
};

const PADDING_H = 20;
const API_BASE_URL = 'http://192.168.1.104:5000/api/user';

const ProfileScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const insets = useSafeAreaInsets();

  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [storedUser, setStoredUser] = useState<any>(null);
  const [storedToken, setStoredToken] = useState<string | null>(null);

  useEffect(() => {
    const loadStoredData = async () => {
      const { token, user } = await getAuthData();
      setStoredToken(token);
      setStoredUser(user);
    };
    loadStoredData();
  }, []);

  const testAuthentication = async (token: string): Promise<boolean> => {
    try {
      const response = await fetch(`${API_BASE_URL}/test`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      return response.ok;
    } catch (err) {
      return false;
    }
  };

  const fetchProfile = async () => {
    try {
      const token = await getStoredToken();
      if (!token) {
        setError('No authentication token found. Please log in again.');
        setLoading(false);
        return;
      }

      const authWorking = await testAuthentication(token);
      if (!authWorking) {
        setLoading(false);
        return;
      }

      const response = await fetch(`${API_BASE_URL}/profile`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        if (response.status === 401) {
          setError('Session expired. Please login again.');
        } else {
          throw new Error(`Server error: ${response.status}`);
        }
        return;
      }

      const data = await response.json();
      console.log('Profile Data:', data); // Debug
      setUser(data);
      setError(null);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : String(err);
      setError(errorMessage);
      if (errorMessage.includes('Network request failed')) {
        setError('Network error. Please check your connection and try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleRetry = async () => {
    setLoading(true);
    setError(null);
    const { token, user } = await getAuthData();
    setStoredToken(token);
    setStoredUser(user);
    setTimeout(() => {
      fetchProfile();
    }, 1000);
  };

  const handleLogout = async () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            await clearStoredData();
            navigation.navigate('Login');
          },
        },
      ]
    );
  };

  const handleForceLogin = async () => {
    await clearStoredData();
    navigation.navigate('Login');
  };

  const displayUser = user || {
    id: storedUser?.id || storedUser?.uid,
    email: storedUser?.email,
    name: storedUser?.displayName || storedUser?.email?.split('@')[0] || 'User',
    role: storedUser?.role || 'student',
    isTeacher: storedUser?.isTeacher || false,
    currentCourses: [],
    history: [],
    certificates: [],
    avatarUrl: 'https://i.pravatar.cc/150?img=12',
  };

  const ORBIT_ITEMS = [
    { key: 'bookmark', icon: 'bookmark', onPress: () => navigation.navigate('CourseList', { category: 'saved' }) },
    { key: 'grid', icon: 'grid', onPress: () => navigation.navigate('CourseList', { category: 'all' }) },
    { key: 'user', icon: 'user', onPress: () => navigation.navigate('Profile') },
    { key: 'bell', icon: 'bell', onPress: () => navigation.navigate('SearchCourse') },
    { key: 'settings', icon: 'settings', onPress: () => navigation.navigate('SubscriptionPlans') },
  ] as const;

  const fabActions = ORBIT_ITEMS.map(item => ({
    key: item.key,
    icon: item.icon,
    onPress: item.onPress,
  }));

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>Loading profile...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error && !storedUser) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />
        <View style={styles.errorContainer}>
          <Feather name="user-x" size={64} color={COLORS.textLight} />
          <Text style={styles.errorText}>{error}</Text>
          <View style={styles.buttonContainer}>
            <TouchableOpacity style={styles.primaryButton} onPress={handleRetry}>
              <Text style={styles.buttonText}>Retry</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.secondaryButton} onPress={handleForceLogin}>
              <Text style={styles.secondaryButtonText}>Login Again</Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} activeOpacity={0.7} onPress={() => navigation.goBack()}>
          <Feather name="chevron-left" size={28} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Profile</Text>
        <TouchableOpacity style={styles.bellBtn} activeOpacity={0.7}>
          <Feather name="bell" size={24} color={COLORS.text} />
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 120 }]}
      >
        <View style={styles.profileCard}>
          <Image source={{ uri: displayUser.avatarUrl }} style={styles.avatar} />
          <View style={styles.profileInfo}>
            <Text style={styles.name}>{displayUser.name}</Text>
            <Text style={styles.email}>{displayUser.email}</Text>
            <Text style={styles.role}>Role: {displayUser.role}</Text>
          </View>
        </View>

        <View style={styles.menuList}>
          {displayUser.isTeacher && (
            <TouchableOpacity
              style={styles.menuItem}
              activeOpacity={0.8}
              onPress={() => navigation.navigate('Notifications')}
            >
              <View style={styles.menuLeft}>
                <View style={styles.iconContainer}>
                  <Feather name="bell" size={20} color={COLORS.primary} />
                </View>
                <Text style={styles.menuText}>Notifications</Text>
              </View>
              <View style={styles.arrowButton}>
                <Feather name="arrow-right" size={20} color={COLORS.white} />
              </View>
            </TouchableOpacity>
          )}

          <TouchableOpacity
            style={styles.menuItem}
            activeOpacity={0.8}
            onPress={() => navigation.navigate('BookmarkedCourses')}
          >
            <View style={styles.menuLeft}>
              <View style={styles.iconContainer}>
                <Feather name="bookmark" size={20} color={COLORS.primary} />
              </View>
              <Text style={styles.menuText}>Your Bookmarked Courses</Text>
            </View>
            <View style={styles.arrowButton}>
              <Feather name="arrow-right" size={20} color={COLORS.white} />
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.menuItem}
            activeOpacity={0.8}
            onPress={() => navigation.navigate('CourseList', { category: 'history' })}
          >
            <View style={styles.menuLeft}>
              <View style={styles.iconContainer}>
                <Feather name="clock" size={20} color={COLORS.primary} />
              </View>
              <Text style={styles.menuText}>Your History</Text>
            </View>
            <View style={styles.arrowButton}>
              <Feather name="arrow-right" size={20} color={COLORS.white} />
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.menuItem}
            activeOpacity={0.8}
            onPress={() => navigation.navigate('CourseList', { category: 'certificates' })}
          >
            <View style={styles.menuLeft}>
              <View style={styles.iconContainer}>
                <Feather name="award" size={20} color={COLORS.primary} />
              </View>
              <Text style={styles.menuText}>Certificates Earned</Text>
            </View>
            <View style={styles.arrowButton}>
              <Feather name="arrow-right" size={20} color={COLORS.white} />
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.menuItem}
            activeOpacity={0.8}
            onPress={() => navigation.navigate('Settings')}
          >
            <View style={styles.menuLeft}>
              <View style={styles.iconContainer}>
                <Feather name="settings" size={20} color={COLORS.primary} />
              </View>
              <Text style={styles.menuText}>Settings</Text>
            </View>
            <View style={styles.arrowButton}>
              <Feather name="arrow-right" size={20} color={COLORS.white} />
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.menuItem}
            activeOpacity={0.8}
            onPress={handleLogout}
          >
            <View style={styles.menuLeft}>
              <View style={styles.iconContainer}>
                <Feather name="log-out" size={20} color={COLORS.primary} />
              </View>
              <Text style={styles.menuText}>Logout</Text>
            </View>
            <View style={styles.arrowButton}>
              <Feather name="arrow-right" size={20} color={COLORS.white} />
            </View>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <FabComponent actions={fabActions} tint={COLORS.primary} />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
    position: 'relative',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: PADDING_H,
    paddingTop: verticalScale(16),
    paddingBottom: verticalScale(16),
    backgroundColor: COLORS.background,
  },
  backBtn: {
    width: scale(40),
    height: scale(40),
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: moderateScale(20),
    fontWeight: '600',
    color: COLORS.text,
    letterSpacing: 0.3,
  },
  bellBtn: {
    width: scale(40),
    height: scale(40),
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    paddingHorizontal: PADDING_H,
    paddingTop: verticalScale(20),
  },
  profileCard: {
    backgroundColor: COLORS.white,
    borderRadius: moderateScale(20),
    padding: scale(20),
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: verticalScale(32),
    ...Platform.select({
      ios: {
        shadowColor: COLORS.black,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 12,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  avatar: {
    width: scale(70),
    height: scale(70),
    borderRadius: scale(35),
    marginRight: scale(16),
  },
  profileInfo: {
    flex: 1,
  },
  name: {
    fontSize: moderateScale(20),
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: verticalScale(6),
  },
  email: {
    fontSize: moderateScale(14),
    color: COLORS.textSecondary,
    letterSpacing: 0.2,
  },
  role: {
    fontSize: moderateScale(14),
    color: COLORS.textSecondary,
    letterSpacing: 0.2,
  },
  menuList: {
    gap: verticalScale(16),
  },
  menuItem: {
    backgroundColor: COLORS.white,
    borderRadius: moderateScale(20),
    paddingVertical: verticalScale(20),
    paddingHorizontal: scale(20),
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    ...Platform.select({
      ios: {
        shadowColor: COLORS.black,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 12,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  menuLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(12),
  },
  iconContainer: {
    width: scale(40),
    height: scale(40),
    borderRadius: scale(20),
    backgroundColor: '#E0F2F1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuText: {
    fontSize: moderateScale(16),
    color: COLORS.text,
    fontWeight: '600',
    letterSpacing: 0.2,
  },
  arrowButton: {
    width: scale(44),
    height: scale(44),
    borderRadius: scale(22),
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: verticalScale(16),
    paddingHorizontal: PADDING_H,
  },
  loadingText: {
    fontSize: moderateScale(16),
    color: COLORS.textSecondary,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: PADDING_H,
    gap: verticalScale(16),
  },
  errorText: {
    fontSize: moderateScale(16),
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  buttonContainer: {
    gap: verticalScale(12),
    marginTop: verticalScale(20),
  },
  primaryButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: verticalScale(14),
    paddingHorizontal: scale(32),
    borderRadius: moderateScale(12),
    minWidth: scale(150),
    alignItems: 'center',
  },
  buttonText: {
    color: COLORS.white,
    fontSize: moderateScale(16),
    fontWeight: '600',
  },
  secondaryButton: {
    backgroundColor: 'transparent',
    paddingVertical: verticalScale(12),
    paddingHorizontal: scale(32),
    borderRadius: moderateScale(12),
    borderWidth: 1,
    borderColor: COLORS.primary,
    minWidth: scale(150),
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: COLORS.primary,
    fontSize: moderateScale(14),
    fontWeight: '600',
  },
});

export default ProfileScreen;