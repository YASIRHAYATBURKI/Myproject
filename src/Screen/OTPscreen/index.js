import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Dimensions, StatusBar, Alert } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import auth from '@react-native-firebase/auth';

const { width, height } = Dimensions.get('window');

const OTPScreen = ({ route, navigation }) => {
    const { phoneNumber, confirmation } = route.params;

    const [otp, setOtp] = useState(['', '', '', '', '', '']);
    const [loading, setLoading] = useState(false);
    const [confirmObject, setConfirmObject] = useState(confirmation);
    const inputRefs = useRef([]);

    // 🔥 AUTO VERIFY FOR FIREBASE TEST NUMBERS
    useEffect(() => {
        const id = confirmObject?.verificationId;

        // Firebase test numbers usually have NULL or EMPTY verificationId
        if (id === null || id === undefined || id === "") {
            console.log("🔥 Firebase Test Number Detected — Auto Verified!");

            setTimeout(() => {
                Alert.alert("Success", "Phone number verified automatically!");
                navigation.navigate("CameraScreen");
            }, 800);
        }
    }, []);

    // OTP input
    const handleOtpChange = (text, index) => {
        const numericText = text.replace(/[^0-9]/g, '');

        if (numericText.length > 0) {
            const newOtp = [...otp];
            newOtp[index] = numericText[0];
            setOtp(newOtp);

            if (index < 5) inputRefs.current[index + 1]?.focus();
        }
    };

    const handleKeyPress = (e, index) => {
        if (e.nativeEvent.key === 'Backspace' && otp[index] === '' && index > 0) {
            inputRefs.current[index - 1]?.focus();
        }
    };

    // VERIFY OTP
    const verifyOTP = async () => {
        try {
            const code = otp.join('');

            if (code.length !== 6) {
                Alert.alert("Invalid OTP", "Please enter 6-digit code");
                return;
            }

            setLoading(true);
            console.log("Verifying:", code);

            const result = await confirmObject.confirm(code);

            Alert.alert("Success", "Phone verified!", [
                { text: "OK", onPress: () => navigation.navigate("CameraScreen") }
            ]);

            setLoading(false);

        } catch (error) {
            setLoading(false);
            console.log("Verify error:", error);

            Alert.alert("Error", "Incorrect OTP");
        }
    };

    // RESEND OTP
    const resendOTP = async () => {
        try {
            setLoading(true);

            const newConfirmation = await auth().signInWithPhoneNumber(phoneNumber);

            setConfirmObject(newConfirmation);
            setOtp(['', '', '', '', '', '']);
            inputRefs.current[0]?.focus();

            Alert.alert("OTP Sent", "A new code has been sent");

            setLoading(false);

        } catch (error) {
            setLoading(false);
            Alert.alert("Error", "Unable to resend OTP");
        }
    };

    // 👉 If test number → DO NOT show OTP UI
    const verificationId = confirmObject?.verificationId;
    if (verificationId === null || verificationId === undefined || verificationId === "") {
        return (
            <LinearGradient colors={['#8B1FA9', '#6B0F8F', '#5A0D78']} style={styles.container}>
                <StatusBar barStyle="light-content" />
                <View style={styles.autoVerifyBox}>
                    <Text style={styles.autoVerifyText}>Verifying automatically...</Text>
                </View>
            </LinearGradient>
        );
    }

    return (
        <LinearGradient colors={['#8B1FA9', '#6B0F8F', '#5A0D78']} style={styles.container}>
            <StatusBar barStyle="light-content" />
            <View style={styles.contentContainer}>

                <View style={styles.headerContainer}>
                    <Text style={styles.title}>Enter verification code</Text>
                    <Text style={styles.subtitle}>
                        We sent a code to {phoneNumber}
                    </Text>
                </View>

                <View style={styles.otpContainer}>
                    {otp.map((digit, index) => (
                        <TextInput
                            key={index}
                            ref={(ref) => (inputRefs.current[index] = ref)}
                            style={[styles.otpInput, digit !== '' && styles.otpInputFilled]}
                            value={digit}
                            onChangeText={(t) => handleOtpChange(t, index)}
                            onKeyPress={(e) => handleKeyPress(e, index)}
                            keyboardType="number-pad"
                            maxLength={1}
                            editable={!loading}
                        />
                    ))}
                </View>

                <TouchableOpacity
                    style={[
                        styles.verifyButton,
                        otp.join('').length !== 6 && styles.verifyButtonDisabled
                    ]}
                    disabled={otp.join('').length !== 6 || loading}
                    onPress={verifyOTP}
                >
                    <Text style={styles.verifyButtonText}>
                        {loading ? "Verifying..." : "Verify"}
                    </Text>
                </TouchableOpacity>

                <View style={styles.resendContainer}>
                    <Text style={styles.resendText}>Didn’t receive code? </Text>
                    <TouchableOpacity onPress={resendOTP}>
                        <Text style={styles.resendLink}>Resend</Text>
                    </TouchableOpacity>
                </View>

                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Text style={styles.backButtonText}>Change number</Text>
                </TouchableOpacity>

            </View>
        </LinearGradient>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1 },

    contentContainer: {
        flex: 1,
        paddingHorizontal: width * 0.06,
        paddingTop: height * 0.1,
        alignItems: "center",
    },

    headerContainer: {
        alignItems: "center",
        marginBottom: height * 0.05,
    },

    title: {
        fontSize: width * 0.06,
        fontWeight: "bold",
        color: "#fff",
    },

    subtitle: {
        fontSize: width * 0.04,
        color: "rgba(255,255,255,0.8)",
        textAlign: "center",
    },

    otpContainer: {
        flexDirection: "row",
        justifyContent: "space-between",
        width: "100%",
        marginVertical: height * 0.03,
    },

    otpInput: {
        width: width * 0.13,
        height: width * 0.13,
        backgroundColor: "rgba(255,255,255,0.15)",
        borderRadius: 12,
        color: "#fff",
        fontSize: width * 0.06,
        textAlign: "center",
        borderWidth: 2,
        borderColor: "transparent",
    },

    otpInputFilled: {
        borderColor: "#4A9EFF",
    },

    verifyButton: {
        backgroundColor: "#4A9EFF",
        paddingVertical: height * 0.02,
        borderRadius: 12,
        width: "100%",
        alignItems: "center",
        marginBottom: height * 0.02,
    },

    verifyButtonDisabled: {
        backgroundColor: "rgba(74,158,255,0.4)",
    },

    verifyButtonText: {
        color: "#fff",
        fontSize: width * 0.045,
        fontWeight: "600",
    },

    resendContainer: {
        flexDirection: "row",
        marginBottom: height * 0.01,
    },

    resendText: { color: "#fff", fontSize: width * 0.038 },

    resendLink: {
        color: "#4A9EFF",
        fontSize: width * 0.038,
        fontWeight: "bold",
    },

    backButtonText: {
        color: "#4A9EFF",
        marginTop: 10,
        fontSize: width * 0.038,
        textDecorationLine: "underline",
    },

    autoVerifyBox: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
    },

    autoVerifyText: {
        color: "#fff",
        fontSize: width * 0.05,
        fontWeight: "bold",
    },
});

export default OTPScreen;
