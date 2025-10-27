// src/screens/SubscriptionPlansScreen.tsx
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  StatusBar,
  Platform,
  Dimensions,
} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { useNavigation } from '@react-navigation/native';
import type { NavigationProp } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type RootStackParamList = {
  Dashboard: undefined;
  SubscriptionPlans: undefined;
  PaymentMethod: undefined;
};

const { width, height } = Dimensions.get('window');

// Responsive helpers
const scale = (size: number) => (width / 375) * size;
const verticalScale = (size: number) => (height / 812) * size;
const moderateScale = (size: number, factor = 0.5) => size + (scale(size) - size) * factor;

// Colors matching the reference image
const COLORS = {
  primary: '#0891B2', // Cyan/Teal color from image
  primaryDark: '#0E7490',
  text: '#0F172A',
  textSecondary: '#64748B',
  textLight: '#94A3B8',
  background: '#FEF7F4', // Warm beige background
  white: '#FFFFFF',
  black: '#000000',
  border: '#F1F5F9',
  cardBg: '#FFFFFF',
};

const PADDING_H = 20;

const SubscriptionPlansScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const insets = useSafeAreaInsets();

  // Plans data matching the reference
  const plans = [
    {
      id: 'basic',
      title: 'Basic Plan',
      subtitle: 'Unlock Essential Courses\nAnd Features.',
      price: '9.99',
      period: 'Monthly',
      features: [],
      isPremium: false,
    },
    {
      id: 'pro',
      title: 'Pro Plan',
      subtitle: 'Get Certificates And Offline\nAccess.',
      price: '9.99',
      period: 'Monthly',
      features: [],
      isPremium: false,
    },
    {
      id: 'premium',
      title: 'Premium Plan',
      subtitle: 'Exclusive Content And VIP\nSupport.',
      price: '9.99',
      period: 'Monthly',
      features: [
        'Access To All Courses',
        'Certification On Completion',
        'Offline Access',
        'Premium Support',
        'Access To Exclusive Content'
      ],
      isPremium: true,
    },
  ];

  const renderFeature = (feature: string, index: number) => (
    <View key={index} style={styles.featureRow}>
      <View style={styles.checkCircle}>
        <Feather name="check" size={16} color={COLORS.primary} />
      </View>
      <Text style={styles.featureText}>{feature}</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />

      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <TouchableOpacity
          style={styles.backBtn}
          activeOpacity={0.7}
          onPress={() => navigation.goBack()}
        >
          <Feather name="chevron-left" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Subscription Plans</Text>
        <TouchableOpacity style={styles.moreBtn} activeOpacity={0.7}>
          <Feather name="bell" size={22} color={COLORS.text} />
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Hero Title */}
        <View style={styles.hero}>
          <Text style={styles.heroText}>
            Choose The Right Plan For{'\n'}
            <Text style={styles.heroHighlight}>Your Learning Journey.</Text>
          </Text>
        </View>

        {/* Plans */}
        <View style={styles.plansContainer}>
          {plans.map((plan) => {
            const isPremium = plan.isPremium;
            return (
              <View
                key={plan.id}
                style={[
                  styles.planCard,
                  isPremium && styles.planCardPremium,
                ]}
              >
                {/* Plan Header */}
                <View style={styles.planHeader}>
                  <View style={styles.planLeft}>
                    <Text style={[styles.planTitle, isPremium && styles.planTitlePremium]}>
                      {plan.title}
                    </Text>
                    <Text style={[styles.planSubtitle, isPremium && styles.planSubtitlePremium]}>
                      {plan.subtitle}
                    </Text>
                  </View>
                  
                  <View style={styles.planRight}>
                    <Text style={[styles.price, isPremium && styles.pricePremium]}>
                      ${plan.price}
                    </Text>
                    <Text style={[styles.period, isPremium && styles.periodPremium]}>
                      {plan.period}
                    </Text>
                  </View>
                </View>

                {/* Premium Features List */}
                {isPremium && (
                  <View style={styles.featuresContainer}>
                    {plan.features.map(renderFeature)}
                  </View>
                )}

                {/* Subscribe Button */}
                {isPremium && (
                  <TouchableOpacity
                    style={styles.subscribeBtn}
                    activeOpacity={0.85}
                    onPress={() => navigation.navigate('PaymentMethod')}
                  >
                    <Text style={styles.subscribeBtnText}>
                      Subscribe Now
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            );
          })}
        </View>

        {/* Bottom spacing */}
        <View style={{ height: verticalScale(40) }} />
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
    paddingBottom: verticalScale(16),
  },
  backBtn: {
    width: scale(40),
    height: scale(40),
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: moderateScale(17),
    fontWeight: '600',
    color: COLORS.text,
    letterSpacing: -0.2,
  },
  moreBtn: {
    width: scale(40),
    height: scale(40),
    alignItems: 'center',
    justifyContent: 'center',
  },

  scrollContent: {
    paddingHorizontal: PADDING_H,
  },

  hero: {
    marginBottom: verticalScale(28),
    marginTop: verticalScale(8),
  },
  heroText: {
    fontSize: moderateScale(28),
    lineHeight: moderateScale(36),
    color: COLORS.text,
    fontWeight: '400',
    letterSpacing: -0.6,
  },
  heroHighlight: {
    fontWeight: '700',
    color: COLORS.text,
  },

  plansContainer: {
    gap: verticalScale(20),
  },

  planCard: {
    backgroundColor: COLORS.white,
    borderRadius: moderateScale(28),
    padding: scale(24),
    borderWidth: 0,
    ...Platform.select({
      ios: {
        shadowColor: COLORS.black,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 12,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  planCardPremium: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
    padding: scale(28),
    ...Platform.select({
      ios: {
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 12 },
        shadowOpacity: 0.3,
        shadowRadius: 20,
      },
      android: {
        elevation: 12,
      },
    }),
  },

  planHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: verticalScale(4),
  },
  planLeft: {
    flex: 1,
    paddingRight: scale(12),
  },
  planRight: {
    alignItems: 'flex-end',
  },

  planTitle: {
    fontSize: moderateScale(22),
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: verticalScale(6),
    letterSpacing: -0.4,
  },
  planTitlePremium: {
    color: COLORS.white,
  },

  planSubtitle: {
    fontSize: moderateScale(14),
    color: COLORS.textLight,
    lineHeight: moderateScale(20),
    fontWeight: '400',
    letterSpacing: -0.1,
  },
  planSubtitlePremium: {
    color: COLORS.white,
    opacity: 0.85,
  },

  price: {
    fontSize: moderateScale(32),
    fontWeight: '700',
    color: COLORS.primary,
    letterSpacing: -0.8,
  },
  pricePremium: {
    color: COLORS.white,
  },
  period: {
    fontSize: moderateScale(13),
    color: COLORS.textSecondary,
    marginTop: verticalScale(2),
    fontWeight: '500',
  },
  periodPremium: {
    color: COLORS.white,
    opacity: 0.85,
  },

  featuresContainer: {
    marginTop: verticalScale(24),
    marginBottom: verticalScale(24),
    gap: verticalScale(14),
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(14),
  },
  checkCircle: {
    width: scale(28),
    height: scale(28),
    borderRadius: scale(14),
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureText: {
    flex: 1,
    fontSize: moderateScale(15),
    color: COLORS.white,
    lineHeight: moderateScale(20),
    fontWeight: '500',
    letterSpacing: -0.1,
  },

  subscribeBtn: {
    backgroundColor: COLORS.white,
    borderRadius: moderateScale(20),
    paddingVertical: verticalScale(16),
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      ios: {
        shadowColor: COLORS.black,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.12,
        shadowRadius: 10,
      },
      android: {
        elevation: 6,
      },
    }),
  },
  subscribeBtnText: {
    color: COLORS.primary,
    fontSize: moderateScale(16),
    fontWeight: '700',
    letterSpacing: -0.2,
  },
});

export default SubscriptionPlansScreen;