import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Dimensions,
    StatusBar,
    FlatList,
    ActivityIndicator,
    RefreshControl
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import auth from '@react-native-firebase/auth';
import database from '@react-native-firebase/database';

const { width, height } = Dimensions.get('window');

const MyBookingsScreen = ({ navigation }) => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    // Fetch user's bookings
    const fetchBookings = async () => {
        try {
            const user = auth().currentUser;
            if (!user) {
                setLoading(false);
                setRefreshing(false);
                return;
            }

            // Query bookings by userId
            const snapshot = await database()
                .ref('/bookings')
                .orderByChild('userId')
                .equalTo(user.uid)
                .once('value');

            if (snapshot.exists()) {
                const bookingsData = [];
                snapshot.forEach((childSnapshot) => {
                    bookingsData.push({
                        id: childSnapshot.key,
                        ...childSnapshot.val(),
                    });
                });

                // Sort by createdAt (newest first)
                bookingsData.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
                
                setBookings(bookingsData);
            } else {
                setBookings([]);
            }

            setLoading(false);
            setRefreshing(false);
        } catch (error) {
            console.error('Fetch bookings error:', error);
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchBookings();

        // Real-time listener for bookings
        const user = auth().currentUser;
        if (!user) return;

        const bookingsRef = database().ref('/bookings');
        const onValueChange = bookingsRef.on('value', (snapshot) => {
            if (snapshot.exists()) {
                const bookingsData = [];
                snapshot.forEach((childSnapshot) => {
                    const booking = childSnapshot.val();
                    if (booking.userId === user.uid) {
                        bookingsData.push({
                            id: childSnapshot.key,
                            ...booking,
                        });
                    }
                });

                // Sort by createdAt (newest first)
                bookingsData.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
                
                setBookings(bookingsData);
            } else {
                setBookings([]);
            }
        });

        return () => bookingsRef.off('value', onValueChange);
    }, []);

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

    // Format date
    const formatDate = (timestamp) => {
        if (!timestamp) return 'N/A';
        const date = new Date(timestamp);
        return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
    };

    // Refresh bookings
    const onRefresh = () => {
        setRefreshing(true);
        fetchBookings();
    };

    // Render booking item
    const renderBooking = ({ item }) => (
        <TouchableOpacity
            style={styles.bookingCard}
            onPress={() => navigation.navigate('BookingDetailsScreen', { bookingId: item.id })}
            activeOpacity={0.7}
        >
            <View style={styles.bookingHeader}>
                <View style={styles.bookingIdContainer}>
                    <Text style={styles.bookingId}>#{item.id.substring(0, 8)}</Text>
                </View>
                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
                    <Text style={styles.statusBadgeText}>
                        {getStatusIcon(item.status)} {item.status.toUpperCase()}
                    </Text>
                </View>
            </View>

            <View style={styles.bookingBody}>
                <View style={styles.locationRow}>
                    <View style={styles.locationDot}>
                        <View style={styles.greenDot} />
                    </View>
                    <Text style={styles.locationText} numberOfLines={1}>
                        {item.pickupLocation.latitude.toFixed(4)}, {item.pickupLocation.longitude.toFixed(4)}
                    </Text>
                </View>

                <View style={styles.locationArrow}>
                    <Text style={styles.arrowText}>↓</Text>
                </View>

                <View style={styles.locationRow}>
                    <View style={styles.locationDot}>
                        <View style={styles.redDot} />
                    </View>
                    <Text style={styles.locationText} numberOfLines={1}>
                        {item.dropoffLocation.latitude.toFixed(4)}, {item.dropoffLocation.longitude.toFixed(4)}
                    </Text>
                </View>
            </View>

            <View style={styles.bookingFooter}>
                <Text style={styles.infoText}>📏 {item.distance}</Text>
                <Text style={styles.infoText}>💰 {item.estimatedFare}</Text>
                <Text style={styles.dateText}>
                    {formatDate(item.createdAt)}
                </Text>
            </View>

            <View style={styles.viewDetailsContainer}>
                <Text style={styles.viewDetailsText}>View Details →</Text>
            </View>
        </TouchableOpacity>
    );

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#8B1FA9" />
                <Text style={styles.loadingText}>Loading bookings...</Text>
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
                <Text style={styles.headerTitle}>My Bookings</Text>
                <Text style={styles.headerSubtitle}>
                    {bookings.length} {bookings.length === 1 ? 'booking' : 'bookings'}
                </Text>
            </LinearGradient>

            {/* Bookings List */}
            {bookings.length === 0 ? (
                <View style={styles.emptyContainer}>
                    <Text style={styles.emptyIcon}>📋</Text>
                    <Text style={styles.emptyText}>No bookings yet</Text>
                    <Text style={styles.emptySubtext}>Create your first booking to see it here</Text>
                    <TouchableOpacity
                        style={styles.createButton}
                        onPress={() => navigation.navigate('BookingHomeScreen')}
                    >
                        <Text style={styles.createButtonText}>Create Booking</Text>
                    </TouchableOpacity>
                </View>
            ) : (
                <FlatList
                    data={bookings}
                    renderItem={renderBooking}
                    keyExtractor={(item) => item.id}
                    contentContainerStyle={styles.listContainer}
                    showsVerticalScrollIndicator={false}
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={onRefresh}
                            colors={['#8B1FA9']}
                        />
                    }
                />
            )}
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
    header: {
        paddingTop: StatusBar.currentHeight || 40,
        paddingBottom: 25,
        paddingHorizontal: 20,
    },
    backButton: {
        marginBottom: 15,
    },
    backButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '600',
    },
    headerTitle: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#FFFFFF',
        marginBottom: 5,
    },
    headerSubtitle: {
        fontSize: 16,
        color: 'rgba(255, 255, 255, 0.9)',
    },
    listContainer: {
        padding: 20,
    },
    bookingCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 15,
        padding: 20,
        marginBottom: 15,
        elevation: 3,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 3,
    },
    bookingHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 15,
    },
    bookingIdContainer: {
        flex: 1,
    },
    bookingId: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#333',
    },
    statusBadge: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
    },
    statusBadgeText: {
        color: '#FFFFFF',
        fontSize: 12,
        fontWeight: '600',
    },
    bookingBody: {
        marginBottom: 15,
    },
    locationRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    locationDot: {
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: '#F5F5F5',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    greenDot: {
        width: 12,
        height: 12,
        borderRadius: 6,
        backgroundColor: '#4CAF50',
    },
    redDot: {
        width: 12,
        height: 12,
        borderRadius: 6,
        backgroundColor: '#F44336',
    },
    locationText: {
        flex: 1,
        fontSize: 14,
        color: '#666',
    },
    locationArrow: {
        marginLeft: 12,
        marginVertical: 5,
    },
    arrowText: {
        fontSize: 16,
        color: '#CCC',
    },
    bookingFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingTop: 15,
        borderTopWidth: 1,
        borderTopColor: '#F0F0F0',
        marginBottom: 10,
    },
    infoText: {
        fontSize: 13,
        color: '#8B1FA9',
        fontWeight: '600',
    },
    dateText: {
        fontSize: 11,
        color: '#999',
    },
    viewDetailsContainer: {
        alignItems: 'center',
    },
    viewDetailsText: {
        color: '#8B1FA9',
        fontSize: 14,
        fontWeight: '600',
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 40,
    },
    emptyIcon: {
        fontSize: 80,
        marginBottom: 20,
    },
    emptyText: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 10,
    },
    emptySubtext: {
        fontSize: 16,
        color: '#666',
        textAlign: 'center',
        marginBottom: 30,
    },
    createButton: {
        backgroundColor: '#8B1FA9',
        paddingHorizontal: 30,
        paddingVertical: 15,
        borderRadius: 12,
    },
    createButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '600',
    },
});

export default MyBookingsScreen;