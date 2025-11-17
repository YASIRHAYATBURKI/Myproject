import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    TextInput,
    Dimensions,
    StatusBar,
    Alert,
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
    ScrollView
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import auth from '@react-native-firebase/auth';
import messaging from '@react-native-firebase/messaging';
import database from '@react-native-firebase/database';

const { width, height } = Dimensions.get('window');

const SignupScreen = ({ navigation }) => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [fcmToken, setFcmToken] = useState(null);

    // Email validation
    const validateEmail = (email) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    };

    // Request notification permission
    async function requestPermission() {
        try {
            const authStatus = await messaging().requestPermission();
            const enabled =
                authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
                authStatus === messaging.AuthorizationStatus.PROVISIONAL;

            if (enabled) {
                console.log('✅ Notification permission granted');
            }
            return enabled;
        } catch (error) {
            console.error('Permission error:', error);
            return false;
        }
    }

    // Get FCM Token
    async function getFcmToken() {
        try {
            const token = await messaging().getToken();
            console.log("🔥 FCM TOKEN:", token);
            return token;
        } catch (error) {
            console.error('FCM Token error:', error);
            return null;
        }
    }

    // Setup notification listeners
    useEffect(() => {
        (async () => {
            const allowed = await requestPermission();
            if (allowed) {
                const token = await getFcmToken();
                setFcmToken(token);
            }
        })();

        // Foreground notification handler
        const unsubscribe = messaging().onMessage(async remoteMessage => {
            console.log('📬 Foreground Notification:', remoteMessage);
            
            Alert.alert(
                remoteMessage.notification?.title || 'Notification',
                remoteMessage.notification?.body || 'You have a new notification',
                [{ text: 'OK' }]
            );
        });

        return unsubscribe;
    }, []);

    // Send welcome notification
    const sendWelcomeNotification = async (userId, userName) => {
        try {
            // Save user data with FCM token
            await database()
                .ref(`/users/${userId}`)
                .set({
                    name: userName,
                    email: email,
                    fcmToken: fcmToken,
                    createdAt: database.ServerValue.TIMESTAMP,
                });

            console.log('✅ User data saved with FCM token');

            // Local notification (works immediately)
            // Note: For real push from server, you need backend
            
            // For now, show success notification using Alert
            setTimeout(() => {
                Alert.alert(
                    '🎉 Welcome to Stizi!',
                    `Hi ${userName}! Your account has been created successfully. Start booking rides now!`,
                    [
                        {
                            text: 'Get Started',
                            onPress: () => navigation.replace('LoginScreen')
                        }
                    ]
                );
            }, 500);

        } catch (error) {
            console.error('Notification error:', error);
        }
    };

    // Signup function
    const handleSignup = async () => {
        try {
            // Validation
            if (!name.trim() || !email.trim() || !password.trim() || !confirmPassword.trim()) {
                Alert.alert('Error', 'Please fill in all fields');
                return;
            }

            if (name.trim().length < 3) {
                Alert.alert('Invalid Name', 'Name must be at least 3 characters');
                return;
            }

            if (!validateEmail(email)) {
                Alert.alert('Invalid Email', 'Please enter a valid email address');
                return;
            }

            if (password.length < 6) {
                Alert.alert('Weak Password', 'Password must be at least 6 characters');
                return;
            }

            if (password !== confirmPassword) {
                Alert.alert('Password Mismatch', 'Passwords do not match');
                return;
            }

            setLoading(true);
            console.log('Creating account for:', email);

            // Firebase signup
            const userCredential = await auth().createUserWithEmailAndPassword(email, password);

            // Update profile with name
            await userCredential.user.updateProfile({
                displayName: name.trim(),
            });

            console.log('✅ User created successfully:', userCredential.user.uid);

            // Send welcome notification
            await sendWelcomeNotification(userCredential.user.uid, name.trim());

            setLoading(false);

        } catch (error) {
            setLoading(false);
            console.error('Signup error:', error);

            if (error.code === 'auth/email-already-in-use') {
                Alert.alert('Email In Use', 'This email is already registered');
            } else if (error.code === 'auth/invalid-email') {
                Alert.alert('Invalid Email', 'Please enter a valid email address');
            } else if (error.code === 'auth/weak-password') {
                Alert.alert('Weak Password', 'Password should be at least 6 characters');
            } else if (error.code === 'auth/network-request-failed') {
                Alert.alert('Network Error', 'Please check your internet connection');
            } else {
                Alert.alert('Error', error.message);
            }
        }
    };

    return (
        <LinearGradient
            colors={['#8B1FA9', '#6B0F8F', '#5A0D78']}
            style={styles.container}
        >
            <StatusBar barStyle="light-content" backgroundColor="#6B0F8F" />

            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.keyboardView}
            >
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                >
                    {/* Logo */}
                    <View style={styles.logoContainer}>
                        <Text style={styles.logo}>Stizi</Text>
                    </View>

                    {/* Welcome Text */}
                    <Text style={styles.welcomeText}>Create Account</Text>
                    <Text style={styles.subtitle}>Sign up to get started</Text>

                    {/* Input Container */}
                    <View style={styles.inputWrapper}>
                        {/* Name Input */}
                        <View style={styles.inputContainer}>
                            <Text style={styles.label}>Full Name</Text>
                            <TextInput
                                style={styles.input}
                                value={name}
                                onChangeText={setName}
                                placeholder="Enter your full name"
                                placeholderTextColor="rgba(255, 255, 255, 0.5)"
                                autoCapitalize="words"
                                editable={!loading}
                            />
                        </View>

                        {/* Email Input */}
                        <View style={styles.inputContainer}>
                            <Text style={styles.label}>Email</Text>
                            <TextInput
                                style={styles.input}
                                value={email}
                                onChangeText={setEmail}
                                placeholder="Enter your email"
                                placeholderTextColor="rgba(255, 255, 255, 0.5)"
                                keyboardType="email-address"
                                autoCapitalize="none"
                                autoCorrect={false}
                                editable={!loading}
                            />
                        </View>

                        {/* Password Input */}
                        <View style={styles.inputContainer}>
                            <Text style={styles.label}>Password</Text>
                            <View style={styles.passwordContainer}>
                                <TextInput
                                    style={styles.passwordInput}
                                    value={password}
                                    onChangeText={setPassword}
                                    placeholder="Create a password"
                                    placeholderTextColor="rgba(255, 255, 255, 0.5)"
                                    secureTextEntry={!showPassword}
                                    autoCapitalize="none"
                                    editable={!loading}
                                />
                                <TouchableOpacity
                                    onPress={() => setShowPassword(!showPassword)}
                                    style={styles.eyeButton}
                                >
                                    <Text style={styles.eyeText}>
                                        {showPassword ? '👁️' : '👁️‍🗨️'}
                                    </Text>
                                </TouchableOpacity>
                            </View>
                        </View>

                        {/* Confirm Password Input */}
                        <View style={styles.inputContainer}>
                            <Text style={styles.label}>Confirm Password</Text>
                            <View style={styles.passwordContainer}>
                                <TextInput
                                    style={styles.passwordInput}
                                    value={confirmPassword}
                                    onChangeText={setConfirmPassword}
                                    placeholder="Confirm your password"
                                    placeholderTextColor="rgba(255, 255, 255, 0.5)"
                                    secureTextEntry={!showConfirmPassword}
                                    autoCapitalize="none"
                                    editable={!loading}
                                />
                                <TouchableOpacity
                                    onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                                    style={styles.eyeButton}
                                >
                                    <Text style={styles.eyeText}>
                                        {showConfirmPassword ? '👁️' : '👁️‍🗨️'}
                                    </Text>
                                </TouchableOpacity>
                            </View>
                        </View>

                        {/* Password Requirements */}
                        <Text style={styles.requirementsText}>
                            Password must be at least 6 characters
                        </Text>

                        {/* Signup Button */}
                        <TouchableOpacity
                            style={[
                                styles.signupButton,
                                loading && styles.signupButtonDisabled
                            ]}
                            onPress={handleSignup}
                            disabled={loading}
                            activeOpacity={0.8}
                        >
                            {loading ? (
                                <ActivityIndicator color="#FFFFFF" />
                            ) : (
                                <Text style={styles.signupButtonText}>Sign Up</Text>
                            )}
                        </TouchableOpacity>

                        {/* Divider */}
                        <View style={styles.dividerContainer}>
                            <View style={styles.dividerLine} />
                            <Text style={styles.dividerText}>OR</Text>
                            <View style={styles.dividerLine} />
                        </View>

                        {/* Phone Signup Option */}
                        <TouchableOpacity
                            style={styles.phoneButton}
                            onPress={() => navigation.navigate('PhoneNumberScreen')}
                            disabled={loading}
                            activeOpacity={0.8}
                        >
                            <Text style={styles.phoneButtonText}>
                                📱 Sign up with Phone Number
                            </Text>
                        </TouchableOpacity>

                        {/* Login Link */}
                        <View style={styles.loginContainer}>
                            <Text style={styles.loginText}>Already have an account? </Text>
                            <TouchableOpacity
                                onPress={() => navigation.navigate('LoginScreen')}
                                disabled={loading}
                            >
                                <Text style={styles.loginLink}>Sign In</Text>
                            </TouchableOpacity>
                        </View>

                        {/* Terms & Conditions */}
                        <Text style={styles.termsText}>
                            By signing up, you agree to our{' '}
                            <Text style={styles.termsLink}>Terms & Conditions</Text>
                            {' '}and{' '}
                            <Text style={styles.termsLink}>Privacy Policy</Text>
                        </Text>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </LinearGradient>
    );
};

