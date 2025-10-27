import React from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  Image, 
  TouchableOpacity, 
  Dimensions,
  StatusBar,
  SafeAreaView,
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
};

const { width, height } = Dimensions.get('window');

// Responsive scaling functions
const scale = (size: number) => (width / 375) * size;
const verticalScale = (size: number) => (height / 812) * size;
const moderateScale = (size: number, factor = 0.5) => size + (scale(size) - size) * factor;

const MainScreen: React.FC = () => {
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();

  const handleGetStarted = () => {
    navigation.navigate('CourseIntro');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#F5F1ED" />
      <View style={styles.container}>
        {/* Illustration Card */}
        <View style={styles.illustrationCard}>
          <Image
            source={require('../assets/welcome-illustration.png')}
            style={styles.illustration}
            resizeMode="contain"
          />
        </View>

        {/* Text Content */}
        <View style={styles.textContainer}>
          <Text style={styles.welcomeText}>Welcome to</Text>
          <Text style={styles.salfordText}>SALFORD</Text>
          <Text style={styles.descriptionText}>
            Unlock the best IT courses{'\n'}for your career growth.
          </Text>
        </View>

        {/* Get Started Button */}
        <TouchableOpacity 
          style={styles.button}
          onPress={handleGetStarted}
          activeOpacity={0.8}
        >
          <Text style={styles.buttonText}>Get Started</Text>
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
    alignItems: 'flex-start',
    justifyContent: 'flex-start',
    paddingHorizontal: scale(20),
    paddingTop: verticalScale(24),
  },
  illustrationCard: {
    width: width - scale(40),
    height: verticalScale(450),
    backgroundColor: '#B3E0DD',
    borderRadius: moderateScale(28),
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: verticalScale(32),
    alignSelf: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: {
          width: 0,
          height: 4,
        },
        shadowOpacity: 0.08,
        shadowRadius: 12,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  illustration: {
    width: '90%',
    height: '90%',
  },
  textContainer: {
    alignItems: 'flex-start',
    paddingHorizontal: 0,
    marginBottom: verticalScale(24),
  },
  welcomeText: {
    fontSize: moderateScale(16),
    color: '#4A4A4A',
    fontWeight: '400',
    marginBottom: verticalScale(4),
    letterSpacing: 0.2,
  },
  salfordText: {
    fontSize: moderateScale(42),
    fontWeight: '800',
    color: '#0D7D8F',
    letterSpacing: 1,
    marginBottom: verticalScale(12),
  },
  descriptionText: {
    fontSize: moderateScale(16),
    color: '#6B6B6B',
    lineHeight: moderateScale(24),
    fontWeight: '400',
  },
  button: {
    backgroundColor: '#0D7D8F',
    paddingVertical: verticalScale(16),
    paddingHorizontal: scale(48),
    borderRadius: moderateScale(28),
    alignSelf: 'flex-start',
    marginTop: verticalScale(8),
    ...Platform.select({
      ios: {
        shadowColor: '#0D7D8F',
        shadowOffset: {
          width: 0,
          height: 6,
        },
        shadowOpacity: 0.25,
        shadowRadius: 8,
      },
      android: {
        elevation: 6,
      },
    }),
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: moderateScale(16),
    fontWeight: '600',
    letterSpacing: 0.3,
  },
});

export default MainScreen;