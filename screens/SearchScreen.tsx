// src/screens/SearchScreen.tsx
import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  SafeAreaView,
  StatusBar,
  Dimensions,
  Image,
  TouchableOpacity,
  TextInput,
  Platform,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import type { RouteProp, NavigationProp } from '@react-navigation/native';
import Feather from 'react-native-vector-icons/Feather';

type RootStackParamList = {
  SearchCourse: { query?: string };
  CourseDetails: { id: string };
};

type Course = {
  _id: string;
  type: 'trending' | 'popular';
  title: string;
  instructor: string;
  price: string;
  image: string;
  createdAt: Date;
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
  };
};

const COLORS = {
  primary: '#00838F',
  text: '#000000',
  textSecondary: '#6B7280',
  textLight: '#999999',
  background: '#F5F5F5',
  border: '#E5E7EB',
  white: '#FFFFFF',
  gold: '#FFD700',
};

const SearchScreen: React.FC = () => {
  const route = useRoute<RouteProp<RootStackParamList, 'SearchCourse'>>();
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const { query = '' } = route.params || {};
  const [searchText, setSearchText] = useState(query);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Get responsive values
  const responsive = useMemo(() => getResponsiveValues(), []);

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const response = await fetch(`http://192.168.1.104:5000/api/courses/search?query=${encodeURIComponent(query)}`);
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        if (!data || !Array.isArray(data.courses)) {
          throw new Error('Invalid response format');
        }
        setCourses(data.courses);
      } catch (err) {
        console.error('Fetch error:', err);
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    };

    fetchCourses();
  }, [query]);

  const handleSearch = () => {
    if (searchText.trim()) {
      // Reload with new search query
      setLoading(true);
      fetch(`http://192.168.1.104:5000/api/courses/search?query=${encodeURIComponent(searchText.trim())}`)
        .then(response => response.json())
        .then(data => {
          setCourses(data.courses || []);
          setLoading(false);
        })
        .catch(err => {
          setError(err.message);
          setLoading(false);
        });
    }
  };

  const renderCourse = ({ item }: { item: Course }) => {
    const styles = createStyles(responsive);
    return (
      <TouchableOpacity 
        style={styles.courseCard} 
        activeOpacity={0.9}
        onPress={() => {
          console.log('Navigating to CourseDetails with id:', item._id);
          navigation.navigate('CourseDetails', { id: item._id });
        }}
      >
        {/* Course Image */}
        <View style={styles.imageContainer}>
          <Image source={{ uri: item.image }} style={styles.courseImage} resizeMode="cover" />
          
          {/* Price Badge */}
          <View style={styles.priceBadge}>
            <Text style={styles.priceText}>{item.price}</Text>
          </View>
          
          {/* Bookmark Icon */}
          <TouchableOpacity style={styles.bookmarkButton} activeOpacity={0.8}>
            <Feather name="bookmark" size={responsive.moderateScale(20)} color={COLORS.text} />
          </TouchableOpacity>
        </View>

        {/* Course Info */}
        <View style={styles.courseInfo}>
          <Text style={styles.courseTitle} numberOfLines={2}>
            {item.title}
          </Text>
          <Text style={styles.courseInstructor}>
            By: <Text style={styles.instructorName}>{item.instructor}</Text>
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  const styles = createStyles(responsive);

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => navigation.goBack()}
            activeOpacity={0.7}
          >
            <Feather name="chevron-left" size={responsive.moderateScale(24)} color={COLORS.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Search</Text>
          <TouchableOpacity style={styles.notificationBtn} activeOpacity={0.7}>
            <Feather name="bell" size={responsive.moderateScale(22)} color={COLORS.text} />
          </TouchableOpacity>
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => navigation.goBack()}
            activeOpacity={0.7}
          >
            <Feather name="chevron-left" size={responsive.moderateScale(24)} color={COLORS.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Search</Text>
          <TouchableOpacity style={styles.notificationBtn} activeOpacity={0.7}>
            <Feather name="bell" size={responsive.moderateScale(22)} color={COLORS.text} />
          </TouchableOpacity>
        </View>
        <View style={styles.errorContainer}>
          <Feather name="alert-circle" size={responsive.moderateScale(48)} color={COLORS.textSecondary} />
          <Text style={styles.errorText}>
            {error.includes('404')
              ? 'Search endpoint not found. Please ensure the server is running.'
              : error}
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => navigation.goBack()}
          activeOpacity={0.7}
        >
          <Feather name="chevron-left" size={responsive.moderateScale(24)} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Search</Text>
        <TouchableOpacity style={styles.notificationBtn} activeOpacity={0.7}>
          <Feather name="bell" size={responsive.moderateScale(22)} color={COLORS.text} />
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      <View style={styles.searchHeader}>
        <View style={styles.searchBar}>
          <Feather name="search" size={responsive.moderateScale(20)} color={COLORS.textLight} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search Course"
            placeholderTextColor={COLORS.textLight}
            value={searchText}
            onChangeText={setSearchText}
            onSubmitEditing={handleSearch}
            returnKeyType="search"
          />
          {searchText.length > 0 && (
            <TouchableOpacity onPress={() => setSearchText('')} style={styles.clearButton}>
              <Feather name="x" size={responsive.moderateScale(18)} color={COLORS.textLight} />
            </TouchableOpacity>
          )}
        </View>
        
        <TouchableOpacity 
          style={styles.filterButton} 
          activeOpacity={0.8}
          onPress={handleSearch}
          disabled={!searchText.trim()}
        >
          <Feather name="sliders" size={responsive.moderateScale(20)} color={COLORS.gold} />
        </TouchableOpacity>
      </View>

      {/* Course List */}
      <FlatList
        data={courses}
        renderItem={renderCourse}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Feather name="inbox" size={responsive.moderateScale(64)} color={COLORS.textLight} />
            <Text style={styles.emptyText}>No courses found</Text>
            <Text style={styles.emptySubtext}>Try searching with different keywords</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
};

