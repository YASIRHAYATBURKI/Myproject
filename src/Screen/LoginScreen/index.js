import React, { useState } from 'react';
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

const { width, height } = Dimensions.get('window');

const LoginScreen = ({ navigation }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    // Email validation
    const validateEmail = (email) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    };

    // Login function
    const handleLogin = async () => {
        try {
            // Validation
            if (!email.trim() || !password.trim()) {
                Alert.alert('Error', 'Please fill in all fields');
                return;
            }

            if (!validateEmail(email)) {
                Alert.alert('Invalid Email', 'Please enter a valid email address');
                return;
            }

            if (password.length < 6) {
                Alert.alert('Invalid Password', 'Password must be at least 6 characters');
                return;
            }

            setLoading(true);
            console.log('Logging in with:', email);

            // Firebase login
            const userCredential = await auth().signInWithEmailAndPassword(email, password);

            console.log('User logged in successfully:', userCredential.user.uid);
            navigation.navigate('BookingHomeScreen');
            // Alert.alert(
            //     'Success!',
            //     'You have logged in successfully',
            //     [
            //         {
            //             text: 'OK',
            //             onPress: () => {
            //                 // Navigate to Home screen

            //                 console.log('Logged in user:', userCredential.user.email);
            //             }
            //         }
            //     ]
            // );

            setLoading(false);

        } catch (error) {
            setLoading(false);
            // console.error('Login error:', error);

            if (error.code === 'auth/user-not-found') {
                Alert.alert('User Not Found', 'No account exists with this email');
            } else if (error.code === 'auth/wrong-password') {
                Alert.alert('Wrong Password', 'The password is incorrect');
            } else if (error.code === 'auth/invalid-email') {
                Alert.alert('Invalid Email', 'Please enter a valid email address');
            } else if (error.code === 'auth/user-disabled') {
                Alert.alert('Account Disabled', 'This account has been disabled');
            } else if (error.code === 'auth/too-many-requests') {
                Alert.alert('Too Many Attempts', 'Please try again later');
            } else {
                Alert.alert('Error', 'Please Invalid Email or Password');
            }
        }
    };

    // Forgot Password
    const handleForgotPassword = async () => {
        if (!email.trim()) {
            Alert.alert('Email Required', 'Please enter your email address first');
            return;
        }

        if (!validateEmail(email)) {
            Alert.alert('Invalid Email', 'Please enter a valid email address');
            return;
        }

        try {
            await auth().sendPasswordResetEmail(email);
            Alert.alert('Success', 'Password reset email sent! Check your inbox.');
        } catch (error) {
            console.error('Password reset error:', error);
            Alert.alert('Error', error.message);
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
                        {/* <Text style={styles.logo}>Stizi</Text> */}
                    </View>

                    {/* Welcome Text */}
                    <Text style={styles.welcomeText}>Welcome back</Text>
                    <Text style={styles.subtitle}>Sign in to continue</Text>

                    {/* Input Container */}
                    <View style={styles.inputWrapper}>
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
                                    placeholder="Enter your password"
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

                        {/* Forgot Password */}
                        <TouchableOpacity
                            onPress={handleForgotPassword}
                            style={styles.forgotContainer}
                            disabled={loading}
                        >
                            <Text style={styles.forgotText}>Forgot Password?</Text>
                        </TouchableOpacity>

                        {/* Login Button */}
                        <TouchableOpacity
                            style={[
                                styles.loginButton,
                                loading && styles.loginButtonDisabled
                            ]}
                            onPress={handleLogin}
                            disabled={loading}
                            activeOpacity={1}
                        >
                            {loading ? (
                                <ActivityIndicator color="#FFFFFF" />
                            ) : (
                                <Text style={styles.loginButtonText}>Sign In</Text>
                            )}
                        </TouchableOpacity>

                        {/* Divider */}
                        <View style={styles.dividerContainer}>
                            <View style={styles.dividerLine} />
                            <Text style={styles.dividerText}>OR</Text>
                            <View style={styles.dividerLine} />
                        </View>

                        {/* Phone Login Option */}
                        <TouchableOpacity
                            style={styles.phoneButton}
                            onPress={() => navigation.navigate('PhoneNumberScreen')}
                            disabled={loading}
                            activeOpacity={0.8}
                        >
                            <Text style={styles.phoneButtonText}>
                                📱 Sign in with Phone Number
                            </Text>
                        </TouchableOpacity>

                        {/* Sign Up Link */}
                        <View style={styles.signupContainer}>
                            <Text style={styles.signupText}>Don't have an account? </Text>
                            <TouchableOpacity
                                onPress={() => navigation.navigate('SignupScreen')}
                                disabled={loading}
                            >
                                <Text style={styles.signupLink}>Sign Up</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </LinearGradient>
    );
};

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
        paddingVertical: height * 0.05,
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
        marginBottom: height * 0.04,
    },
    inputWrapper: {
        width: '100%',
    },
    inputContainer: {
        marginBottom: height * 0.025,
    },
    label: {
        color: '#FFFFFF',
        fontSize: width * 0.038,
        fontWeight: '500',
        marginBottom: height * 0.01,
    },
    input: {
        backgroundColor: 'rgba(255, 255, 255, 0.15)',
        borderRadius: 12,
        paddingHorizontal: width * 0.04,
        paddingVertical: height * 0.018,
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
        paddingVertical: height * 0.018,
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
    forgotContainer: {
        alignItems: 'flex-end',
        marginBottom: height * 0.03,
    },
    forgotText: {
        color: '#4A9EFF',
        fontSize: width * 0.035,
        fontWeight: '500',
    },
    loginButton: {
        backgroundColor: '#4A9EFF',
        paddingVertical: height * 0.02,
        borderRadius: 12,
        alignItems: 'center',
        marginBottom: height * 0.02,
    },
    loginButtonDisabled: {
        backgroundColor: 'rgba(74, 158, 255, 0.5)',
    },
    loginButtonText: {
        color: '#FFFFFF',
        fontSize: width * 0.042,
        fontWeight: '600',
    },
    dividerContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginVertical: height * 0.025,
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
        paddingVertical: height * 0.018,
        borderRadius: 12,
        alignItems: 'center',
        marginBottom: height * 0.03,
    },
    phoneButtonText: {
        color: '#FFFFFF',
        fontSize: width * 0.04,
        fontWeight: '500',
    },
    signupContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
    },
    signupText: {
        color: 'rgba(255, 255, 255, 0.8)',
        fontSize: width * 0.038,
    },
    signupLink: {
        color: '#4A9EFF',
        fontSize: width * 0.038,
        fontWeight: '600',
        textDecorationLine: 'underline',
    },
});

export default LoginScreen;