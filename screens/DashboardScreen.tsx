import React, { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  Dimensions,
  SafeAreaView,
  StatusBar,
  FlatList,
  Platform,
  Animated,
  RefreshControl,
  ActivityIndicator,
  ScrollView,
  TextInput,
  Alert,
} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import type { NavigationProp } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import FabComponent from '../component/FabComponent';
import { useScrollToTop } from '@react-navigation/native';
import { getStoredToken } from '../services/auth';
import { FontAwesome } from '@expo/vector-icons';

type RootStackParamList = {
  Home: undefined;
  Main: undefined;
  Dashboard: undefined;
  Login: undefined;
  CourseIntro: undefined;
  Schedule: undefined;
  Learning: undefined;
  CourseCreation: undefined;
  CourseList: { category?: string } | undefined;
  CourseDetails: { id: string } | undefined;
  SearchCourse: { query?: string } | undefined;
  SubscriptionPlans: undefined;
  Profile: undefined;
  BookmarkedCourses: undefined;
};

type Course = {
  _id: string;
  type: 'trending' | 'popular';
  title: string;
  instructor: string;
  price: string;
  image: string;
};

// Enhanced responsive utilities
const getResponsiveValues = () => {
  const { width, height } = Dimensions.get('window');
  
  // Determine device type
  const isSmallDevice = width < 375;
  const isMediumDevice = width >= 375 && width < 768;
  const isTablet = width >= 768 && width < 1024;
  const isLargeTablet = width >= 1024;
  
  // Base scaling functions
  const scale = (size: number) => (width / 375) * size;
  const verticalScale = (size: number) => (height / 812) * size;
  const moderateScale = (size: number, factor = 0.5) => size + (scale(size) - size) * factor;
  
  // Responsive padding
  const PADDING_H = isSmallDevice ? 16 : isMediumDevice ? 20 : isTablet ? 32 : 48;
  
  // Card dimensions
  let CARD_WIDTH = scale(200);
  if (isTablet) CARD_WIDTH = scale(240);
  if (isLargeTablet) CARD_WIDTH = scale(280);
  
  const CARD_MARGIN = isSmallDevice ? scale(12) : scale(16);
  
  // Popular card columns
  let popularColumns = 2;
  if (isTablet) popularColumns = 3;
  if (isLargeTablet) popularColumns = 4;
  
  const POPULAR_CARD_WIDTH = (width - (PADDING_H * 2) - (CARD_MARGIN * (popularColumns - 1))) / popularColumns;
  
  return {
    width,
    height,
    isSmallDevice,
    isMediumDevice,
    isTablet,
    isLargeTablet,
    scale,
    verticalScale,
    moderateScale,
    PADDING_H,
    CARD_WIDTH,
    CARD_MARGIN,
    POPULAR_CARD_WIDTH,
    popularColumns,
  };
};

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
  gold: '#FFD700',
};

const DashboardScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const insets = useSafeAreaInsets();
  const scrollViewRef = useRef<ScrollView>(null);
  const [displayName, setDisplayName] = useState('Ahmed');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [trending, setTrending] = useState<Course[]>([]);
  const [popular, setPopular] = useState<Course[]>([]);
  const [trendingPage, setTrendingPage] = useState(1);
  const [popularPage, setPopularPage] = useState(1);
  const [hasMoreTrending, setHasMoreTrending] = useState(true);
  const [hasMorePopular, setHasMorePopular] = useState(true);
  const [loadingMoreTrending, setLoadingMoreTrending] = useState(false);
  const [loadingMorePopular, setLoadingMorePopular] = useState(false);
  const [showMorePopular, setShowMorePopular] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [bookmarkedCourses, setBookmarkedCourses] = useState<Set<string>>(new Set());
  
  // Get responsive values
  const responsive = useMemo(() => getResponsiveValues(), []);

  const API_BASE_URL = 'http://192.168.1.104:5000/api';

  useScrollToTop(scrollViewRef);

  const fetchCourses = useCallback(async (type: 'trending' | 'popular', page: number, reset = false) => {
    try {
      const limit = type === 'trending' ? 6 : 20;
      const response = await fetch(`http://192.168.1.104:5000/api/courses/${type}?page=${page}&limit=${limit}`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      
      if (type === 'trending') {
        setTrending(prev => reset ? data.courses : [...prev, ...data.courses]);
        setHasMoreTrending(page < data.totalPages);
      } else {
        setPopular(prev => reset ? data.courses : [...prev, ...data.courses]);
        setHasMorePopular(page < data.totalPages);
      }
    } catch (error) {
      console.error(`Error fetching ${type} courses:`, error);
      if (type === 'trending') {
        setTrending([]);
      } else {
        setPopular([]);
      }
    }
  }, []);

  // Fetch user's bookmarks
 // Fix the fetchBookmarks function
const fetchBookmarks = useCallback(async () => {
  try {
    const token = await getStoredToken();
    if (!token) {
      console.log('No token found, skipping bookmark fetch');
      return;
    }

    console.log('Fetching bookmarks...');
    const response = await fetch(`${API_BASE_URL}/bookmarks/my-bookmarks`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    if (response.ok) {
      const data = await response.json();
      // Ensure data.courses is an array and coerce IDs to strings to satisfy Set<string>
      if (data && data.success && Array.isArray(data.courses)) {
        const bookmarkedIds = new Set<string>(data.courses.map((course: any) => String(course._id)));
        setBookmarkedCourses(bookmarkedIds);
        console.log('Bookmarks loaded:', bookmarkedIds.size);
      } else {
        // If no courses or empty array, set empty set
        setBookmarkedCourses(new Set<string>());
        console.log('No bookmarks found');
      }
    } else {
      console.log('Failed to fetch bookmarks:', response.status);
      setBookmarkedCourses(new Set<string>());
    }
  } catch (error) {
    console.error('Error fetching bookmarks:', error);
    setBookmarkedCourses(new Set<string>());
  }
}, []);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      await Promise.all([
        fetchCourses('trending', 1, true),
        fetchCourses('popular', 1, true),
      ]);
      await fetchBookmarks();
    } finally {
      setLoading(false);
    }
  }, [fetchCourses, fetchBookmarks]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Refresh bookmarks when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      fetchBookmarks();
    }, [fetchBookmarks])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    setTrendingPage(1);
    setPopularPage(1);
    setHasMoreTrending(true);
    setHasMorePopular(true);
    setShowMorePopular(false);
    await fetchData();
    setRefreshing(false);
  };

  const loadMoreTrending = async () => {
    if (hasMoreTrending && !loadingMoreTrending && !loading) {
      setLoadingMoreTrending(true);
      const nextPage = trendingPage + 1;
      setTrendingPage(nextPage);
      await fetchCourses('trending', nextPage);
      setLoadingMoreTrending(false);
    }
  };

  const loadMorePopular = async () => {
    if (hasMorePopular && !loadingMorePopular && !loading) {
      setLoadingMorePopular(true);
      const nextPage = popularPage + 1;
      setPopularPage(nextPage);
      await fetchCourses('popular', nextPage);
      setLoadingMorePopular(false);
    }
  };

  // Bookmark toggle function
  const toggleBookmark = async (courseId: string, courseTitle: string) => {
    try {
      const token = await getStoredToken();
      
      if (!token) {
        Alert.alert('Login Required', 'Please login to bookmark courses');
        return;
      }

      const isCurrentlyBookmarked = bookmarkedCourses.has(courseId);
      
      if (isCurrentlyBookmarked) {
        // Remove bookmark
        console.log('Removing bookmark for course:', courseId);
        const response = await fetch(`${API_BASE_URL}/bookmarks/${courseId}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });

        if (response.ok) {
          setBookmarkedCourses(prev => {
            const newSet = new Set(prev);
            newSet.delete(courseId);
            return newSet;
          });
          console.log('Bookmark removed successfully');
        } else {
          const errorData = await response.json();
          Alert.alert('Error', errorData.error || 'Failed to remove bookmark');
        }
      } else {
        // Add bookmark
        console.log('Adding bookmark for course:', courseId);
        const response = await fetch(`${API_BASE_URL}/bookmarks/${courseId}`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });

        if (response.ok) {
          setBookmarkedCourses(prev => {
            const newSet = new Set(prev);
            newSet.add(courseId);
            return newSet;
          });
          console.log('Bookmark added successfully');
        } else {
          const errorData = await response.json();
          Alert.alert('Error', errorData.error || 'Failed to add bookmark');
        }
      }
    } catch (error) {
      console.error('Error toggling bookmark:', error);
      Alert.alert('Error', 'Failed to update bookmark. Please check your connection.');
    }
  };

  useEffect(() => {
    (async () => {
      try {
        const email = await AsyncStorage.getItem('email');
        setDisplayName(email ? formatFromEmail(email) : 'Ahmed');
      } catch {
        setDisplayName('Ahmed');
      }
    })();
  }, []);

  function formatFromEmail(email: string) {
    const local = (email || '').split('@')[0];
    if (!local) return 'Ahmed';
    return local
      .replace(/[._-]+/g, ' ')
      .trim()
      .split(' ')
      .filter(Boolean)
      .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
      .join(' ');
  }

  const ORBIT_ITEMS = [
    { key: 'bookmark', icon: 'bookmark', onPress: () => navigation.navigate('BookmarkedCourses') },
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

  const renderTrendingCourseItem = ({ item }: { item: Course }) => {
    const styles = createStyles(responsive);
    const isBookmarked = bookmarkedCourses.has(item._id);
    
    return (
      <TouchableOpacity 
        style={styles.trendingCard}
        activeOpacity={0.95}
        onPress={() => {
          console.log('Navigating to CourseDetails with id:', item._id);
          navigation.navigate('CourseDetails', { id: item._id });
        }}
      >
        <View style={styles.trendingImageContainer}>
          <Image 
            source={{ uri: item.image }} 
            style={styles.trendingImage}
            resizeMode="cover"
          />
          <View style={styles.priceTag}>
            <Text style={styles.priceText}>{item.price}</Text>
          </View>
          <TouchableOpacity 
            style={styles.bookmarkButton} 
            activeOpacity={0.8}
            onPress={(e) => {
              e.stopPropagation(); // Prevent navigating to course details
              toggleBookmark(item._id, item.title);
            }}
          >
           <FontAwesome 
  name={isBookmarked ? "bookmark" : "bookmark-o"} 
  size={responsive.moderateScale(18)} 
  color={isBookmarked ? COLORS.accent : COLORS.primary} 
/>
          </TouchableOpacity>
        </View>
        <View style={styles.trendingInfo}>
          <Text style={styles.trendingTitle} numberOfLines={2}>
            {item.title}
          </Text>
          <Text style={styles.trendingInstructor} numberOfLines={1}>
            By: <Text style={styles.instructorName}>{item.instructor}</Text>
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  const renderPopularCourseItem = ({ item }: { item: Course }) => {
    const styles = createStyles(responsive);
    const isBookmarked = bookmarkedCourses.has(item._id);
    
    return (
      <TouchableOpacity 
        style={styles.popularCard}
        activeOpacity={0.95}
        onPress={() => navigation.navigate('CourseDetails', { id: item._id })}
      >
        <View style={styles.popularImageContainer}>
          <Image 
            source={{ uri: item.image }} 
            style={styles.popularImage}
            resizeMode="cover"
          />
          <View style={styles.priceTagSmall}>
            <Text style={styles.priceTextSmall}>{item.price}</Text>
          </View>
          <TouchableOpacity 
            style={styles.bookmarkButtonSmall}
            activeOpacity={0.8}
            onPress={(e) => {
              e.stopPropagation(); // Prevent navigating to course details
              toggleBookmark(item._id, item.title);
            }}
          >
            <FontAwesome 
  name={isBookmarked ? "bookmark" : "bookmark-o"} 
  size={18} 
  color={isBookmarked ? COLORS.accent : COLORS.primary} 
/>
          </TouchableOpacity>
        </View>
        <View style={styles.popularInfo}>
          <Text style={styles.popularTitle} numberOfLines={2}>
            {item.title}
          </Text>
          <Text style={styles.popularInstructor} numberOfLines={1}>
            By: {item.instructor}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  const renderTrendingFooter = () => {
    const styles = createStyles(responsive);
    if (loadingMoreTrending) {
      return (
        <View style={styles.loadMore}>
          <ActivityIndicator size="small" color={COLORS.primary} />
        </View>
      );
    }
    return null;
  };

  // Organize popular courses into rows based on device
  const organizePopularRows = () => {
    const displayedCourses = showMorePopular ? popular : popular.slice(0, responsive.popularColumns * 5);
    const rows = [];
    
    for (let i = 0; i < displayedCourses.length; i += responsive.popularColumns) {
      rows.push(displayedCourses.slice(i, i + responsive.popularColumns));
    }
    
    return rows;
  };

  const popularRows = organizePopularRows();

  const categories = ['UI & UX', 'Animation', 'Graphic Design'];

  const handleSearch = () => {
    if (searchQuery.trim()) {
      navigation.navigate('SearchCourse', { query: searchQuery.trim() });
      setSearchQuery('');
    }
  };

  const handleKeyPress = (e: any) => {
    if (e.nativeEvent.key === 'Enter') {
      handleSearch();
    }
  };

  const styles = createStyles(responsive);

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />
      
      {Platform.OS === 'web' && (
        <style>
          {`
            body { overflow: auto !important; height: auto !important; }
            #root { overflow: visible !important; }
          `}
        </style>
      )}
      
      <ScrollView
        ref={scrollViewRef}
        style={styles.root}
        contentContainerStyle={[
          styles.scrollContent, 
          { 
            paddingBottom: (insets.bottom || 16) + 140,
          }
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
      >
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Text style={styles.greeting}>Hello, {displayName}</Text>
          </View>
          <View style={styles.headerRight}>
            <TouchableOpacity 
              style={styles.bellIcon} 
              activeOpacity={0.7}
              onPress={() => navigation.navigate('SearchCourse')}
            >
              <Feather name="bell" size={responsive.moderateScale(22)} color={COLORS.text} />
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.avatarBtn} 
              activeOpacity={0.8}
              onPress={() => navigation.navigate('Profile')}
            >
              <Image 
                source={{ uri: 'https://i.pravatar.cc/80?img=12' }} 
                style={styles.avatarImg} 
              />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.heroSection}>
          <Text style={styles.heroText}>
            <Text style={styles.heroLight}>Let's Learn </Text>
            <Text style={styles.heroEmoji}>🎓</Text>
          </Text>
          <Text style={styles.heroBold}>Something New</Text>
        </View>

        <View style={styles.searchContainer}>
          <View style={styles.searchBox}>
            <Feather name="search" size={responsive.moderateScale(20)} color={COLORS.textLight} />
            <TextInput
              style={styles.searchInput}
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search Course"
              placeholderTextColor={COLORS.textLight}
              onSubmitEditing={handleSearch}
              onKeyPress={handleKeyPress}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery('')} style={styles.clearButton}>
                <Feather name="x" size={responsive.moderateScale(20)} color={COLORS.textLight} />
              </TouchableOpacity>
            )}
          </View>
          <TouchableOpacity 
            style={styles.filterBtn} 
            activeOpacity={0.8}
            onPress={() => navigation.navigate('SearchCourse', { query: searchQuery.trim() })}
            disabled={!searchQuery.trim()}
          >
            <Feather name="sliders" size={responsive.moderateScale(20)} color={COLORS.primary} />
          </TouchableOpacity>
        </View>

        <View style={styles.categoriesSection}>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoriesContent}
          >
            {categories.map((item, index) => (
              <TouchableOpacity
                key={item}
                style={[styles.categoryChip, index === 0 && styles.categoryChipActive]}
                activeOpacity={0.8}
                onPress={() => navigation.navigate('CourseList', { category: item })}
              >
                <Text style={[styles.categoryText, index === 0 && styles.categoryTextActive]}>
                  {item}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <View style={styles.sectionHeader}>
          <View style={styles.sectionTitleRow}>
            <Text style={styles.sectionTitle}>Trending Courses</Text>
            <Text style={styles.fireEmoji}>🔥</Text>
          </View>
          <TouchableOpacity 
            onPress={() => navigation.navigate('CourseList', { category: 'trending' })}
            activeOpacity={0.7}
          >
            <Text style={styles.seeAll}>See All</Text>
          </TouchableOpacity>
        </View>

        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={COLORS.primary} />
            <Text style={styles.loadingText}>Loading courses...</Text>
          </View>
        ) : (
          <FlatList
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.trendingContent}
            data={trending}
            renderItem={renderTrendingCourseItem}
            keyExtractor={item => item._id}
            onEndReached={loadMoreTrending}
            onEndReachedThreshold={0.3}
            ListFooterComponent={renderTrendingFooter}
            ListEmptyComponent={
              <View style={styles.emptyState}>
                <Feather name="inbox" size={responsive.moderateScale(48)} color={COLORS.textLight} />
                <Text style={styles.emptyStateText}>No trending courses found</Text>
              </View>
            }
          />
        )}

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Popular Courses</Text>
          <TouchableOpacity 
            onPress={() => navigation.navigate('CourseList', { category: 'popular' })}
            activeOpacity={0.7}
          >
            <Text style={styles.seeAll}>See All</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.popularContainer}>
          {popularRows.map((row, rowIndex) => (
            <View key={`row-${rowIndex}`} style={styles.popularGridRow}>
              {row.map((course) => (
                <View key={course._id} style={styles.popularCardWrapper}>
                  {renderPopularCourseItem({ item: course })}
                </View>
              ))}
            </View>
          ))}
          
          {!showMorePopular && popular.length > (responsive.popularColumns * 5) && (
            <TouchableOpacity 
              style={styles.showMoreButton}
              activeOpacity={0.8}
              onPress={() => setShowMorePopular(true)}
            >
              <Text style={styles.showMoreText}>Show More</Text>
              <Feather name="chevron-down" size={responsive.moderateScale(20)} color={COLORS.primary} />
            </TouchableOpacity>
          )}
          
          {loadingMorePopular && (
            <View style={styles.loadMoreContainer}>
              <ActivityIndicator size="small" color={COLORS.primary} />
            </View>
          )}
        </View>

        <View style={styles.subscriptionSection}>
          <TouchableOpacity
            style={styles.subscriptionButton}
            activeOpacity={0.8}
            onPress={() => navigation.navigate('SubscriptionPlans')}
          >
            <Text style={styles.subscriptionText}>Explore Subscription Plans</Text>
            <Feather name="chevron-right" size={responsive.moderateScale(20)} color={COLORS.primary} />
          </TouchableOpacity>
        </View>
      </ScrollView>

        <FabComponent
          actions={fabActions}
          tint={COLORS.primary}
        />
    </SafeAreaView>
  );
};

const createStyles = (r: ReturnType<typeof getResponsiveValues>) => StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  root: { 
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    flexGrow: 1,
  },


  header: {
    paddingHorizontal: r.PADDING_H,
    paddingTop: r.verticalScale(12),
    paddingBottom: r.verticalScale(8),
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerLeft: {
    flex: 1,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: r.scale(12),
  },
  greeting: { 
    fontSize: r.moderateScale(20),
    color: COLORS.text,
    fontWeight: '400',
  },
  bellIcon: {
    padding: r.scale(8),
  },
  avatarBtn: {
    width: r.scale(44),
    height: r.scale(44),
    borderRadius: r.scale(22),
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: COLORS.border,
  },
  avatarImg: { 
    width: '100%',
    height: '100%',
  },
  heroSection: {
    paddingHorizontal: r.PADDING_H,
    paddingTop: r.verticalScale(24),
    paddingBottom: r.verticalScale(24),
  },
  heroText: {
    fontSize: r.moderateScale(36),
    lineHeight: r.moderateScale(44),
    letterSpacing: -0.5,
  },
  heroLight: {
    color: COLORS.text,
    fontWeight: '300',
  },
  heroEmoji: {
    fontSize: r.moderateScale(36),
  },
  heroBold: {
    fontSize: r.moderateScale(36),
    color: COLORS.text,
    fontWeight: '700',
    lineHeight: r.moderateScale(44),
    letterSpacing: -0.5,
  },
  searchContainer: {
    paddingHorizontal: r.PADDING_H,
    marginBottom: r.verticalScale(20),
    flexDirection: 'row',
    alignItems: 'center',
    gap: r.scale(12),
  },
  searchBox: {
    flex: 1,
    height: r.scale(52),
    borderRadius: r.scale(16),
    backgroundColor: COLORS.white,
    paddingHorizontal: r.scale(16),
    flexDirection: 'row',
    alignItems: 'center',
    gap: r.scale(12),
    ...Platform.select({
      ios: {
        shadowColor: COLORS.black,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  searchInput: {
    flex: 1,
    height: '100%',
    fontSize: r.moderateScale(15),
    color: COLORS.text,
    fontWeight: '400',
  },
  clearButton: {
    padding: r.scale(4),
  },
  filterBtn: {
    width: r.scale(52),
    height: r.scale(52),
    borderRadius: r.scale(16),
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: COLORS.gold,
    ...Platform.select({
      ios: {
        shadowColor: COLORS.black,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  categoriesSection: {
    marginBottom: r.verticalScale(24),
  },
  categoriesContent: { 
    paddingHorizontal: r.PADDING_H,
    gap: r.scale(10),
  },
  categoryChip: {
    paddingHorizontal: r.scale(24),
    paddingVertical: r.verticalScale(10),
    borderRadius: r.scale(20),
    backgroundColor: COLORS.white,
    ...Platform.select({
      ios: {
        shadowColor: COLORS.black,
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
      },
      android: {
        elevation: 1,
      },
    }),
  },
  categoryChipActive: { 
    backgroundColor: COLORS.primary,
  },
  categoryText: { 
    color: COLORS.text,
    fontSize: r.moderateScale(14),
    fontWeight: '500',
  },
  categoryTextActive: { 
    color: COLORS.white,
    fontWeight: '600',
  },
  sectionHeader: {
    marginTop: r.verticalScale(8),
    marginBottom: r.verticalScale(16),
    paddingHorizontal: r.PADDING_H,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: r.scale(8),
  },
  sectionTitle: { 
    fontSize: r.moderateScale(20),
    fontWeight: '700',
    color: COLORS.text,
  },
  fireEmoji: { 
    fontSize: r.moderateScale(20),
  },
  seeAll: { 
    fontSize: r.moderateScale(14),
    color: COLORS.primary,
    fontWeight: '600',
  },
  loadingContainer: { 
    paddingHorizontal: r.PADDING_H,
    paddingVertical: r.verticalScale(40),
    alignItems: 'center',
    gap: r.verticalScale(12),
  },
  loadingText: { 
    color: COLORS.textSecondary,
    fontSize: r.moderateScale(14),
    fontWeight: '500',
  },
  trendingContent: {
    paddingLeft: r.PADDING_H,
    paddingRight: r.PADDING_H,
    gap: r.CARD_MARGIN,
    marginBottom: r.verticalScale(32),
  },
  trendingCard: {
    width: r.CARD_WIDTH,
    backgroundColor: COLORS.white,
    borderRadius: r.moderateScale(20),
    overflow: 'hidden',
    ...Platform.select({
      ios: {
        shadowColor: COLORS.black,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 8,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  trendingImageContainer: {
    position: 'relative',
    width: '100%',
    height: r.verticalScale(160),
  },
  trendingImage: {
    width: '100%',
    height: '100%',
  },
  priceTag: {
    position: 'absolute',
    top: r.verticalScale(12),
    left: r.scale(12),
    backgroundColor: COLORS.white,
    paddingHorizontal: r.scale(12),
    paddingVertical: r.verticalScale(6),
    borderRadius: r.moderateScale(8),
  },
  priceText: { 
    fontSize: r.moderateScale(14),
    fontWeight: '800',
    color: COLORS.text,
  },
  bookmarkButton: {
    position: 'absolute',
    bottom: r.verticalScale(-20),
    right: r.scale(12),
    backgroundColor: COLORS.white,
    width: r.scale(44),
    height: r.scale(44),
    borderRadius: r.scale(22),
    justifyContent: 'center',
    alignItems: 'center',
    ...Platform.select({
      ios: {
        shadowColor: COLORS.black,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.12,
        shadowRadius: 8,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  trendingInfo: {
    padding: r.scale(16),
    paddingTop: r.verticalScale(28),
  },
  trendingTitle: {
    fontSize: r.moderateScale(16),
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: r.verticalScale(6),
    lineHeight: r.moderateScale(22),
  },
  trendingInstructor: {
    fontSize: r.moderateScale(13),
    color: COLORS.textSecondary,
    fontWeight: '400',
  },
  instructorName: {
    color: COLORS.primary,
    fontWeight: '600',
  },
  popularContainer: {
    paddingHorizontal: r.PADDING_H,
    marginBottom: r.verticalScale(24),
  },
  popularGridRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: r.verticalScale(16),
    gap: r.CARD_MARGIN,
  },
  popularCardWrapper: {
    width: r.POPULAR_CARD_WIDTH,
  },
  popularCard: {
    width: '100%',
    backgroundColor: COLORS.white,
    borderRadius: r.moderateScale(16),
    overflow: 'hidden',
    ...Platform.select({
      ios: {
        shadowColor: COLORS.black,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 8,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  popularImageContainer: {
    position: 'relative',
    width: '100%',
    height: r.verticalScale(120),
  },
  popularImage: {
    width: '100%',
    height: '100%',
  },
  priceTagSmall: {
    position: 'absolute',
    top: r.verticalScale(8),
    left: r.scale(8),
    backgroundColor: COLORS.white,
    paddingHorizontal: r.scale(10),
    paddingVertical: r.verticalScale(4),
    borderRadius: r.moderateScale(8),
    ...Platform.select({
      ios: {
        shadowColor: COLORS.black,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 3,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  priceTextSmall: { 
    fontSize: r.moderateScale(13),
    fontWeight: '700',
    color: COLORS.text,
  },
  bookmarkButtonSmall: {
    position: 'absolute',
    bottom: r.verticalScale(-16),
    right: r.scale(8),
    backgroundColor: COLORS.white,
    width: r.scale(32),
    height: r.scale(32),
    borderRadius: r.scale(16),
    justifyContent: 'center',
    alignItems: 'center',
    ...Platform.select({
      ios: {
        shadowColor: COLORS.black,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.12,
        shadowRadius: 8,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  popularInfo: {
    padding: r.scale(12),
    paddingTop: r.verticalScale(18),
  },
  popularTitle: {
    fontSize: r.moderateScale(15),
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: r.verticalScale(4),
    lineHeight: r.moderateScale(20),
  },
  popularInstructor: {
    fontSize: r.moderateScale(12),
    color: COLORS.textSecondary,
    fontWeight: '400',
  },
  showMoreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: r.verticalScale(16),
    backgroundColor: COLORS.white,
    borderRadius: r.moderateScale(12),
    marginTop: r.verticalScale(8),
    gap: r.scale(8),
    ...Platform.select({
      ios: {
        shadowColor: COLORS.black,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  showMoreText: {
    fontSize: r.moderateScale(15),
    fontWeight: '600',
    color: COLORS.primary,
  },
  loadMoreContainer: {
    paddingVertical: r.verticalScale(20),
    alignItems: 'center',
  },
  loadMore: {
    width: r.CARD_WIDTH,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: r.verticalScale(20),
  },
  emptyState: {
    width: r.width - (r.PADDING_H * 2),
    paddingVertical: r.verticalScale(40),
    alignItems: 'center',
    justifyContent: 'center',
    gap: r.verticalScale(12),
  },
  emptyStateText: {
    color: COLORS.textLight,
    fontSize: r.moderateScale(14),
    fontWeight: '500',
  },
  subscriptionSection: {
    paddingHorizontal: r.PADDING_H,
    marginBottom: r.verticalScale(24),
  },
  subscriptionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: r.verticalScale(16),
    paddingHorizontal: r.scale(20),
    backgroundColor: COLORS.white,
    borderRadius: r.moderateScale(16),
    ...Platform.select({
      ios: {
        shadowColor: COLORS.black,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  subscriptionText: {
    fontSize: r.moderateScale(16),
    fontWeight: '600',
    color: COLORS.primary,
  },
});

export default DashboardScreen;