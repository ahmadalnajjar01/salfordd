// src/screens/PaymentMethodScreen.tsx
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  StatusBar,
  Platform,
  TextInput,
  Dimensions,
  Modal,
} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import { useNavigation } from '@react-navigation/native';
import type { NavigationProp } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type RootStackParamList = {
  SubscriptionPlans: undefined;
  PaymentMethod: undefined;
};

const { width, height } = Dimensions.get('window');

// Responsive helpers
const scale = (size: number) => (width / 375) * size;
const verticalScale = (size: number) => (height / 812) * size;
const moderateScale = (size: number, factor = 0.5) => size + (scale(size) - size) * factor;

// Colors matching the screenshot
const COLORS = {
  primary: '#0A7A7D', // Teal/cyan button color
  background: '#FAFAFA',
  white: '#FFFFFF',
  text: '#000000',
  textSecondary: '#BDBDBD',
  border: '#EEEEEE',
  inputBg: '#FFFFFF',
  radioSelected: '#1A237E',
  visaBlue: '#1A1F71',
  paypalBlue: '#003087',
  googleBlue: '#4285F4',
  googleRed: '#EA4335',
  googleYellow: '#FBBC05',
  googleGreen: '#34A853',
};

const PADDING_H = 20;

const PaymentMethodScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const insets = useSafeAreaInsets();

  const [selectedMethod, setSelectedMethod] = useState<'visa' | 'paypal' | 'gpay'>('visa');
  const [cardNumber, setCardNumber] = useState('');
  const [holderName, setHolderName] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [cvv, setCvv] = useState('');
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const handleProceedPayment = () => {
    // Show success modal
    setShowSuccessModal(true);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />

      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top > 0 ? insets.top : 8 }]}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => navigation.goBack()}
        >
          <Feather name="chevron-left" size={26} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Payment Method</Text>
        <TouchableOpacity style={styles.moreBtn}>
          <Feather name="more-vertical" size={22} color={COLORS.text} />
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Title Section */}
        <View style={styles.titleSection}>
          <Text style={styles.mainTitle}>Add Payment Method</Text>
          <Text style={styles.subtitle}>
            CHOOSE YOUR PAYMENT PREFERENCE
          </Text>
        </View>

        {/* Payment Type Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Payment Type</Text>
          
          <View style={styles.paymentOptions}>
            {/* VISA Option */}
            <TouchableOpacity
              style={[
                styles.paymentCard,
                selectedMethod === 'visa' && styles.paymentCardSelected
              ]}
              onPress={() => setSelectedMethod('visa')}
            >
              <View style={[
                styles.radioOuter,
                selectedMethod === 'visa' && styles.radioOuterSelected
              ]}>
                {selectedMethod === 'visa' && <View style={styles.radioInner} />}
              </View>
              <FontAwesome name="cc-visa" size={24} color={COLORS.visaBlue} />
              <Text style={styles.visaText}>VISA</Text>
            </TouchableOpacity>

            {/* PayPal Option */}
            <TouchableOpacity
              style={[
                styles.paymentCard,
                selectedMethod === 'paypal' && styles.paymentCardSelected
              ]}
              onPress={() => setSelectedMethod('paypal')}
            >
              <View style={[
                styles.radioOuter,
                selectedMethod === 'paypal' && styles.radioOuterSelected
              ]}>
                {selectedMethod === 'paypal' && <View style={styles.radioInner} />}
              </View>
              <FontAwesome name="paypal" size={20} color={COLORS.paypalBlue} />
              <Text style={styles.paymentMethodText}>PayPal</Text>
            </TouchableOpacity>

            {/* G Pay Option */}
            <TouchableOpacity
              style={[
                styles.paymentCard,
                selectedMethod === 'gpay' && styles.paymentCardSelected
              ]}
              onPress={() => setSelectedMethod('gpay')}
            >
              <View style={[
                styles.radioOuter,
                selectedMethod === 'gpay' && styles.radioOuterSelected
              ]}>
                {selectedMethod === 'gpay' && <View style={styles.radioInner} />}
              </View>
              <View style={styles.googleIcon}>
                <Text style={styles.gText}>G</Text>
              </View>
              <Text style={styles.paymentMethodText}>Pay</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Form Inputs */}
        <View style={styles.formSection}>
          {/* Card Number */}
          <View style={styles.inputWrapper}>
            <View style={styles.inputIcon}>
              <Feather name="credit-card" size={18} color={COLORS.textSecondary} />
            </View>
            <TextInput
              style={styles.textInput}
              placeholder="Enter Card Number"
              placeholderTextColor={COLORS.textSecondary}
              value={cardNumber}
              onChangeText={setCardNumber}
              keyboardType="numeric"
            />
          </View>

          {/* Card Holder Name */}
          <View style={styles.inputWrapper}>
            <View style={styles.inputIcon}>
              <Feather name="user" size={18} color={COLORS.textSecondary} />
            </View>
            <TextInput
              style={styles.textInput}
              placeholder="Enter Card Holder Name"
              placeholderTextColor={COLORS.textSecondary}
              value={holderName}
              onChangeText={setHolderName}
            />
          </View>

          {/* Expiry Date */}
          <View style={styles.inputWrapper}>
            <View style={styles.inputIcon}>
              <Feather name="calendar" size={18} color={COLORS.textSecondary} />
            </View>
            <TextInput
              style={styles.textInput}
              placeholder="Enter Expiry Date"
              placeholderTextColor={COLORS.textSecondary}
              value={expiryDate}
              onChangeText={setExpiryDate}
              keyboardType="numeric"
            />
          </View>

          {/* CVV */}
          <View style={styles.inputWrapper}>
            <View style={styles.inputIcon}>
              <Feather name="lock" size={18} color={COLORS.textSecondary} />
            </View>
            <TextInput
              style={styles.textInput}
              placeholder="Enter CVV"
              placeholderTextColor={COLORS.textSecondary}
              value={cvv}
              onChangeText={setCvv}
              keyboardType="numeric"
              secureTextEntry
              maxLength={4}
            />
          </View>
        </View>

        {/* Proceed Button */}
        <TouchableOpacity style={styles.proceedButton} onPress={handleProceedPayment}>
          <Text style={styles.proceedButtonText}>Proceed to Payment</Text>
        </TouchableOpacity>

        {/* Bottom spacing */}
        <View style={{ height: verticalScale(40) }} />
      </ScrollView>

      {/* Success Modal */}
      <Modal
        visible={showSuccessModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowSuccessModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {/* Success Icon */}
            <View style={styles.successIconContainer}>
              <View style={styles.successIcon}>
                <Feather name="check" size={40} color={COLORS.white} />
              </View>
            </View>

            {/* Success Text */}
            <Text style={styles.successTitle}>
              Your Subscription is Successful!
            </Text>
            <Text style={styles.successSubtitle}>
              Enjoy Unlimited Access
            </Text>

            {/* Go to Courses Button */}
            <TouchableOpacity 
              style={styles.goToCoursesButton}
              onPress={() => {
                setShowSuccessModal(false);
                // Navigate to courses screen
                navigation.navigate('SubscriptionPlans');
              }}
            >
              <Text style={styles.goToCoursesText}>Go to Courses</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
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
    paddingBottom: 12,
    backgroundColor: COLORS.background,
  },
  backBtn: {
    padding: 4,
  },
  moreBtn: {
    padding: 4,
  },
  headerTitle: {
    fontSize: moderateScale(17),
    fontWeight: '400',
    color: COLORS.text,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: PADDING_H,
  },
  titleSection: {
    marginTop: verticalScale(20),
    marginBottom: verticalScale(24),
  },
  mainTitle: {
    fontSize: moderateScale(22),
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 6,
  },
  subtitle: {
    fontSize: moderateScale(10),
    fontWeight: '400',
    color: COLORS.textSecondary,
    letterSpacing: 0.8,
  },
  section: {
    marginBottom: verticalScale(24),
  },
  sectionTitle: {
    fontSize: moderateScale(14),
    fontWeight: '400',
    color: COLORS.text,
    marginBottom: verticalScale(14),
  },
  paymentOptions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: scale(10),
  },
  paymentCard: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 10,
    paddingVertical: verticalScale(12),
    paddingHorizontal: scale(6),
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: scale(5),
  },
  paymentCardSelected: {
    borderColor: COLORS.radioSelected,
    borderWidth: 1.5,
  },
  radioOuter: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: COLORS.textSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOuterSelected: {
    borderColor: COLORS.radioSelected,
  },
  radioInner: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.radioSelected,
  },
  visaText: {
    fontSize: moderateScale(13),
    fontWeight: '700',
    color: COLORS.visaBlue,
  },
  paymentMethodText: {
    fontSize: moderateScale(13),
    fontWeight: '500',
    color: COLORS.text,
  },
  googleIcon: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  gText: {
    fontSize: moderateScale(12),
    fontWeight: '700',
    color: COLORS.googleRed,
  },
  formSection: {
    gap: verticalScale(14),
    marginBottom: verticalScale(28),
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: scale(14),
    paddingVertical: verticalScale(13),
  },
  inputIcon: {
    marginRight: scale(10),
  },
  textInput: {
    flex: 1,
    fontSize: moderateScale(13),
    color: COLORS.text,
    padding: 0,
  },
  proceedButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 25,
    paddingVertical: verticalScale(15),
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      ios: {
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.25,
        shadowRadius: 6,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  proceedButtonText: {
    color: COLORS.white,
    fontSize: moderateScale(15),
    fontWeight: '600',
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: scale(24),
  },
  modalContent: {
    backgroundColor: COLORS.white,
    borderRadius: 24,
    paddingVertical: verticalScale(40),
    paddingHorizontal: scale(32),
    alignItems: 'center',
    width: '100%',
    maxWidth: scale(340),
  },
  successIconContainer: {
    marginBottom: verticalScale(24),
  },
  successIcon: {
    width: scale(80),
    height: scale(80),
    borderRadius: scale(40),
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      ios: {
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  successTitle: {
    fontSize: moderateScale(18),
    fontWeight: '700',
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: verticalScale(8),
  },
  successSubtitle: {
    fontSize: moderateScale(14),
    fontWeight: '400',
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: verticalScale(28),
  },
  goToCoursesButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 25,
    paddingVertical: verticalScale(14),
    paddingHorizontal: scale(40),
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      ios: {
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.25,
        shadowRadius: 5,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  goToCoursesText: {
    color: COLORS.white,
    fontSize: moderateScale(15),
    fontWeight: '600',
  },
});

export default PaymentMethodScreen;