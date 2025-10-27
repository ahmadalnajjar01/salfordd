import React from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  Image, 
  TouchableOpacity, 
  Dimensions,
  SafeAreaView,
  StatusBar,
  Platform 
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';

type RootStackParamList = {
  Home: undefined;
  Main: undefined;
  Dashboard: undefined;
  Login: undefined;
  CourseIntro: undefined;
  Schedule: undefined;
  Learning: undefined;
};

const { width, height } = Dimensions.get('window');

// Responsive scaling functions
const scale = (size: number) => (width / 375) * size;
const verticalScale = (size: number) => (height / 812) * size;
const moderateScale = (size: number, factor = 0.5) => size + (scale(size) - size) * factor;

const ScheduleScreen: React.FC = () => {
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();

  const handleSkip = () => {
    navigation.navigate('Login');
  };

  const handleNext = () => {
    navigation.navigate('Learning');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#F5F1ED" />
      <View style={styles.container}>
        {/* Illustration Card */}
        <View style={styles.illustrationCard}>
          <Image
            source={require('../assets/schedule-illustration.png')}
            style={styles.illustration}
            resizeMode="contain"
          />
        </View>

        {/* Text Content */}
        <View style={styles.textContainer}>
          <Text style={styles.title}>Learn on your own</Text>
          <Text style={styles.highlight}>Schedule</Text>
          <Text style={styles.description}>
            Access courses on the go,{'\n'}anytime, from anywhere.
          </Text>
        </View>

        {/* Spacer to push buttons to bottom */}
        <View style={styles.spacer} />

        {/* Pagination Dots */}
        <View style={styles.paginationContainer}>
          <View style={styles.dot} />
          <View style={[styles.dot, styles.activeDot]} />
          <View style={styles.dot} />
        </View>

        {/* Buttons */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity 
            style={styles.skipButton} 
            onPress={handleSkip} 
            activeOpacity={0.7}
          >
            <Text style={styles.skipText}>Skip</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.nextButton} 
            onPress={handleNext} 
            activeOpacity={0.7}
          >
            <Text style={styles.nextText}>Next</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F5F1ED',
  },
  container: {
    flex: 1,
    backgroundColor: '#F5F1ED',
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingHorizontal: scale(20),
    paddingTop: verticalScale(24),
    paddingBottom: verticalScale(30),
  },
  illustrationCard: {
    backgroundColor: '#B3D9E6',
    borderRadius: moderateScale(28),
    justifyContent: 'center',
    alignItems: 'center',
    width: width - scale(40),
    height: verticalScale(450),
    marginBottom: verticalScale(32),
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 12,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  illustration: {
    width: '85%',
    height: '85%',
  },
  textContainer: {
    alignItems: 'flex-start',
    paddingHorizontal: 0,
    width: '100%',
    marginBottom: verticalScale(20),
  },
  title: {
    fontSize: moderateScale(16),
    color: '#4A4A4A',
    fontWeight: '400',
    marginBottom: verticalScale(4),
    letterSpacing: 0.2,
  },
  highlight: {
    fontSize: moderateScale(42),
    color: '#0D7D8F',
    fontWeight: '800',
    marginBottom: verticalScale(12),
    letterSpacing: 0.5,
  },
  description: {
    fontSize: moderateScale(16),
    color: '#6B6B6B',
    lineHeight: moderateScale(24),
    fontWeight: '400',
  },
  spacer: {
    flex: 1,
  },
  paginationContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: verticalScale(20),
    gap: scale(8),
  },
  dot: {
    width: scale(8),
    height: scale(8),
    borderRadius: scale(4),
    backgroundColor: '#D1D1D1',
  },
  activeDot: {
    backgroundColor: '#0D7D8F',
    width: scale(12),
    height: scale(12),
    borderRadius: scale(6),
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    paddingHorizontal: scale(4),
  },
  skipButton: {
    paddingVertical: verticalScale(12),
    paddingHorizontal: scale(20),
  },
  skipText: {
    fontSize: moderateScale(16),
    color: '#4A4A4A',
    fontWeight: '500',
  },
  nextButton: {
    paddingVertical: verticalScale(12),
    paddingHorizontal: scale(20),
  },
  nextText: {
    fontSize: moderateScale(16),
    color: '#4A4A4A',
    fontWeight: '500',
  },
});

export default ScheduleScreen;