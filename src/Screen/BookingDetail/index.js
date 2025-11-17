import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Dimensions,
    StatusBar,
    Alert,
    ActivityIndicator,
    ScrollView
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import database from '@react-native-firebase/database';

const { width, height } = Dimensions.get('window');

const BookingDetailsScreen = ({ route, navigation }) => {
    const { bookingId } = route.params;
    const [booking, setBooking] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Real-time listener for booking updates
        const bookingRef = database().ref(`/bookings/${bookingId}`);
        
        const onValueChange = bookingRef.on('value', (snapshot) => {
            if (snapshot.exists()) {
                const data = snapshot.val();
                setBooking({
                    id: bookingId,
                    ...data,
                });
                console.log('Booking updated:', data.status);
            } else {
                Alert.alert('Error', 'Booking not found');
                navigation.goBack();
            }
            setLoading(false);
        });

        // Cleanup listener on unmount
        return () => bookingRef.off('value', onValueChange);
    }, [bookingId]);

    // Cancel booking
    const cancelBooking = async () => {
        Alert.alert(
            'Cancel Booking',
            'Are you sure you want to cancel this booking?',
            [
                { text: 'No', style: 'cancel' },
                {
                    text: 'Yes',
                    onPress: async () => {
                        try {
                            await database()
                                .ref(`/bookings/${bookingId}`)
                                .update({
                                    status: 'cancelled',
                                    cancelledAt: database.ServerValue.TIMESTAMP,
                                });
                            Alert.alert('Success', 'Booking cancelled');
                            navigation.goBack();
                        } catch (error) {
                            console.error('Cancel error:', error);
                            Alert.alert('Error', 'Failed to cancel booking');
                        }
                    },
                },
            ]
        );
    };

    // Get status color
    const getStatusColor = (status) => {
        switch (status) {
            case 'pending':
                return '#FFA500';
            case 'accepted':
                return '#4CAF50';
            case 'completed':
                return '#2196F3';
            case 'cancelled':
                return '#F44336';
            default:
                return '#999';
        }
    };

    // Get status icon
    const getStatusIcon = (status) => {
        switch (status) {
            case 'pending':
                return '⏳';
            case 'accepted':
                return '✅';
            case 'completed':
                return '🎉';
            case 'cancelled':
                return '❌';
            default:
                return '📋';
        }
    };

    // Format timestamp
    const formatDate = (timestamp) => {
        if (!timestamp) return 'N/A';
        const date = new Date(timestamp);
        return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
    };

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#8B1FA9" />
                <Text style={styles.loadingText}>Loading booking...</Text>
            </View>
        );
    }

    if (!booking) {
        return (
            <View style={styles.loadingContainer}>
                <Text style={styles.errorText}>Booking not found</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor="#6B0F8F" />

            {/* Header */}
            <LinearGradient
                colors={['#8B1FA9', '#6B0F8F']}
                style={styles.header}
            >
                <TouchableOpacity
                    onPress={() => navigation.goBack()}
                    style={styles.backButton}
                >
                    <Text style={styles.backButtonText}>← Back</Text>
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Booking Details</Text>
            </LinearGradient>

            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                {/* Status Card */}
                <View style={[styles.statusCard, { borderLeftColor: getStatusColor(booking.status) }]}>
                    <View style={styles.statusHeader}>
                        <Text style={styles.statusIcon}>{getStatusIcon(booking.status)}</Text>
                        <View style={styles.statusTextContainer}>
                            <Text style={styles.statusLabel}>Status</Text>
                            <Text style={[styles.statusText, { color: getStatusColor(booking.status) }]}>
                                {booking.status.toUpperCase()}
                            </Text>
                        </View>
                    </View>
                </View>

                {/* Booking ID */}
                <View style={styles.card}>
                    <Text style={styles.cardLabel}>Booking ID</Text>
                    <Text style={styles.cardValue}>{booking.bookingId}</Text>
                </View>

                {/* Location Details */}
                <View style={styles.card}>
                    <View style={styles.locationRow}>
                        <View style={styles.locationDot}>
                            <View style={styles.greenDot} />
                        </View>
                        <View style={styles.locationInfo}>
                            <Text style={styles.locationLabel}>Pickup Location</Text>
                            <Text style={styles.locationCoords}>
                                {booking.pickupLocation.latitude.toFixed(6)}, {booking.pickupLocation.longitude.toFixed(6)}
                            </Text>
                        </View>
                    </View>

                    <View style={styles.locationDivider} />

                    <View style={styles.locationRow}>
                        <View style={styles.locationDot}>
                            <View style={styles.redDot} />
                        </View>
                        <View style={styles.locationInfo}>
                            <Text style={styles.locationLabel}>Dropoff Location</Text>
                            <Text style={styles.locationCoords}>
                                {booking.dropoffLocation.latitude.toFixed(6)}, {booking.dropoffLocation.longitude.toFixed(6)}
                            </Text>
                        </View>
                    </View>
                </View>

                {/* Trip Info */}
                <View style={styles.card}>
                    <View style={styles.infoRow}>
                        <Text style={styles.infoLabel}>📏 Distance</Text>
                        <Text style={styles.infoValue}>{booking.distance}</Text>
                    </View>
                    <View style={styles.infoDivider} />
                    <View style={styles.infoRow}>
                        <Text style={styles.infoLabel}>💰 Estimated Fare</Text>
                        <Text style={styles.infoValue}>{booking.estimatedFare}</Text>
                    </View>
                    {booking.createdAt && (
                        <>
                            <View style={styles.infoDivider} />
                            <View style={styles.infoRow}>
                                <Text style={styles.infoLabel}>📅 Created</Text>
                                <Text style={styles.infoValueSmall}>{formatDate(booking.createdAt)}</Text>
                            </View>
                        </>
                    )}
                </View>

                {/* Driver Info (if assigned) */}
                {booking.driverId && (
                    <View style={styles.card}>
                        <Text style={styles.cardTitle}>🚗 Driver Information</Text>
                        <View style={styles.driverInfo}>
                            <Text style={styles.driverText}>Driver ID: {booking.driverId}</Text>
                            {booking.driverName && (
                                <Text style={styles.driverText}>Name: {booking.driverName}</Text>
                            )}
                            {booking.driverPhone && (
                                <Text style={styles.driverText}>Phone: {booking.driverPhone}</Text>
                            )}
                        </View>
                    </View>
                )}

                {/* Status Messages */}
                <View style={styles.messageCard}>
                    {booking.status === 'pending' && (
                        <Text style={styles.messageText}>
                            ⏳ Looking for a driver... Please wait
                        </Text>
                    )}
                    {booking.status === 'accepted' && (
                        <Text style={styles.messageText}>
                            ✅ Driver is on the way to your pickup location!
                        </Text>
                    )}
                    {booking.status === 'completed' && (
                        <Text style={styles.messageText}>
                            🎉 Trip completed successfully! Thank you for using our service.
                        </Text>
                    )}
                    {booking.status === 'cancelled' && (
                        <Text style={styles.messageText}>
                            ❌ This booking has been cancelled.
                        </Text>
                    )}
                </View>

                {/* Cancel Button (only for pending/accepted) */}
                {(booking.status === 'pending' || booking.status === 'accepted') && (
                    <TouchableOpacity
                        style={styles.cancelButton}
                        onPress={cancelBooking}
                    >
                        <Text style={styles.cancelButtonText}>Cancel Booking</Text>
                    </TouchableOpacity>
                )}

                {/* Back to Home Button */}
                <TouchableOpacity
                    style={styles.homeButton}
                    onPress={() => navigation.navigate('BookingHomeScreen')}
                >
                    <Text style={styles.homeButtonText}>Back to Home</Text>
                </TouchableOpacity>

                <View style={styles.bottomSpace} />
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F5F5F5',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#F5F5F5',
    },
    loadingText: {
        marginTop: 10,
        fontSize: 16,
        color: '#666',
    },
    errorText: {
        fontSize: 16,
        color: '#F44336',
    },
    header: {
        paddingTop: StatusBar.currentHeight || 40,
        paddingBottom: 20,
        paddingHorizontal: 20,
    },
    backButton: {
        marginBottom: 10,
    },
    backButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '600',
    },
    headerTitle: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#FFFFFF',
    },
    content: {
        flex: 1,
        padding: 20,
    },
    statusCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 15,
        padding: 20,
        marginBottom: 15,
        borderLeftWidth: 5,
        elevation: 3,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 3,
    },
    statusHeader: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    statusIcon: {
        fontSize: 40,
        marginRight: 15,
    },
    statusTextContainer: {
        flex: 1,
    },
    statusLabel: {
        fontSize: 14,
        color: '#666',
        marginBottom: 5,
    },
    statusText: {
        fontSize: 24,
        fontWeight: 'bold',
    },
    card: {
        backgroundColor: '#FFFFFF',
        borderRadius: 15,
        padding: 20,
        marginBottom: 15,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
    },
    cardLabel: {
        fontSize: 14,
        color: '#666',
        marginBottom: 8,
    },
    cardValue: {
        fontSize: 16,
        color: '#333',
        fontWeight: '600',
    },
    cardTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 15,
    },
    locationRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    locationDot: {
        width: 28,
        height: 28,
        borderRadius: 14,
        backgroundColor: '#F5F5F5',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 15,
    },
    greenDot: {
        width: 14,
        height: 14,
        borderRadius: 7,
        backgroundColor: '#4CAF50',
    },
    redDot: {
        width: 14,
        height: 14,
        borderRadius: 7,
        backgroundColor: '#F44336',
    },
    locationInfo: {
        flex: 1,
    },
    locationLabel: {
        fontSize: 14,
        color: '#666',
        marginBottom: 5,
    },
    locationCoords: {
        fontSize: 14,
        color: '#333',
        fontWeight: '500',
    },
    locationDivider: {
        height: 1,
        backgroundColor: '#E0E0E0',
        marginVertical: 15,
    },
    infoRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    infoLabel: {
        fontSize: 16,
        color: '#666',
    },
    infoValue: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#8B1FA9',
    },
    infoValueSmall: {
        fontSize: 13,
        fontWeight: '600',
        color: '#8B1FA9',
    },
    infoDivider: {
        height: 1,
        backgroundColor: '#E0E0E0',
        marginVertical: 12,
    },
    driverInfo: {
        marginTop: 10,
    },
    driverText: {
        fontSize: 15,
        color: '#333',
        marginBottom: 8,
    },
    messageCard: {
        backgroundColor: '#F0E6F6',
        borderRadius: 15,
        padding: 20,
        marginBottom: 15,
    },
    messageText: {
        fontSize: 16,
        color: '#6B0F8F',
        textAlign: 'center',
        lineHeight: 24,
    },
    cancelButton: {
        backgroundColor: '#F44336',
        padding: 18,
        borderRadius: 12,
        alignItems: 'center',
        marginBottom: 12,
    },
    cancelButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: 'bold',
    },
    homeButton: {
        backgroundColor: '#8B1FA9',
        padding: 18,
        borderRadius: 12,
        alignItems: 'center',
        marginBottom: 12,
    },
    homeButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: 'bold',
    },
    bottomSpace: {
        height: 20,
    },
});

export default BookingDetailsScreen;