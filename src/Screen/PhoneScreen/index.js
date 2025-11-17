import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, Dimensions, StatusBar, Alert } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import auth from '@react-native-firebase/auth';

const { width, height } = Dimensions.get('window');

const PhoneNumberScreen = ({ navigation }) => {
    const [phoneNumber, setPhoneNumber] = useState('');
    const [loading, setLoading] = useState(false);

    const handlePhoneChange = (text) => {
        const numericText = text.replace(/[^0-9]/g, '');
        setPhoneNumber(numericText);
    };

    // Pakistan (+92) formatting
    const formatPhoneNumber = (number) => {
        if (number.length === 10) {
            return `+92${number}`;
        }
        return null;
    };

    // Send OTP
    const sendOTP = async () => {
        try {
            if (phoneNumber.length !== 10) {
                Alert.alert('Invalid Number', 'Enter a valid 10-digit Pakistani number');
                return;
            }

            setLoading(true);

            const formattedNumber = formatPhoneNumber(phoneNumber);

            console.log('Sending OTP to:', formattedNumber);

            const confirmation = await auth().signInWithPhoneNumber(formattedNumber);

            navigation.navigate('OTPScreen', {
                phoneNumber: formattedNumber,
                confirmation: confirmation
            });

            setLoading(false);

        } catch (error) {
            setLoading(false);
            console.log('OTP Error:', error);

            if (error.code === 'auth/invalid-phone-number') {
                Alert.alert('Invalid Number', 'Phone number format is incorrect');
            } else if (error.code === 'auth/too-many-requests') {
                Alert.alert('Too Many Attempts', 'Please try again later.');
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

            {/* Main Content */}
            <View style={styles.contentContainer}>
                <View style={styles.logoContainer}>
                    <Text style={styles.logo}>Stizi</Text>
                </View>

                <Text style={styles.welcomeText}>Welcome back</Text>

                <View style={styles.inputWrapper}>

                    <View style={styles.phoneInputContainer}>
                        {/* Country Code */}
                        <View style={styles.countryCodeContainer}>
                            <Text style={styles.countryCode}>+92</Text>
                        </View>

                        {/* Phone Input */}
                        <TextInput
                            style={styles.phoneInput}
                            value={phoneNumber}
                            onChangeText={handlePhoneChange}
                            // placeholder="3001234567"
                            placeholderTextColor="rgba(255, 255, 255, 0.5)"
                            keyboardType="phone-pad"
                            maxLength={10}
                            editable={!loading}
                        />
                    </View>

                    {phoneNumber.length === 10 && (
                        <TouchableOpacity
                            style={styles.continueButton}
                            onPress={sendOTP}
                            disabled={loading}
                        >
                            <Text style={styles.continueButtonText}>
                                {loading ? 'Sending...' : 'Continue'}
                            </Text>
                        </TouchableOpacity>
                    )}

                    <TouchableOpacity style={styles.emailLinkContainer}>
                        <Text style={styles.emailLink}>Sign in with email</Text>
                    </TouchableOpacity>
                </View>
            </View>

            <View style={styles.bottomSpace} />
        </LinearGradient>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    contentContainer: {
        flex: 1,
        paddingHorizontal: width * 0.06,
        justifyContent: 'center',
        alignItems: 'center',
    },
    logoContainer: {
        alignItems: 'center',
        marginBottom: height * 0.03,
    },
    logo: {
        fontSize: width * 0.11,
        fontWeight: 'bold',
        color: '#FFFFFF',
        letterSpacing: 1,
    },
    welcomeText: {
        color: '#FFFFFF',
        fontSize: width * 0.042,
        textAlign: 'center',
        marginBottom: height * 0.06,
        fontWeight: '400',
    },
    inputWrapper: {
        width: '100%',
        alignItems: 'center',
    },
    phoneInputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255, 255, 255, 0.15)',
        borderRadius: 12,
        paddingHorizontal: width * 0.04,
        paddingVertical: height * 0.018,
        width: '100%',
        marginBottom: height * 0.02,
    },
    countryCodeContainer: {
        paddingRight: width * 0.03,
        borderRightWidth: 1,
        borderRightColor: 'rgba(255, 255, 255, 0.3)',
        marginRight: width * 0.03,
    },
    countryCode: {
        color: '#FFFFFF',
        fontSize: width * 0.04,
        fontWeight: '500',
    },
    phoneInput: {
        flex: 1,
        color: '#FFFFFF',
        fontSize: width * 0.04,
        fontWeight: '500',
    },
    continueButton: {
        backgroundColor: '#4A9EFF',
        paddingVertical: height * 0.018,
        borderRadius: 12,
        width: '100%',
        alignItems: 'center',
        marginBottom: height * 0.02,
    },
    continueButtonText: {
        color: '#FFFFFF',
        fontSize: width * 0.042,
        fontWeight: '600',
    },
    emailLinkContainer: {
        paddingVertical: height * 0.01,
    },
    emailLink: {
        color: '#4A9EFF',
        fontSize: width * 0.037,
        fontWeight: '500',
        textDecorationLine: 'underline',
    },
    bottomSpace: {
        height: height * 0.3,
    },
});

export default PhoneNumberScreen;
