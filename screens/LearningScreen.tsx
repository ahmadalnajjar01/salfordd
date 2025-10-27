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

const LearningScreen: React.FC = () => {
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();

  const handleStartLearning = () => {
    navigation.navigate('Login');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#F5F1ED" />
      <View style={styles.container}>
        {/* Illustration Card */}
        <View style={styles.illustrationCard}>
          <Image
            source={require('../assets/learning-illustration.png')}
            style={styles.illustration}
            resizeMode="contain"
          />
        </View>

        {/* Text Content */}
        <View style={styles.textContainer}>
          <Text style={styles.title}>Ready to dive into</Text>
          <Text style={styles.highlight}>Learning?</Text>
          <Text style={styles.description}>
            Access courses on the go,{'\n'}anytime, from anywhere.
          </Text>
        </View>

        {/* Spacer to push button to bottom */}
        <View style={styles.spacer} />

        {/* Start Learning Button */}
        <TouchableOpacity 
          style={styles.startButton} 
          onPress={handleStartLearning} 
          activeOpacity={0.8}
        >
          <Text style={styles.startText}>Start Learning</Text>
        </TouchableOpacity>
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
  startButton: {
    backgroundColor: '#0D7D8F',
    paddingVertical: verticalScale(16),
    paddingHorizontal: scale(48),
    borderRadius: moderateScale(28),
    alignSelf: 'flex-start',
    ...Platform.select({
      ios: {
        shadowColor: '#0D7D8F',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.25,
        shadowRadius: 8,
      },
      android: {
        elevation: 6,
      },
    }),
  },
  startText: {
    fontSize: moderateScale(16),
    color: '#FFFFFF',
    fontWeight: '600',
    letterSpacing: 0.3,
  },
});

export default LearningScreen;