import React from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TextInput, 
  TouchableOpacity, 
  Dimensions,
  SafeAreaView,
  StatusBar,
  Platform,
  Alert,
  ActivityIndicator,
  ScrollView
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import { Feather } from '@expo/vector-icons';
import { signUp } from '../services/auth';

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

const SignUpScreen: React.FC = () => {
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();

  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [confirmPassword, setConfirmPassword] = React.useState('');
  const [displayName, setDisplayName] = React.useState('');
  const [showPassword, setShowPassword] = React.useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = React.useState(false);
  const [loading, setLoading] = React.useState(false);

  const handleSignUp = async () => {
    try {
      // Validation
      if (!email || !password || !confirmPassword) {
        Alert.alert('Error', 'Please fill all fields');
        return;
      }
      
      if (!email.includes('@') || !email.includes('.')) {
        Alert.alert('Error', 'Please enter a valid email address');
        return;
      }
      
      if (password.length < 6) {
        Alert.alert('Error', 'Password must be at least 6 characters');
        return;
      }
      
      if (password !== confirmPassword) {
        Alert.alert('Error', 'Passwords do not match');
        return;
      }

      setLoading(true);
      console.log('🚀 Starting signup process...');

      const { user, idToken } = await signUp(email.trim(), password, displayName.trim() || null);
      console.log('✅ Signup successful:', { user, idToken });

      Alert.alert('Success', 'Account created successfully!', [
        { 
          text: 'OK', 
          onPress: () => navigation.navigate('Login') 
        }
      ]);
      
    } catch (error: unknown) {
      let message = 'An error occurred during sign up';
      
      if (error instanceof Error) {
        message = error.message;
        console.error('❌ Sign up error details:', {
          message: error.message,
          name: error.name
        });
      } else {
        console.error('❌ Unknown sign up error:', error);
      }
      
      Alert.alert('Sign Up Error', message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#F5F1ED" />
      <ScrollView 
        contentContainerStyle={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          {/* Header */}
          <View style={styles.headerContainer}>
            <Text style={styles.header}>Sign up</Text>
            <Text style={styles.subHeader}>Enter your details to Sign up</Text>
          </View>

          {/* Input Fields */}
          <View style={styles.inputContainer}>
            {/* Email Input */}
            <View style={styles.inputWrapper}>
              <Feather name="mail" size={20} color="#0D7D8F" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                value={email}
                onChangeText={setEmail}
                placeholder="abc@email.com"
                placeholderTextColor="#B0B0B0"
                keyboardType="email-address"
                autoCapitalize="none"
                editable={!loading}
              />
            </View>

            {/* Password Input */}
            <View style={styles.inputWrapper}>
              <Feather name="lock" size={20} color="#B0B0B0" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                value={password}
                onChangeText={setPassword}
                placeholder="Enter your password"
                placeholderTextColor="#B0B0B0"
                secureTextEntry={!showPassword}
                editable={!loading}
              />
              <TouchableOpacity 
                onPress={() => setShowPassword(!showPassword)}
                disabled={loading}
              >
                <Feather 
                  name={showPassword ? "eye" : "eye-off"} 
                  size={20} 
                  color="#B0B0B0" 
                />
              </TouchableOpacity>
            </View>

            {/* Confirm Password Input */}
            <View style={styles.inputWrapper}>
              <Feather name="lock" size={20} color="#B0B0B0" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                placeholder="Confirm password"
                placeholderTextColor="#B0B0B0"
                secureTextEntry={!showConfirmPassword}
                editable={!loading}
              />
              <TouchableOpacity 
                onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                disabled={loading}
              >
                <Feather 
                  name={showConfirmPassword ? "eye" : "eye-off"} 
                  size={20} 
                  color="#B0B0B0" 
                />
              </TouchableOpacity>
            </View>
          </View>

          {/* Sign Up Button */}
          <TouchableOpacity 
            style={[styles.signUpButton, loading && styles.signUpButtonDisabled]} 
            onPress={handleSignUp} 
            activeOpacity={0.8}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#ffffff" />
            ) : (
              <Text style={styles.signUpText}>Sign up</Text>
            )}
          </TouchableOpacity>

          {/* Spacer */}
          <View style={styles.spacer} />

          {/* Login Link at Bottom */}
          <View style={styles.loginContainer}>
            <Text style={styles.loginText}>Joined us before? </Text>
            <TouchableOpacity 
              onPress={() => navigation.navigate('Login')}
              disabled={loading}
            >
              <Text style={styles.loginLink}>Sign Up</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F5F1ED',
  },
  scrollContainer: {
    flexGrow: 1,
  },
  container: {
    flex: 1,
    backgroundColor: '#F5F1ED',
    paddingHorizontal: scale(24),
    paddingTop: verticalScale(80),
    paddingBottom: verticalScale(40),
  },
  headerContainer: {
    alignItems: 'center',
    marginBottom: verticalScale(40),
  },
  header: {
    fontSize: moderateScale(36),
    color: '#0D7D8F',
    fontWeight: '800',
    marginBottom: verticalScale(8),
    letterSpacing: 0.5,
  },
  subHeader: {
    fontSize: moderateScale(15),
    color: '#6B6B6B',
    fontWeight: '400',
  },
  inputContainer: {
    marginBottom: verticalScale(24),
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: moderateScale(16),
    paddingHorizontal: scale(16),
    paddingVertical: verticalScale(16),
    marginBottom: verticalScale(16),
    borderWidth: 1.5,
    borderColor: '#0D7D8F',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 4,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  inputIcon: {
    marginRight: scale(12),
  },
  input: {
    flex: 1,
    fontSize: moderateScale(15),
    color: '#3A3A3A',
  },
  signUpButton: {
    backgroundColor: '#0D7D8F',
    paddingVertical: verticalScale(16),
    borderRadius: moderateScale(28),
    alignItems: 'center',
    marginBottom: verticalScale(20),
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
  signUpButtonDisabled: {
    backgroundColor: '#8A8A8A',
  },
  signUpText: {
    fontSize: moderateScale(16),
    color: '#FFFFFF',
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  spacer: {
    flex: 1,
  },
  loginContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: verticalScale(20),
  },
  loginText: {
    fontSize: moderateScale(15),
    color: '#6B6B6B',
  },
  loginLink: {
    fontSize: moderateScale(15),
    color: '#0D7D8F',
    fontWeight: '700',
  },
});

export default SignUpScreen;