// Styles remain same
const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    keyboardView: {
        flex: 1,
    },
    scrollContent: {
        flexGrow: 1,
        justifyContent: 'center',
        paddingHorizontal: width * 0.06,
        paddingVertical: height * 0.04,
    },
    logoContainer: {
        alignItems: 'center',
        marginBottom: height * 0.02,
    },
    logo: {
        fontSize: width * 0.11,
        fontWeight: 'bold',
        color: '#FFFFFF',
        letterSpacing: 1,
    },
    welcomeText: {
        color: '#FFFFFF',
        fontSize: width * 0.07,
        textAlign: 'center',
        fontWeight: 'bold',
        marginBottom: height * 0.01,
    },
    subtitle: {
        color: 'rgba(255, 255, 255, 0.8)',
        fontSize: width * 0.038,
        textAlign: 'center',
        marginBottom: height * 0.03,
    },
    inputWrapper: {
        width: '100%',
    },
    inputContainer: {
        marginBottom: height * 0.02,
    },
    label: {
        color: '#FFFFFF',
        fontSize: width * 0.038,
        fontWeight: '500',
        marginBottom: height * 0.008,
    },
    input: {
        backgroundColor: 'rgba(255, 255, 255, 0.15)',
        borderRadius: 12,
        paddingHorizontal: width * 0.04,
        paddingVertical: height * 0.016,
        color: '#FFFFFF',
        fontSize: width * 0.04,
        fontWeight: '500',
    },
    passwordContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255, 255, 255, 0.15)',
        borderRadius: 12,
        paddingHorizontal: width * 0.04,
    },
    passwordInput: {
        flex: 1,
        paddingVertical: height * 0.016,
        color: '#FFFFFF',
        fontSize: width * 0.04,
        fontWeight: '500',
    },
    eyeButton: {
        padding: width * 0.02,
    },
    eyeText: {
        fontSize: width * 0.05,
    },
    requirementsText: {
        color: 'rgba(255, 255, 255, 0.6)',
        fontSize: width * 0.032,
        marginBottom: height * 0.02,
        marginLeft: width * 0.01,
    },
    signupButton: {
        backgroundColor: '#4A9EFF',
        paddingVertical: height * 0.02,
        borderRadius: 12,
        alignItems: 'center',
        marginBottom: height * 0.02,
    },
    signupButtonDisabled: {
        backgroundColor: 'rgba(74, 158, 255, 0.5)',
    },
    signupButtonText: {
        color: '#FFFFFF',
        fontSize: width * 0.042,
        fontWeight: '600',
    },
    dividerContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginVertical: height * 0.02,
    },
    dividerLine: {
        flex: 1,
        height: 1,
        backgroundColor: 'rgba(255, 255, 255, 0.3)',
    },
    dividerText: {
        color: 'rgba(255, 255, 255, 0.6)',
        fontSize: width * 0.035,
        marginHorizontal: width * 0.03,
    },
    phoneButton: {
        backgroundColor: 'rgba(255, 255, 255, 0.15)',
        paddingVertical: height * 0.016,
        borderRadius: 12,
        alignItems: 'center',
        marginBottom: height * 0.025,
    },
    phoneButtonText: {
        color: '#FFFFFF',
        fontSize: width * 0.04,
        fontWeight: '500',
    },
    loginContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: height * 0.02,
    },
    loginText: {
        color: 'rgba(255, 255, 255, 0.8)',
        fontSize: width * 0.038,
    },
    loginLink: {
        color: '#4A9EFF',
        fontSize: width * 0.038,
        fontWeight: '600',
        textDecorationLine: 'underline',
    },
    termsText: {
        color: 'rgba(255, 255, 255, 0.6)',
        fontSize: width * 0.03,
        textAlign: 'center',
        lineHeight: width * 0.045,
    },
    termsLink: {
        color: '#4A9EFF',
        textDecorationLine: 'underline',
    },
});

export default SignupScreen;