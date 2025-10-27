import React, { useRef, useState } from 'react';
import { 
  View, 
  TouchableOpacity, 
  StyleSheet, 
  Animated, 
  Dimensions,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';

type Action = {
  key: string;
  icon: string;
  label?: string;
  onPress: () => void;
};

type Props = {
  actions: Action[];
  tint?: string;
};

const { width, height } = Dimensions.get('window');

const FAB_CLOSED = 64;
const FAB_OPEN = 80;
const ORBIT_SIZE = 64;
const ORBIT_R = 118;
const PLATE_PAD = 16;
const PLATE_R = ORBIT_R + ORBIT_SIZE / 2 + PLATE_PAD;

// Angles for orbit items (semi-circle above the FAB)
const ANGLES = [-145, -112, -80, -48, -16] as const;

const FabComponent: React.FC<Props> = ({
  actions,
  tint = '#00838F',
}) => {
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState(false);
  const anim = useRef(new Animated.Value(0)).current;

  const toggleMenu = () => {
    const toValue = open ? 0 : 1;
    setOpen(!open);

    Animated.spring(anim, {
      toValue,
      friction: 5,
      tension: 40,
      useNativeDriver: true,
    }).start();
  };

  // Animation interpolations
  const fabScale = anim.interpolate({ 
    inputRange: [0, 1], 
    outputRange: [1, FAB_OPEN / FAB_CLOSED] 
  });
  
  const plusOpacity = anim.interpolate({ 
    inputRange: [0, 0.35, 1], 
    outputRange: [1, 0, 0] 
  });
  
  const crossOpacity = anim.interpolate({ 
    inputRange: [0, 0.35, 1], 
    outputRange: [0, 1, 1] 
  });

  // Calculate bottom position
  const bottomPosition = (insets.bottom || 16) + 16; // Add extra padding for better visibility

  return (
    <>
      {/* Backdrop overlay when menu is open */}
      {open && (
        <TouchableOpacity 
          activeOpacity={1}
          style={styles.backdrop}
          onPress={toggleMenu}
        />
      )}

      {/* Sticky FAB Container */}
      <View pointerEvents="box-none" style={[styles.container, { bottom: bottomPosition }]}>
        {/* Plate (blur plate under FAB menu) */}
        <Animated.View
          pointerEvents="none"
          style={[
            styles.plate,
            {
              width: PLATE_R * 2,
              height: PLATE_R * 1.18,
              bottom: FAB_CLOSED / 2 - 8,
              opacity: anim,
              transform: [{ 
                scale: anim.interpolate({ 
                  inputRange: [0, 1], 
                  outputRange: [0.9, 1] 
                }) 
              }],
            },
          ]}
        />

        {/* Orbit items */}
        {ANGLES.map((deg, idx) => {
          if (!actions[idx]) return null;
          
          const rad = (deg * Math.PI) / 180;
          const tx = Math.cos(rad) * ORBIT_R;
          const ty = Math.sin(rad) * ORBIT_R;
          const d = 0.075 * idx;

          const scale = anim.interpolate({ 
            inputRange: [0, d, 1], 
            outputRange: [0.6, 0.6, 1] 
          });
          
          const opacity = anim.interpolate({ 
            inputRange: [0, d, 1], 
            outputRange: [0, 0, 1] 
          });

          const item = actions[idx];
          
          return (
            <Animated.View
              key={item.key}
              pointerEvents={open ? "auto" : "none"}
              style={[
                styles.orbitWrap,
                {
                  bottom: FAB_CLOSED / 2,
                  transform: [
                    { 
                      translateX: anim.interpolate({ 
                        inputRange: [0, 1], 
                        outputRange: [0, tx] 
                      }) 
                    },
                    { 
                      translateY: anim.interpolate({ 
                        inputRange: [0, 1], 
                        outputRange: [0, ty] 
                      }) 
                    },
                    { scale },
                  ],
                  opacity,
                },
              ]}
            >
              <TouchableOpacity
                activeOpacity={0.9}
                style={styles.orbitBtn}
                onPress={() => {
                  toggleMenu();
                  item.onPress();
                }}
              >
                <Feather name={item.icon as any} size={24} color="#006064" />
              </TouchableOpacity>
            </Animated.View>
          );
        })}

        {/* FAB Button */}
        <View style={styles.fabWrap}>
          <Animated.View style={{ transform: [{ scale: fabScale }] }}>
            <TouchableOpacity
              activeOpacity={0.9}
              onPress={toggleMenu}
              style={[
                styles.fabBase, 
                { 
                  width: FAB_CLOSED, 
                  height: FAB_CLOSED, 
                  borderRadius: FAB_CLOSED / 2,
                  backgroundColor: tint,
                }
              ]}
            >
              <Animated.View style={[styles.fabPlus, { opacity: plusOpacity }]}>
                <Feather name="plus" size={28} color="#fff" />
              </Animated.View>

              <Animated.View
                style={[
                  styles.fabCrossWrap,
                  { 
                    opacity: crossOpacity, 
                    transform: [{ 
                      scale: anim.interpolate({ 
                        inputRange: [0, 1], 
                        outputRange: [0.8, 1] 
                      }) 
                    }] 
                  },
                ]}
              >
                <View style={styles.fabCrossInner}>
                  <Feather name="x" size={22} color="#006064" />
                </View>
              </Animated.View>
            </TouchableOpacity>
          </Animated.View>
        </View>
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    zIndex: 999,
  },
  container: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: PLATE_R * 1.3, // Height to contain the plate and orbit items
    alignItems: 'center',
    justifyContent: 'flex-end',
    pointerEvents: 'box-none',
    zIndex: 1000,
    // This ensures it stays sticky at the bottom center
  },
  plate: {
    position: 'absolute',
    backgroundColor: 'rgba(0,0,0,0.06)',
    borderRadius: 9999,
    alignSelf: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
      },
      android: {
        elevation: 8,
      },
      web: {
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.1)',
      },
    }),
  },
  orbitWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 1002,
  },
  orbitBtn: {
    width: ORBIT_SIZE,
    height: ORBIT_SIZE,
    borderRadius: ORBIT_SIZE / 2,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.12,
        shadowRadius: 6,
      },
      android: {
        elevation: 5,
      },
      web: {
        boxShadow: '0 3px 12px rgba(0, 0, 0, 0.15)',
      },
    }),
  },
  fabWrap: { 
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1001,
  },
  fabBase: {
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.25,
        shadowRadius: 8,
      },
      android: {
        elevation: 8,
      },
      web: {
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.3)',
      },
    }),
    overflow: 'visible',
  },
  fabPlus: { 
    position: 'absolute',
  },
  fabCrossWrap: { 
    position: 'absolute',
  },
  fabCrossInner: {
    width: FAB_CLOSED,
    height: FAB_CLOSED,
    borderRadius: FAB_CLOSED / 2,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.2,
        shadowRadius: 6,
      },
      android: {
        elevation: 6,
      },
      web: {
        boxShadow: '0 3px 15px rgba(0, 0, 0, 0.2)',
      },
    }),
  },
});

export default FabComponent;