import React, { useState, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, Dimensions, StatusBar } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';

const { width, height } = Dimensions.get('window');

const GetCode = ({ navigation }) => {
    const [otp, setOtp] = useState('');
  
    const inputRef = useRef(null);



    const handleOtpChange = (text) => {
        const numericText = text.replace(/[^0-9]/g, '');
        if (numericText.length <= 6) {
            setOtp(numericText);
        }
    };

    const renderOTPDots = () => {
        return (
            <TouchableOpacity
                style={styles.otpDotsContainer}
                activeOpacity={1}
                onPress={() => inputRef.current?.focus()}
            >
                {[...Array(6)].map((_, index) => (
                    <View
                        key={index}
                        style={[
                            styles.otpDot,
                            otp.length > index && styles.otpDotFilled,
                            otp.length === index && styles.otpDotActive
                        ]}
                    >
                        {otp.length > index && (
                            <Text style={styles.otpDotText}>{otp[index]}</Text>
                        )}
                    </View>
                ))}
            </TouchableOpacity>
        );
    };

    return (
        <LinearGradient
            colors={['#8B1FA9', '#6B0F8F', '#5A0D78']}
            style={styles.container}
        >
            <StatusBar barStyle="light-content" backgroundColor="#6B0F8F" />

            <TouchableOpacity
                style={styles.backButton}
                onPress={() => navigation?.goBack()}
                activeOpacity={0.7}
            >
                <Text style={styles.backButtonText}>{'<'}</Text>
            </TouchableOpacity>


            <View style={styles.contentContainer}>

                <View style={styles.logoContainer}>
                    <Text style={styles.logo}>stizi</Text>
                </View>


                <Text style={styles.welcomeText}>Welcome back</Text>


                {renderOTPDots()}


                <TextInput
                    ref={inputRef}
                    style={styles.hiddenInput}
                    value={otp}
                    onChangeText={handleOtpChange}
                    keyboardType="number-pad"
                    maxLength={6}
                    autoFocus={true}
                    caretHidden={true}
                />



                <Text style={styles.infoText}>
                    Full code is need to activate
                </Text>
                <View style={styles.rowtext}>
                    <Text style={styles.agreeText}>
                        By providing your phone number, you agree Sidenote may send you texts with
                        notifications and security codes
                    </Text>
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
    backButton: {
        width: 50,
        height: 50,
        justifyContent: 'center',
        paddingLeft: 20,
        marginTop: height * 0.02,
    },
    rowtext: {
        width: '100%',
        flexDirection: 'row',
        justifyContent: 'flex-start',
        alignItems: 'flex-start',
        paddingHorizontal: 20,
        top:10
    },

    agreeText: {
        flex: 1,
        flexWrap: 'wrap',
        color: "#F4F2F2", // optional
        fontSize: 14,
        lineHeight: 20,
    },
    backButtonText: {
        color: '#FFFFFF',
        fontSize: 32,
        fontWeight: '300',
    },
    contentContainer: {
        flex: 1,
        paddingHorizontal: width * 0.05,
        justifyContent: 'center',
        paddingTop: height * 0.05,
    },
    logoContainer: {
        alignItems: 'center',
        marginBottom: height * 0.02,
    },
    logo: {
        fontSize: width * 0.095,
        fontWeight: 'bold',
        color: '#FFFFFF',
        letterSpacing: 2,
    },
    welcomeText: {
        color: '#FFFFFF',
        fontSize: width * 0.042,
        textAlign: 'center',
        marginBottom: height * 0.03,
        fontWeight: '400',
    },
    phoneContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(255, 255, 255, 0.15)',
        paddingVertical: height * 0.018,
        paddingHorizontal: width * 0.05,
        borderRadius: 12,
        marginBottom: height * 0.04,
        alignSelf: 'center',
        minWidth: width * 0.6,
    },
    phonePrefix: {
        color: '#FFFFFF',
        fontSize: width * 0.04,
        marginRight: 10,
        fontWeight: '500',
    },
    phoneNumber: {
        color: '#FFFFFF',
        fontSize: width * 0.04,
        fontWeight: '500',
    },
    otpDotsContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: height * 0.04,
        paddingHorizontal: width * 0.05,
    },
    otpDot: {
        width: width * 0.13,
        height: width * 0.13,
        borderRadius: 12,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        justifyContent: 'center',
        alignItems: 'center',
        marginHorizontal: width * 0.015,
        borderWidth: 2,
        borderColor: 'transparent',
    },
    otpDotFilled: {
        backgroundColor: 'rgba(255, 255, 255, 0.35)',
        borderColor: 'rgba(255, 255, 255, 0.5)',
    },
    otpDotActive: {
        borderColor: '#4ADE80',
        backgroundColor: 'rgba(74, 222, 128, 0.15)',
    },
    otpDotText: {
        color: '#FFFFFF',
        fontSize: width * 0.065,
        fontWeight: '600',
    },
    hiddenInput: {
        position: 'absolute',
        opacity: 0,
        height: 1,
        width: 1,
    },
    getCodeButton: {
        backgroundColor: '#4ADE80',
        paddingVertical: height * 0.02,
        borderRadius: 30,
        alignItems: 'center',
        marginBottom: height * 0.025,
        marginHorizontal: width * 0.05,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 5,
        elevation: 8,
    },
    getCodeButtonActive: {
        backgroundColor: '#22C55E',
        shadowOpacity: 0.4,
    },
    getCodeText: {
        color: '#FFFFFF',
        fontSize: width * 0.042,
        fontWeight: '600',
    },
    infoText: {
        color: '#B4FFC0',
        fontSize: 16,
        textAlign: 'center',
        lineHeight: height * 0.022,
        paddingHorizontal: width * 0.08,
        fontWeight: "700"

    },
    bottomSpace: {
        height: height * 0.05,
    },
});

export default GetCode;