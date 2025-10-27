// src/screens/BookmarkedCoursesScreen.tsx
import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  SafeAreaView,
  StatusBar,
  RefreshControl,
  ActivityIndicator,
  Dimensions,
  Platform,
  Alert,
} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import type { NavigationProp } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { getStoredToken } from '../services/auth';
import FabComponent from '../component/FabComponent';

type RootStackParamList = {
  Dashboard: undefined;
  CourseDetails: { id: string };
  Profile: undefined;
  BookmarkedCourses: undefined;
  CourseList: { category?: string } | undefined;
  SearchCourse: undefined;
  SubscriptionPlans: undefined;
};

type Course = {
  _id: string;
  title: string;
  instructor: string;
  price: string;
  image: string;
  type?: 'trending' | 'popular';
  progress?: number;
  totalLessons?: number;
  duration?: string;
  remainingTime?: string;
};

const { width, height } = Dimensions.get('window');

const scale = (size: number) => (width / 375) * size;
const verticalScale = (size: number) => (height / 812) * size;
const moderateScale = (size: number, factor = 0.5) => size + (scale(size) - size) * factor;

const COLORS = {
  primary: '#00838F',
  primaryDark: '#006064',
  primaryLight: '#E0F2F1',
  accent: '#FF6B6B',
  text: '#1F2937',
  textSecondary: '#6B7280',
  textLight: '#9CA3AF',
  background: '#F9FAFB',
  backgroundSecondary: '#FFFFFF',
  border: '#E5E7EB',
  success: '#10B981',
  warning: '#F59E0B',
  white: '#FFFFFF',
  black: '#000000',
  shadow: 'rgba(0, 0, 0, 0.08)',
  progressBg: '#E5E7EB',
  progressBar: '#00838F',
};

const PADDING_H = 20;
const API_BASE_URL = 'http://192.168.1.104:5000/api';

const BookmarkedCoursesScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const insets = useSafeAreaInsets();

  const [bookmarkedCourses, setBookmarkedCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchBookmarkedCourses = useCallback(async () => {
    try {
      setError(null);
      const token = await getStoredToken();
      
      if (!token) {
        setError('Please login to view bookmarked courses');
        setLoading(false);
        return;
      }

      const response = await fetch(`${API_BASE_URL}/bookmarks/my-bookmarks`, {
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
          throw new Error('Failed to fetch bookmarked courses');
        }
        return;
      }

      const data = await response.json();
      
      if (data.success) {
        // Add mock progress data for demonstration
        const coursesWithProgress = (data.courses || []).map((course: Course, index: number) => ({
          ...course,
          progress: 75,
          totalLessons: 48,
          duration: '2hr 45min',
          remainingTime: '39min',
        }));
        setBookmarkedCourses(coursesWithProgress);
      } else {
        setError('Failed to load bookmarks');
      }
    } catch (err) {
      console.error('Error fetching bookmarked courses:', err);
      setError('Network error. Please check your connection.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchBookmarkedCourses();
    }, [fetchBookmarkedCourses])
  );

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchBookmarkedCourses();
  }, [fetchBookmarkedCourses]);

  const removeBookmark = async (courseId: string) => {
    try {
      const token = await getStoredToken();
      
      if (!token) {
        Alert.alert('Error', 'Please login to manage bookmarks');
        return;
      }

      const response = await fetch(`${API_BASE_URL}/bookmarks/${courseId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        setBookmarkedCourses(prev => 
          prev.filter(course => course._id !== courseId)
        );
      } else {
        Alert.alert('Error', 'Failed to remove bookmark');
      }
    } catch (error) {
      console.error('Error removing bookmark:', error);
      Alert.alert('Error', 'Failed to remove bookmark');
    }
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

  const renderCourseItem = ({ item }: { item: Course }) => (
    <TouchableOpacity 
      style={styles.courseCard}
      activeOpacity={0.95}
      onPress={() => navigation.navigate('CourseDetails', { id: item._id })}
    >
      <View style={styles.progressSection}>
        <Text style={styles.progressLabel}>Your progress</Text>
        <View style={styles.progressHeader}>
          <Text style={styles.progressPercentage}>{item.progress}% <Text style={styles.progressStatus}>to complete</Text></Text>
          <View style={styles.timeContainer}>
            <Feather name="clock" size={moderateScale(12)} color={COLORS.textLight} />
            <Text style={styles.timeText}>{item.remainingTime}</Text>
          </View>
        </View>
        <View style={styles.progressBarContainer}>
          <View style={[styles.progressBarFill]} />
        </View>
      </View>

      <View style={styles.courseContent}>
        <View style={styles.courseTextContent}>
          <Text style={styles.courseTitle} numberOfLines={2}>
            {item.title}
          </Text>
          <Text style={styles.courseInstructor} numberOfLines={1}>
            By: <Text style={styles.instructorName}>{item.instructor}</Text>
          </Text>
          <View style={styles.courseMeta}>
            <View style={styles.metaItem}>
              <Feather name="book-open" size={moderateScale(14)} color={COLORS.textSecondary} />
              <Text style={styles.metaText}>{item.totalLessons} Lessons</Text>
            </View>
            <View style={styles.metaDot} />
            <View style={styles.metaItem}>
              <Feather name="clock" size={moderateScale(14)} color={COLORS.textSecondary} />
              <Text style={styles.metaText}>{item.duration}</Text>
            </View>
          </View>
        </View>
        <Image 
          source={{ uri: item.image }} 
          style={styles.courseImage}
          resizeMode="cover"
        />
      </View>
    </TouchableOpacity>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Feather name="bookmark" size={scale(80)} color={COLORS.textLight} />
      <Text style={styles.emptyStateTitle}>No Bookmarked Courses</Text>
      <Text style={styles.emptyStateText}>
        Courses you bookmark will appear here for easy access
      </Text>
      <TouchableOpacity 
        style={styles.exploreButton}
        activeOpacity={0.8}
        onPress={() => navigation.navigate('Dashboard')}
      >
        <Text style={styles.exploreButtonText}>Explore Courses</Text>
      </TouchableOpacity>
    </View>
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>Loading your courses...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />

      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => navigation.goBack()}
        >
          <Feather name="chevron-left" size={28} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Courses</Text>
        <TouchableOpacity style={styles.bellBtn}>
          <Feather name="bell" size={24} color={COLORS.text} />
        </TouchableOpacity>
      </View>

      {error ? (
        <View style={styles.errorContainer}>
          <Feather name="alert-circle" size={scale(60)} color={COLORS.textLight} />
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity 
            style={styles.retryButton}
            onPress={fetchBookmarkedCourses}
          >
            <Text style={styles.retryButtonText}>Try Again</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={bookmarkedCourses}
          renderItem={renderCourseItem}
          keyExtractor={item => item._id}
          contentContainerStyle={[
            styles.listContent,
            { paddingBottom: insets.bottom + 140 }
          ]}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl 
              refreshing={refreshing} 
              onRefresh={onRefresh}
              tintColor={COLORS.primary}
              colors={[COLORS.primary]}
            />
          }
          ListEmptyComponent={renderEmptyState}
        />
      )}

      <FabComponent
        actions={fabActions}
        tint={COLORS.primary}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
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
  listContent: {
    paddingHorizontal: PADDING_H,
    paddingTop: 16,
    flexGrow: 1,
  },
  courseCard: {
    backgroundColor: COLORS.white,
    borderRadius: moderateScale(20),
    padding: scale(16),
    marginBottom: verticalScale(16),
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
  progressSection: {
    marginBottom: verticalScale(16),
  },
  progressLabel: {
    fontSize: moderateScale(12),
    color: COLORS.textSecondary,
    marginBottom: verticalScale(6),
    fontWeight: '400',
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: verticalScale(8),
  },
  progressPercentage: {
    fontSize: moderateScale(16),
    fontWeight: '700',
    color: COLORS.primary,
  },
  progressStatus: {
    fontSize: moderateScale(14),
    fontWeight: '400',
    color: COLORS.primary,
  },
  timeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(4),
  },
  timeText: {
    fontSize: moderateScale(12),
    color: COLORS.textLight,
    fontWeight: '400',
  },
  progressBarContainer: {
    height: verticalScale(8),
    backgroundColor: COLORS.progressBg,
    borderRadius: moderateScale(4),
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: COLORS.progressBar,
    borderRadius: moderateScale(4),
  },
  courseContent: {
    flexDirection: 'row',
    gap: scale(16),
  },
  courseTextContent: {
    flex: 1,
  },
  courseTitle: {
    fontSize: moderateScale(18),
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: verticalScale(6),
    lineHeight: moderateScale(24),
  },
  courseInstructor: {
    fontSize: moderateScale(14),
    color: COLORS.textSecondary,
    fontWeight: '400',
    marginBottom: verticalScale(12),
  },
  instructorName: {
    color: COLORS.primary,
    fontWeight: '600',
  },
  courseMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(8),
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(4),
  },
  metaText: {
    fontSize: moderateScale(12),
    color: COLORS.textSecondary,
    fontWeight: '400',
  },
  metaDot: {
    width: scale(4),
    height: scale(4),
    borderRadius: scale(2),
    backgroundColor: COLORS.textLight,
  },
  courseImage: {
    width: scale(110),
    height: scale(110),
    borderRadius: moderateScale(16),
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: verticalScale(80),
    paddingHorizontal: PADDING_H,
  },
  emptyStateTitle: {
    fontSize: moderateScale(20),
    fontWeight: '700',
    color: COLORS.text,
    marginTop: verticalScale(16),
    marginBottom: verticalScale(8),
  },
  emptyStateText: {
    fontSize: moderateScale(14),
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: moderateScale(20),
    marginBottom: verticalScale(24),
  },
  exploreButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: scale(24),
    paddingVertical: verticalScale(12),
    borderRadius: moderateScale(25),
  },
  exploreButtonText: {
    color: COLORS.white,
    fontSize: moderateScale(14),
    fontWeight: '600',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: verticalScale(16),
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
  retryButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: scale(24),
    paddingVertical: verticalScale(12),
    borderRadius: moderateScale(25),
    marginTop: verticalScale(8),
  },
  retryButtonText: {
    color: COLORS.white,
    fontSize: moderateScale(14),
    fontWeight: '600',
  },
});

export default BookmarkedCoursesScreen;