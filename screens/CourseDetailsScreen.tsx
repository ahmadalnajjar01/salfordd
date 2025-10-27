import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  StatusBar,
  Dimensions,
  TouchableOpacity,
  ActivityIndicator,
  Platform,
  Alert,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useNavigation, useRoute, NavigationProp, RouteProp } from '@react-navigation/native';
import { getAuthData } from '../services/auth';
import { RootStackParamList } from '../types/navigation';
import { io } from 'socket.io-client';

const API_BASE_URL = 'http://192.168.1.104:5000';

type Lesson = {
  _id: string;
  title: string;
  lessons: number;
  chapters: number;
  duration: string;
};

type Course = {
  _id: string;
  title: string;
  instructorId: string;
  price: string;
  image: string;
  description?: string;
  category?: string;
  lessons?: Lesson[];
  enrolledUsers?: string[];
};

type User = {
  id: string;
  email: string;
  role: 'student' | 'teacher';
  isTeacher: boolean;
  displayName?: string;
};

const { width, height } = Dimensions.get('window');

const scale = (size: number) => (width / 375) * size;
const verticalScale = (size: number) => (height / 812) * size;
const moderateScale = (size: number, factor = 0.5) => size + (scale(size) - size) * factor;

const COLORS = {
  primary: '#00838F',
  primaryDark: '#006064',
  primaryLight: '#E0F2F1',
  text: '#1F2937',
  textSecondary: '#6B7280',
  textLight: '#9CA3AF',
  background: '#F5F5F5',
  white: '#FFFFFF',
  black: '#000000',
  border: '#E5E7EB',
  orange: '#FFA726',
  darkBlue: '#1E3A5F',
};

const PADDING_H = 20;

const CourseDetailsScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const route = useRoute<RouteProp<RootStackParamList, 'CourseDetails'>>();
  const { id } = route.params;
  const [course, setCourse] = useState<Course | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [hasPendingRequest, setHasPendingRequest] = useState(false);
  const [socket, setSocket] = useState<any>(null);

  useEffect(() => {
    const socketIo = io(API_BASE_URL, {
      transports: ['websocket'],
      reconnection: true,
      reconnectionAttempts: 5,
    });
    setSocket(socketIo);

    const fetchData = async () => {
      try {
        setLoading(true);
        console.log('Course ID:', id);
        const { token, user: storedUser } = await getAuthData();
        console.log('Stored User:', storedUser);
        console.log('Stored Token:', token ? 'Token exists' : 'No token');

        if (!storedUser || !token) {
          setError('Please log in to view course details');
          setLoading(false);
          return;
        }
        setUser({
          id: storedUser.id || storedUser.uid,
          email: storedUser.email,
          role: storedUser.role || 'student',
          isTeacher: storedUser.isTeacher || false,
          displayName: storedUser.displayName,
        });

        socketIo.emit('join', storedUser.id || storedUser.uid);
        console.log('Joined room:', storedUser.id || storedUser.uid);

        const courseResponse = await fetch(`${API_BASE_URL}/api/courses/${id}`, {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });
        if (!courseResponse.ok) {
          throw new Error(`Failed to load course: ${courseResponse.status}`);
        }
        const courseData = await courseResponse.json();
        console.log('Course Data:', courseData);
        setCourse(courseData);

        if (storedUser.role === 'student' && courseData.enrolledUsers) {
          const enrolled = courseData.enrolledUsers.includes(storedUser.id || storedUser.uid);
          console.log('Is Enrolled:', enrolled);
          setIsEnrolled(enrolled);

          const notificationResponse = await fetch(`${API_BASE_URL}/api/notifications/my-notifications`, {
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json',
            },
          });
          if (notificationResponse.ok) {
            const { notifications } = await notificationResponse.json();
            console.log('Notifications:', notifications);
            const pending = notifications.some(
              (n: any) => n.course._id === id && n.user.id === (storedUser.id || storedUser.uid) && n.status === 'pending'
            );
            setHasPendingRequest(pending);
          }
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
        console.error('Fetch error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();

    socketIo.on('enrollmentStatus', ({ courseId, status }: { courseId: string; status: string }) => {
      console.log('Received enrollmentStatus:', { courseId, status });
      if (courseId === id) {
        if (status === 'approved') {
          setIsEnrolled(true);
          setHasPendingRequest(false);
          Alert.alert('Success', 'Your enrollment request has been approved!');
        } else if (status === 'declined') {
          setHasPendingRequest(false);
          Alert.alert('Info', 'Your enrollment request has been declined.');
        }
      }
    });

    return () => {
      socketIo.disconnect();
      console.log('Socket disconnected');
    };
  }, [id]);

  const handleRequestEnrollment = async () => {
    try {
      const { token } = await getAuthData();
      if (!token) {
        Alert.alert('Error', 'Please log in to request enrollment');
        return;
      }

      const response = await fetch(`${API_BASE_URL}/api/notifications/purchase/${id}`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.message || `Failed to request enrollment: ${response.status}`);
      }

      setHasPendingRequest(true);
      Alert.alert('Success', 'Enrollment request sent. Waiting for teacher approval.');
    } catch (err) {
      Alert.alert('Error', err instanceof Error ? err.message : 'Failed to send enrollment request');
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>Loading course details...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error || !course) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error || 'Course not found'}</Text>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Text style={styles.backText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()} activeOpacity={0.7}>
          <Feather name="chevron-left" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Course Details</Text>
        <TouchableOpacity style={styles.notificationBtn} activeOpacity={0.7}>
          <Feather name="bell" size={22} color={COLORS.text} />
        </TouchableOpacity>
      </View>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.courseInfoSection}>
          <Text style={styles.categoryLabel}>{course.category || 'General'}</Text>
          <Text style={styles.courseTitle}>{course.title}</Text>
          <Text style={styles.description} numberOfLines={2}>
            {course.description || 'No description available.'}
          </Text>
          <View style={styles.statsContainer}>
            <View style={[styles.statBadge, styles.darkBadge]}>
              <Text style={styles.statBadgeTextWhite}>{(course.lessons || []).length} Lessons</Text>
            </View>
            <View style={[styles.statBadge, styles.orangeBadge]}>
              <Text style={styles.statBadgeTextWhite}>{course.price}</Text>
            </View>
          </View>
        </View>
        <View style={styles.lessonsContainer}>
          {(course.lessons || []).map((lesson) => (
            <TouchableOpacity
              key={lesson._id}
              style={styles.lessonCard}
              onPress={() =>
                isEnrolled
                  ? navigation.navigate('CoursePlaying', { lessonId: lesson._id, courseId: course._id })
                  : Alert.alert('Info', 'You need to be enrolled to access this lesson.')
              }
              activeOpacity={0.8}
            >
              <View style={styles.lessonContent}>
                <Text style={styles.lessonTitle}>{lesson.title}</Text>
                <View style={styles.lessonMeta}>
                  <Feather name="book-open" size={14} color={COLORS.textSecondary} />
                  <Text style={styles.lessonMetaText}>{lesson.lessons} Lessons</Text>
                  <Text style={styles.lessonMetaDot}>•</Text>
                  <Text style={styles.lessonMetaText}>{lesson.chapters} Chapters</Text>
                </View>
              </View>
              <View style={styles.lessonRight}>
                <Text style={styles.lessonDuration}>{lesson.duration}</Text>
                <TouchableOpacity style={styles.playButton} activeOpacity={0.8}>
                  <Feather name="play" size={16} color={COLORS.white} />
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          ))}
        </View>
        {user?.role === 'student' && !isEnrolled && (
          <TouchableOpacity
            style={[styles.requestButton, hasPendingRequest && styles.disabledButton]}
            onPress={handleRequestEnrollment}
            activeOpacity={0.8}
            disabled={hasPendingRequest}
          >
            <Text style={styles.requestButtonText}>
              {hasPendingRequest ? 'Request Pending' : 'Request Enrollment'}
            </Text>
          </TouchableOpacity>
        )}
      </ScrollView>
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
    paddingTop: verticalScale(12),
    paddingBottom: verticalScale(16),
    backgroundColor: COLORS.background,
  },
  backBtn: {
    padding: scale(4),
  },
  headerTitle: {
    fontSize: moderateScale(18),
    fontWeight: '600',
    color: COLORS.text,
    flex: 1,
    textAlign: 'center',
  },
  notificationBtn: {
    padding: scale(4),
  },
  scrollContent: {
    paddingBottom: verticalScale(100),
  },
  courseInfoSection: {
    paddingHorizontal: PADDING_H,
    paddingTop: verticalScale(8),
    paddingBottom: verticalScale(20),
  },
  categoryLabel: {
    fontSize: moderateScale(13),
    color: COLORS.textSecondary,
    fontWeight: '500',
    marginBottom: verticalScale(6),
  },
  courseTitle: {
    fontSize: moderateScale(26),
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: verticalScale(10),
    lineHeight: moderateScale(32),
  },
  description: {
    fontSize: moderateScale(14),
    color: COLORS.textSecondary,
    lineHeight: moderateScale(20),
    marginBottom: verticalScale(20),
  },
  statsContainer: {
    flexDirection: 'row',
    gap: scale(12),
  },
  statBadge: {
    paddingHorizontal: scale(20),
    paddingVertical: verticalScale(12),
    borderRadius: moderateScale(24),
  },
  darkBadge: {
    backgroundColor: COLORS.darkBlue,
  },
  orangeBadge: {
    backgroundColor: COLORS.orange,
  },
  statBadgeTextWhite: {
    fontSize: moderateScale(14),
    fontWeight: '600',
    color: COLORS.white,
  },
  lessonsContainer: {
    paddingHorizontal: PADDING_H,
  },
  lessonCard: {
    backgroundColor: COLORS.white,
    borderRadius: moderateScale(16),
    padding: scale(16),
    marginBottom: verticalScale(12),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    ...Platform.select({
      ios: {
        shadowColor: COLORS.black,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 8,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  lessonContent: {
    flex: 1,
  },
  lessonTitle: {
    fontSize: moderateScale(16),
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: verticalScale(8),
  },
  lessonMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(6),
  },
  lessonMetaText: {
    fontSize: moderateScale(12),
    color: COLORS.textSecondary,
  },
  lessonMetaDot: {
    fontSize: moderateScale(12),
    color: COLORS.textSecondary,
  },
  lessonRight: {
    alignItems: 'flex-end',
    marginLeft: scale(12),
  },
  lessonDuration: {
    fontSize: moderateScale(12),
    color: COLORS.textSecondary,
    marginBottom: verticalScale(8),
  },
  playButton: {
    width: scale(36),
    height: scale(36),
    borderRadius: scale(18),
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  requestButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: verticalScale(14),
    paddingHorizontal: scale(20),
    borderRadius: moderateScale(12),
    alignItems: 'center',
    marginHorizontal: PADDING_H,
    marginTop: verticalScale(20),
    ...Platform.select({
      ios: {
        shadowColor: COLORS.black,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  disabledButton: {
    backgroundColor: COLORS.textLight,
  },
  requestButtonText: {
    color: COLORS.white,
    fontSize: moderateScale(16),
    fontWeight: '600',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: PADDING_H,
  },
  loadingText: {
    color: COLORS.textSecondary,
    fontSize: moderateScale(14),
    marginTop: verticalScale(10),
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: PADDING_H,
  },
  errorText: {
    color: COLORS.text,
    fontSize: moderateScale(16),
    textAlign: 'center',
  },
  backButton: {
    marginTop: verticalScale(20),
    paddingVertical: verticalScale(10),
    paddingHorizontal: scale(20),
    backgroundColor: COLORS.primary,
    borderRadius: moderateScale(8),
  },
  backText: {
    color: COLORS.white,
    fontSize: moderateScale(14),
    fontWeight: '600',
  },
});

export default CourseDetailsScreen;