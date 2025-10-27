import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  ActivityIndicator,
  Image,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { Video, ResizeMode, AVPlaybackStatus } from 'expo-av';

type RootStackParamList = {
  Dashboard: undefined;
  CourseDetails: { id: string };
  CourseList: { category?: string } | undefined;
  CoursePlaying: { lessonId: string; courseId: string };
};

type CoursePlayingRouteProp = RouteProp<RootStackParamList, 'CoursePlaying'>;

type WeekModule = {
  _id: string;
  week: string;
  title: string;
  lessons?: number;
  chapters?: number;
};

const { width, height } = Dimensions.get('window');

const scale = (size: number) => (width / 375) * size;
const verticalScale = (size: number) => (height / 812) * size;
const moderateScale = (size: number, factor = 0.5) => size + (scale(size) - size) * factor;

const COLORS = {
  primary: '#00838F',
  primaryDark: '#006064',
  text: '#1F2937',
  textSecondary: '#6B7280',
  background: '#F5F5F5',
  white: '#FFFFFF',
  black: '#000000',
  border: '#E5E7EB',
};

const PADDING_H = 20;

const CoursePlayingScreen: React.FC = () => {
  const navigation = useNavigation<import('@react-navigation/native').NavigationProp<RootStackParamList>>();
  const route = useRoute<CoursePlayingRouteProp>();
  const { lessonId, courseId } = route.params;

  const videoRef = useRef<Video>(null);
  const [status, setStatus] = useState<AVPlaybackStatus>({} as AVPlaybackStatus);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Mock data
  const courseTitle = "UI & UX Design Basic";
  const totalLessons = 48;
  const totalChapters = 25;
  const totalStudents = 163;
  const videoUrl = 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4';

  const studentAvatars = [
    'https://randomuser.me/api/portraits/men/1.jpg',
    'https://randomuser.me/api/portraits/women/2.jpg',
    'https://randomuser.me/api/portraits/men/3.jpg',
    'https://randomuser.me/api/portraits/women/4.jpg',
  ];

  const weekModules: WeekModule[] = [
    { _id: '1', week: 'Week 1-2:', title: 'Introduction to UI/UX Design' },
    { _id: '2', week: 'Week 3-4:', title: 'User Research and analysis' },
    { _id: '3', week: 'Week 5-6:', title: 'Introduction to UI/UX Design' },
  ];

  const courseDescription = `A UI UX Designer Is A Professional Who Identifies New Opportunities To Create Better User Experiences. Aesthetically Pleasing Branding Strategies Help Them Effectively Reach More Customers. They Also Ensure That The End-To-End Journey With Their Products Or Services Meets Desired Outcomes.`;

  const handlePlayPause = async () => {
    if (status.isLoaded) {
      if (status.isPlaying) {
        await videoRef.current?.pauseAsync();
        setIsPlaying(false);
      } else {
        await videoRef.current?.playAsync();
        setIsPlaying(true);
      }
    }
  };

  const handleVideoLoad = (loadStatus: AVPlaybackStatus) => {
    if (loadStatus.isLoaded) {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.black} />

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Video Player Section */}
        <View style={styles.videoSection}>
          {/* Back Button */}
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => navigation.goBack()}
            activeOpacity={0.7}
          >
            <Feather name="chevron-left" size={24} color={COLORS.text} />
          </TouchableOpacity>

          {/* Video Player */}
          <View style={styles.videoContainer}>
            <Video
              ref={videoRef}
              style={styles.video}
              source={{ uri: videoUrl }}
              useNativeControls={false}
              resizeMode={ResizeMode.COVER}
              isLooping={false}
              onPlaybackStatusUpdate={(playbackStatus) => {
                setStatus(playbackStatus);
                if (playbackStatus.isLoaded) {
                  setIsPlaying(playbackStatus.isPlaying);
                }
              }}
              onLoad={handleVideoLoad}
            />

            {isLoading && (
              <View style={styles.loadingOverlay}>
                <ActivityIndicator size="large" color={COLORS.white} />
              </View>
            )}

            {/* Play Button Overlay */}
            {!isLoading && !isPlaying && (
              <TouchableOpacity
                style={styles.playOverlay}
                onPress={handlePlayPause}
                activeOpacity={0.9}
              >
                <View style={styles.playButton}>
                  <Feather name="play" size={32} color={COLORS.primary} />
                </View>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Course Info Section */}
        <View style={styles.courseInfoSection}>
          {/* Stats */}
          <View style={styles.statsRow}>
            <Feather name="book-open" size={16} color={COLORS.textSecondary} />
            <Text style={styles.statsText}>
              {totalLessons} Lessons • {totalChapters} Chapters
            </Text>
          </View>

          {/* Course Title */}
          <Text style={styles.courseTitle}>{courseTitle}</Text>

          {/* Students Section */}
          <View style={styles.studentsSection}>
            <View style={styles.avatarGroup}>
              {studentAvatars.map((avatar, index) => (
                <Image
                  key={index}
                  source={{ uri: avatar }}
                  style={[styles.avatar, { marginLeft: index > 0 ? -12 : 0 }]}
                />
              ))}
              <View style={[styles.avatar, styles.moreAvatar, { marginLeft: -12 }]}>
                <Text style={styles.moreAvatarText}>{totalStudents}+</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Description Section */}
        <View style={styles.descriptionSection}>
          <Text style={styles.sectionTitle}>Description</Text>
          <Text style={styles.descriptionText}>{courseDescription}</Text>
        </View>

        {/* Week Modules Section */}
        <View style={styles.modulesSection}>
          {weekModules.map((module, index) => (
            <View key={module._id} style={styles.moduleCard}>
              <View style={styles.moduleIcon}>
                <Feather name="book-open" size={22} color={COLORS.white} />
              </View>
              <View style={styles.moduleContent}>
                <Text style={styles.moduleWeek}>{module.week}</Text>
                <Text style={styles.moduleTitle}>{module.title}</Text>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>

    
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: verticalScale(100),
  },
  videoSection: {
    position: 'relative',
  },
  backBtn: {
    position: 'absolute',
    top: verticalScale(16),
    left: scale(20),
    width: scale(40),
    height: scale(40),
    borderRadius: scale(20),
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  videoContainer: {
    width: '100%',
    height: verticalScale(280),
    backgroundColor: COLORS.black,
    position: 'relative',
  },
  video: {
    width: '100%',
    height: '100%',
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  playOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  playButton: {
    width: scale(70),
    height: scale(70),
    borderRadius: scale(35),
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  courseInfoSection: {
    paddingHorizontal: PADDING_H,
    paddingTop: verticalScale(20),
    paddingBottom: verticalScale(16),
    backgroundColor: COLORS.white,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(6),
    marginBottom: verticalScale(12),
  },
  statsText: {
    fontSize: moderateScale(13),
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  courseTitle: {
    fontSize: moderateScale(26),
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: verticalScale(16),
    lineHeight: moderateScale(32),
  },
  studentsSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarGroup: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: scale(40),
    height: scale(40),
    borderRadius: scale(20),
    borderWidth: 2,
    borderColor: COLORS.white,
  },
  moreAvatar: {
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  moreAvatarText: {
    fontSize: moderateScale(11),
    fontWeight: '700',
    color: COLORS.white,
  },
  descriptionSection: {
    paddingHorizontal: PADDING_H,
    paddingVertical: verticalScale(20),
    backgroundColor: COLORS.white,
    marginTop: verticalScale(8),
  },
  sectionTitle: {
    fontSize: moderateScale(20),
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: verticalScale(12),
  },
  descriptionText: {
    fontSize: moderateScale(14),
    lineHeight: moderateScale(22),
    color: COLORS.textSecondary,
  },
  modulesSection: {
    paddingHorizontal: PADDING_H,
    paddingTop: verticalScale(20),
    gap: verticalScale(12),
  },
  moduleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    padding: scale(16),
    borderRadius: moderateScale(16),
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  moduleIcon: {
    width: scale(48),
    height: scale(48),
    borderRadius: scale(24),
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: scale(14),
  },
  moduleContent: {
    flex: 1,
  },
  moduleWeek: {
    fontSize: moderateScale(13),
    color: COLORS.textSecondary,
    fontWeight: '500',
    marginBottom: verticalScale(4),
  },
  moduleTitle: {
    fontSize: moderateScale(16),
    fontWeight: '600',
    color: COLORS.text,
    lineHeight: moderateScale(20),
  },
  fabButton: {
    position: 'absolute',
    bottom: verticalScale(30),
    alignSelf: 'center',
    width: scale(60),
    height: scale(60),
    borderRadius: scale(30),
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
});

export default CoursePlayingScreen;