const createStyles = (r: ReturnType<typeof getResponsiveValues>) => StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: r.PADDING_H,
    paddingTop: r.verticalScale(12),
    paddingBottom: r.verticalScale(16),
    backgroundColor: COLORS.background,
  },
  backBtn: {
    padding: r.scale(4),
  },
  headerTitle: {
    fontSize: r.moderateScale(18),
    fontWeight: '600',
    color: COLORS.text,
    flex: 1,
    textAlign: 'center',
  },
  notificationBtn: {
    padding: r.scale(4),
  },
  searchHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: r.PADDING_H,
    paddingBottom: r.verticalScale(20),
    backgroundColor: COLORS.background,
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: r.scale(26),
    paddingHorizontal: r.scale(20),
    height: r.scale(52),
    marginRight: r.scale(12),
    borderWidth: 0.5,
    borderColor: COLORS.border,
  },
  searchIcon: {
    marginRight: r.scale(10),
  },
  searchInput: {
    flex: 1,
    fontSize: r.moderateScale(15),
    color: COLORS.text,
    fontWeight: '400',
  },
  clearButton: {
    padding: r.scale(4),
  },
  filterButton: {
    width: r.scale(52),
    height: r.scale(52),
    borderRadius: r.scale(26),
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: COLORS.gold,
  },
  listContainer: {
    paddingHorizontal: r.PADDING_H,
    paddingBottom: r.verticalScale(20),
  },
  courseCard: {
    backgroundColor: COLORS.white,
    borderRadius: r.moderateScale(24),
    marginBottom: r.verticalScale(20),
    overflow: 'hidden',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  imageContainer: {
    width: '100%',
    height: r.verticalScale(200),
    position: 'relative',
    backgroundColor: '#1A1A2E',
  },
  courseImage: {
    width: '100%',
    height: '100%',
  },
  priceBadge: {
    position: 'absolute',
    top: r.verticalScale(16),
    left: r.scale(16),
    backgroundColor: COLORS.white,
    paddingHorizontal: r.scale(16),
    paddingVertical: r.verticalScale(8),
    borderRadius: r.moderateScale(20),
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 4,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  priceText: {
    fontSize: r.moderateScale(14),
    fontWeight: '800',
    color: COLORS.text,
  },
  bookmarkButton: {
    position: 'absolute',
    bottom: r.verticalScale(16),
    right: r.scale(16),
    backgroundColor: COLORS.white,
    width: r.scale(48),
    height: r.scale(48),
    borderRadius: r.scale(24),
    justifyContent: 'center',
    alignItems: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.15,
        shadowRadius: 6,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  courseInfo: {
    padding: r.scale(18),
    paddingTop: r.verticalScale(16),
  },
  courseTitle: {
    fontSize: r.moderateScale(18),
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: r.verticalScale(6),
    lineHeight: r.moderateScale(24),
  },
  courseInstructor: {
    fontSize: r.moderateScale(13),
    color: COLORS.textSecondary,
    fontWeight: '400',
  },
  instructorName: {
    color: COLORS.primary,
    fontWeight: '600',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: r.PADDING_H,
    gap: r.verticalScale(16),
  },
  errorText: {
    fontSize: r.moderateScale(15),
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  emptyContainer: {
    paddingVertical: r.verticalScale(80),
    alignItems: 'center',
    gap: r.verticalScale(12),
  },
  emptyText: {
    fontSize: r.moderateScale(18),
    color: COLORS.text,
    fontWeight: '600',
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: r.moderateScale(14),
    color: COLORS.textLight,
    textAlign: 'center',
  },
});

export default SearchScreen;