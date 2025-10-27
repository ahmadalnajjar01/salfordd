// src/screens/LoginScreen.tsx
import React from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  Image, 
  TextInput, 
  TouchableOpacity, 
  Dimensions,
  SafeAreaView,
  StatusBar,
  Platform,
  Switch,
  Alert 
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import { logIn, clearStoredData, getStoredUser } from '../services/auth';

type RootStackParamList = {
  Home: undefined;
  Main: undefined;
  Dashboard: undefined;
  Login: undefined;
  CourseIntro: undefined;
  Schedule: undefined;
  Learning: undefined;
  SignUp: undefined;
};

const { width, height } = Dimensions.get('window');

const scale = (size: number) => (width / 375) * size;
const verticalScale = (size: number) => (height / 812) * size;
const moderateScale = (size: number, factor = 0.5) => size + (scale(size) - size) * factor;

const LoginScreen: React.FC = () => {
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();

  const [email, setEmail] = React.useState('abc@gmail.com');
  const [password, setPassword] = React.useState('');
  const [rememberMe, setRememberMe] = React.useState(false);
  const [showPassword, setShowPassword] = React.useState(false);

  // Check if user is already logged in
  React.useEffect(() => {
    const checkStoredUser = async () => {
      const user = await getStoredUser();
      if (user) {
        console.log('Found stored user:', user);
        // Auto-navigate to dashboard if user exists
        navigation.navigate('Dashboard');
      }
    };
    checkStoredUser();
  }, [navigation]);

  const handleLogin = async () => {
    try {
      if (!email || !password) {
        Alert.alert('Error', 'Please enter both email and password');
        return;
      }
      const { user, idToken } = await logIn(email, password);
      console.log('Login successful:', { user, idToken });

      Alert.alert('Success', 'Login successful!');
      navigation.navigate('Dashboard');
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'An error occurred during login';
      console.error('Login error:', errorMessage);
      Alert.alert('Login Error', errorMessage);
    }
  };

  const handleForgotPassword = () => {
    console.log('Forgot Password pressed');
  };

  const handleSignUp = () => {
    navigation.navigate('SignUp');
  };

  const handleGoogleSignIn = () => {
    console.log('Google Sign In pressed');
  };

  const handleAppleSignIn = () => {
    console.log('Apple Sign In pressed');
  };

  const clearToken = async () => {
    await clearStoredData();
    console.log('Token and user data cleared');
    Alert.alert('Info', 'All data cleared. Please log in again.');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#f5f5f5" />
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.headerContainer}>
          <Text style={styles.header}>Login</Text>
          <Text style={styles.subHeader}>Enter your details to log in</Text>
        </View>

        {/* Input Fields */}
        <View style={styles.inputContainer}>
          <View style={styles.inputWrapper}>
            <Image
              source={{ uri: 'https://img.icons8.com/material-outlined/24/000000/new-post.png' }}
              style={styles.inputIcon}
            />
            <TextInput
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              placeholder="abc@gmail.com"
              placeholderTextColor="#b0b0b0"
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>

          <View style={styles.inputWrapper}>
            <Image
              source={{ uri: 'https://img.icons8.com/material-outlined/24/000000/lock.png' }}
              style={styles.inputIcon}
            />
            <TextInput
              style={styles.input}
              value={password}
              onChangeText={setPassword}
              placeholder="Enter your password"
              placeholderTextColor="#b0b0b0"
              secureTextEntry={!showPassword}
            />
            <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
              <Image
                source={{ uri: showPassword 
                  ? 'https://img.icons8.com/material-outlined/24/000000/visible.png'
                  : 'https://img.icons8.com/material-outlined/24/000000/invisible.png'
                }}
                style={styles.eyeIcon}
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* Login Button */}
        <TouchableOpacity style={styles.loginButton} onPress={handleLogin} activeOpacity={0.8}>
          <Text style={styles.loginText}>Login</Text>
        </TouchableOpacity>

        {/* Remember Me & Forgot Password */}
        <View style={styles.optionsContainer}>
          <View style={styles.rememberContainer}>
            <Switch
              value={rememberMe}
              onValueChange={setRememberMe}
              trackColor={{ false: '#e0e0e0', true: '#0d7377' }}
              thumbColor="#ffffff"
              style={styles.switch}
            />
            <Text style={styles.rememberText}>Remember Me</Text>
          </View>
          <TouchableOpacity onPress={handleForgotPassword}>
            <Text style={styles.forgotText}>Forgot Password?</Text>
          </TouchableOpacity>
        </View>

        {/* Divider */}
        <View style={styles.dividerContainer}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>Or</Text>
          <View style={styles.dividerLine} />
        </View>

        {/* Social Login Buttons */}
        <View style={styles.socialContainer}>
          <TouchableOpacity 
            style={styles.socialButton} 
            onPress={handleGoogleSignIn}
            activeOpacity={0.8}
          >
            <Image
              source={{ uri: 'https://img.icons8.com/color/48/000000/google-logo.png' }}
              style={styles.socialIcon}
            />
            <Text style={styles.socialText}>Sign in with Google</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.socialButton} 
            onPress={handleAppleSignIn}
            activeOpacity={0.8}
          >
            <Image
              source={{ uri: 'https://img.icons8.com/ios-filled/50/000000/mac-os.png' }}
              style={styles.socialIcon}
            />
            <Text style={styles.socialText}>Sign in with Apple</Text>
          </TouchableOpacity>
        </View>

        {/* Sign Up Link and Clear Token */}
        <View style={styles.signUpContainer}>
          <Text style={styles.signUpText}>Don't have an account? </Text>
          <TouchableOpacity onPress={handleSignUp}>
            <Text style={styles.signUpLink}>Sign Up</Text>
          </TouchableOpacity>
        </View>
       
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    paddingHorizontal: scale(24),
    paddingTop: verticalScale(60),
  },
  headerContainer: {
    alignItems: 'center',
    marginBottom: verticalScale(40),
  },
  header: {
    fontSize: moderateScale(32),
    color: '#0d7377',
    fontWeight: 'bold',
    marginBottom: verticalScale(8),
  },
  subHeader: {
    fontSize: moderateScale(14),
    color: '#8a8a8a',
  },
  inputContainer: {
    marginBottom: verticalScale(20),
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: moderateScale(12),
    paddingHorizontal: scale(16),
    paddingVertical: verticalScale(14),
    marginBottom: verticalScale(16),
    borderWidth: 1,
    borderColor: '#e8e8e8',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 3,
      },
      android: {
        elevation: 1,
      },
    }),
  },
  inputIcon: {
    width: scale(20),
    height: scale(20),
    marginRight: scale(12),
    tintColor: '#b0b0b0',
  },
  input: {
    flex: 1,
    fontSize: moderateScale(14),
    color: '#3a3a3a',
  },
  eyeIcon: {
    width: scale(20),
    height: scale(20),
    tintColor: '#b0b0b0',
  },
  loginButton: {
    backgroundColor: '#0d7377',
    paddingVertical: verticalScale(14),
    borderRadius: moderateScale(12),
    alignItems: 'center',
    marginBottom: verticalScale(16),
    ...Platform.select({
      ios: {
        shadowColor: '#0d7377',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 6,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  loginText: {
    fontSize: moderateScale(16),
    color: '#ffffff',
    fontWeight: '600',
  },
  optionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: verticalScale(24),
  },
  rememberContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  switch: {
    transform: [{ scaleX: 0.8 }, { scaleY: 0.8 }],
  },
  rememberText: {
    fontSize: moderateScale(13),
    color: '#3a3a3a',
    marginLeft: scale(4),
  },
  forgotText: {
    fontSize: moderateScale(13),
    color: '#0d7377',
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: verticalScale(24),
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#e0e0e0',
  },
  dividerText: {
    fontSize: moderateScale(13),
    color: '#8a8a8a',
    marginHorizontal: scale(12),
  },
  socialContainer: {
    marginBottom: verticalScale(24),
  },
  socialButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ffffff',
    paddingVertical: verticalScale(14),
    borderRadius: moderateScale(12),
    marginBottom: verticalScale(12),
    borderWidth: 1,
    borderColor: '#e8e8e8',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 3,
      },
      android: {
        elevation: 1,
      },
    }),
  },
  socialIcon: {
    width: scale(22),
    height: scale(22),
    marginRight: scale(12),
  },
  socialText: {
    fontSize: moderateScale(14),
    color: '#3a3a3a',
    fontWeight: '500',
  },
  signUpContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  signUpText: {
    fontSize: moderateScale(14),
    color: '#8a8a8a',
  },
  signUpLink: {
    fontSize: moderateScale(14),
    color: '#0d7377',
    fontWeight: '600',
  },
});

export default LoginScreen;