import React, { useEffect } from 'react';
import { View, Image, StyleSheet, Dimensions } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import Svg, { Circle } from 'react-native-svg';

type RootStackParamList = {
  Home: undefined;
  Main: undefined;
};

const { width, height } = Dimensions.get('window');

const HomeScreen: React.FC = () => {
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();

  useEffect(() => {
    const timer = setTimeout(() => {
      navigation.replace('Main');
    }, 3000);
    return () => clearTimeout(timer);
  }, [navigation]);

  return (
    <View style={styles.container}>
      <View style={styles.logoContainer}>
        <Image
          source={require('../assets/salford-logo.png')}
          style={styles.logo}
          resizeMode="contain"
        />
      </View>

      {/* Decorative curved bottom section */}
      <View style={styles.bottomDecoration}>
        <Svg height={height * 0.5} width={width} style={styles.svg}>
          {/* Largest circle - lightest teal */}
          <Circle
            cx={width / 2}
            cy={height * 0.7}
            r={width * 0.9}
            fill="#6BA8A9"
            opacity={0.3}
          />
          {/* Medium circle */}
          <Circle
            cx={width / 2}
            cy={height * 0.72}
            r={width * 0.7}
            fill="#4A9999"
            opacity={0.5}
          />
          {/* Smallest circle - darkest teal */}
          <Circle
            cx={width / 2}
            cy={height * 0.75}
            r={width * 0.5}
            fill="#2D8282"
            opacity={0.7}
          />
        </Svg>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f0ebe6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  logo: {
    width: 200,
    height: 280,
  },
  bottomDecoration: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: height * 0.5,
    // overflow: 'hidden',
  },
  svg: {
    position: 'absolute',
    bottom: 0,
  },
});

export default HomeScreen;