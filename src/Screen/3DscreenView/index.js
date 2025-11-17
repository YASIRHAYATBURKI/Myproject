import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  StatusBar,
  Animated,
  Alert,
  Platform,
  PermissionsAndroid,
} from 'react-native';
import { Camera, useCameraDevice } from 'react-native-vision-camera';
import LinearGradient from 'react-native-linear-gradient';

const { width, height } = Dimensions.get('window');

const CameraScreen = ({ navigation }) => {
  const [hasPermission, setHasPermission] = useState(false);
  const [isCheckingPermission, setIsCheckingPermission] = useState(true);
  const camera = useRef(null);

  const rotateAnim1 = useRef(new Animated.Value(0)).current;
  const rotateAnim2 = useRef(new Animated.Value(0)).current;
  const rotateAnim3 = useRef(new Animated.Value(0)).current;
  const rotateAnim4 = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  const device = useCameraDevice('back');

  useEffect(() => {
    checkPermissions();
    startRotationAnimations();
  }, []);

  const checkPermissions = async () => {
    try {
      setIsCheckingPermission(true);

      if (Platform.OS === 'android') {
        // Android ke liye
        const granted = await PermissionsAndroid.requestMultiple([
          PermissionsAndroid.PERMISSIONS.CAMERA,
          PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
        ]);

        const cameraGranted = granted['android.permission.CAMERA'] === PermissionsAndroid.RESULTS.GRANTED;
        const audioGranted = granted['android.permission.RECORD_AUDIO'] === PermissionsAndroid.RESULTS.GRANTED;

        console.log('Camera granted:', cameraGranted);
        console.log('Audio granted:', audioGranted);

        setHasPermission(cameraGranted && audioGranted);
      } else {
        // iOS ke liye
        const cameraPermission = await Camera.requestCameraPermission();
        const microphonePermission = await Camera.requestMicrophonePermission();

        console.log('Camera permission:', cameraPermission);
        console.log('Microphone permission:', microphonePermission);

        setHasPermission(
          cameraPermission === 'granted' && microphonePermission === 'granted'
        );
      }
    } catch (error) {
      console.error('Permission error:', error);
      Alert.alert('Error', 'Failed to request permissions');
    } finally {
      setIsCheckingPermission(false);
    }
  };

  const requestPermissionAgain = async () => {
    await checkPermissions();

    if (!hasPermission) {
      Alert.alert(
        'Permission Denied',
        'Please enable camera permission from your device settings.',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Open Settings',
            onPress: () => {
              if (Platform.OS === 'ios') {
                Linking.openURL('app-settings:');
              } else {
                Linking.openSettings();
              }
            },
          },
        ]
      );
    }
  };

  const startRotationAnimations = () => {
    Animated.loop(
      Animated.timing(rotateAnim1, {
        toValue: 1,
        duration: 8000,
        useNativeDriver: true,
      })
    ).start();

    Animated.loop(
      Animated.timing(rotateAnim2, {
        toValue: 1,
        duration: 12000,
        useNativeDriver: true,
      })
    ).start();

    Animated.loop(
      Animated.timing(rotateAnim3, {
        toValue: 1,
        duration: 15000,
        useNativeDriver: true,
      })
    ).start();

    Animated.loop(
      Animated.timing(rotateAnim4, {
        toValue: 1,
        duration: 20000,
        useNativeDriver: true,
      })
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.2,
          duration: 1500,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: true,
        }),
      ])
    ).start();
  };

  const takePicture = async () => {
    if (camera.current) {
      try {
        const photo = await camera.current.takePhoto({
          flash: 'off',
        });
        console.log('Photo taken:', photo);
      } catch (error) {
        console.error('Error taking photo:', error);
      }
    }
  };

  const spin1 = rotateAnim1.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const spin2 = rotateAnim2.interpolate({
    inputRange: [0, 1],
    outputRange: ['360deg', '0deg'],
  });

  const spin3 = rotateAnim3.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const spin4 = rotateAnim4.interpolate({
    inputRange: [0, 1],
    outputRange: ['360deg', '0deg'],
  });

  // Loading state
  if (isCheckingPermission) {
    return (
      <LinearGradient
        colors={['#8B1FA9', '#6B0F8F', '#5A0D78']}
        style={styles.permissionContainer}
      >
        <StatusBar barStyle="light-content" backgroundColor="#6B0F8F" />
        <Text style={styles.permissionTitle}>⏳</Text>
        <Text style={styles.permissionText}>Checking Permissions...</Text>
      </LinearGradient>
    );
  }

  // Permission denied screen
  if (!hasPermission || device == null) {
    return (
      <LinearGradient
        colors={['#8B1FA9', '#6B0F8F', '#5A0D78']}
        style={styles.permissionContainer}
      >
        <StatusBar barStyle="light-content" backgroundColor="#6B0F8F" />
        <Text style={styles.permissionTitle}>📷</Text>
        <Text style={styles.permissionText}>Camera Access Required</Text>
        <Text style={styles.permissionSubtext}>
          We need camera and microphone permission to take photos and videos
        </Text>

        <TouchableOpacity
          style={styles.permissionButton}
          onPress={requestPermissionAgain}
        >
          <Text style={styles.permissionButtonText}>Grant Permission</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.backButton2}
          onPress={() => navigation?.goBack()}
        >
          <Text style={styles.backButtonText2}>Go Back</Text>
        </TouchableOpacity>
      </LinearGradient>
    );
  }

  // Camera screen
  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#6B0F8F" />

      <Camera
        ref={camera}
        style={StyleSheet.absoluteFill}
        device={device}
        isActive={true}
        photo={true}
        video={true}
      />

      <LinearGradient
        colors={[
          'rgba(107, 15, 143, 0.15)',
          'rgba(139, 31, 169, 0.10)',
          'rgba(90, 13, 120, 0.15)'
        ]}

        style={styles.gradientOverlay}
      >
        <View style={styles.topControls}>
          <TouchableOpacity
            style={styles.topButton}
            onPress={() => navigation?.goBack()}
          >
            <Text style={styles.topButtonText}>{'<'}</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.topButton}>
            <Text style={styles.topButtonText}>⋮</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.circlesContainer}>
          <Animated.View
            style={[
              styles.rotatingCircle,
              styles.circle1,
              { transform: [{ rotate: spin1 }] },
            ]}
          >
            <View style={styles.circleDot} />
          </Animated.View>

          <Animated.View
            style={[
              styles.rotatingCircle,
              styles.circle2,
              { transform: [{ rotate: spin2 }] },
            ]}
          >
            <View style={styles.circleDot} />
          </Animated.View>

          <Animated.View
            style={[
              styles.rotatingCircle,
              styles.circle3,
              { transform: [{ rotate: spin3 }] },
            ]}
          >
            <View style={styles.circleDot} />
          </Animated.View>

          <Animated.View
            style={[
              styles.rotatingCircle,
              styles.circle4,
              { transform: [{ rotate: spin4 }] },
            ]}
          >
            <View style={styles.circleDot} />
          </Animated.View>

          <Animated.View
            style={[
              styles.centerCircle,
              { transform: [{ scale: pulseAnim }] },
            ]}
          >
            <View style={styles.centerDot} />
          </Animated.View>
        </View>

        <View style={styles.bottomSection}>
          <Text style={styles.scanningText}>Scanning your face...</Text>

          <TouchableOpacity
            style={styles.captureButton}
            onPress={takePicture}
            activeOpacity={0.8}
          >
            <View style={styles.captureButtonInner} />
          </TouchableOpacity>
        </View>
      </LinearGradient>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  permissionContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  permissionTitle: {
    fontSize: 80,
    marginBottom: 20,
  },
  permissionText: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 10,
    textAlign: 'center',
  },
  permissionSubtext: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 30,
    lineHeight: 24,
  },
  permissionButton: {
    backgroundColor: '#4ADE80',
    paddingVertical: 16,
    paddingHorizontal: 50,
    borderRadius: 30,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 8,
  },
  permissionButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  backButton2: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingVertical: 14,
    paddingHorizontal: 50,
    borderRadius: 30,
  },
  backButtonText2: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  gradientOverlay: {
    flex: 1,
  },
  topControls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
    paddingTop: 50,
    paddingBottom: 20,
  },
  topButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  topButtonText: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: '300',
  },
  circlesContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: -height * 0.1,
  },
  rotatingCircle: {
    position: 'absolute',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 1000,
    justifyContent: 'flex-start',
    alignItems: 'center',
  },
  circle1: {
    width: width * 0.85,
    height: width * 0.85,
    borderWidth: 1.5,
  },
  circle2: {
    width: width * 0.7,
    height: width * 0.7,
    borderWidth: 1.3,
  },
  circle3: {
    width: width * 0.55,
    height: width * 0.55,
    borderWidth: 1.2,
  },
  circle4: {
    width: width * 0.4,
    height: width * 0.4,
    borderWidth: 1,
  },
  circleDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#FFFFFF',
    marginTop: -3,
    shadowColor: '#FFFFFF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 5,
    elevation: 5,
  },
  centerCircle: {
    width: width * 0.25,
    height: width * 0.25,
    borderRadius: width * 0.125,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.4)',
    shadowColor: '#FFFFFF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 15,
    elevation: 10,
  },
  centerDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    shadowColor: '#FFFFFF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 10,
    elevation: 8,
  },
  bottomSection: {
    alignItems: 'center',
    paddingBottom: height * 0.06,
  },
  scanningText: {
    color: '#FFFFFF',
    fontSize: width * 0.042,
    marginBottom: height * 0.04,
    fontWeight: '400',
  },
  captureButton: {
    width: 75,
    height: 75,
    borderRadius: 37.5,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: 'rgba(255, 255, 255, 0.5)',
    shadowColor: '#FFFFFF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
    elevation: 10,
  },
  captureButtonInner: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#FFFFFF',
    shadowColor: '#FFFFFF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 8,
    elevation: 8,
  },
});

export default CameraScreen;