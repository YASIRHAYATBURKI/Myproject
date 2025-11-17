import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, StatusBar, Animated } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';

const SplashScreen = ({ navigation }) => {
  const centerTextAnim = useRef(new Animated.Value(-300)).current;
  const bottomTextAnim = useRef(new Animated.Value(300)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {

    Animated.parallel([
      Animated.timing(centerTextAnim, {
        toValue: 0,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.timing(bottomTextAnim, {
        toValue: 0,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
    ]).start();

    // Navigate to main screen after 3 seconds
    const timer = setTimeout(() => {
      navigation.navigate("LoginScreen")
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#6B0F8F" />
      
      <LinearGradient
        colors={['#8B1FA9', '#6B0F8F', '#5A0D78']}
        style={styles.gradient}
      >
        {/* Top notch area */}
        {/* <View style={styles.notchArea}>
          <View style={styles.notch} />
        </View> */}

        {/* Center text with animation */}
        <View style={styles.centerContent}>
          <Animated.Text 
            style={[
              styles.centerText,
              {
                opacity: fadeAnim,
                transform: [{ translateY: centerTextAnim }]
              }
            ]}
          >
            Splash screen animation
          </Animated.Text>
        </View>

      
        <View style={styles.bottomContent}>
          <Animated.Text 
            style={[
              styles.bottomText,
              {
                opacity: fadeAnim,
                transform: [{ translateY: bottomTextAnim }]
              }
            ]}
          >
            A Mantle Tech Product
          </Animated.Text>
        </View>
      </LinearGradient>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
    justifyContent: 'space-between',
  },
  notchArea: {
    alignItems: 'center',
    paddingTop: 10,
  },
  notch: {
    width: 150,
    height: 30,
    backgroundColor: '#000',
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  centerText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '400',
    letterSpacing: 0.5,
  },
  bottomContent: {
    paddingBottom: 40,
    alignItems: 'center',
  },
  bottomText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '400',
    letterSpacing: 0.5,
  },
});

export default SplashScreen;