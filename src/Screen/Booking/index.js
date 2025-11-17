import React, { useState, useRef, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Dimensions,
    StatusBar,
    Alert,
    ActivityIndicator,
    Animated
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE, Polyline } from 'react-native-maps';
import auth from '@react-native-firebase/auth';
import database from '@react-native-firebase/database';

const { width, height } = Dimensions.get('window');

// Custom map style for better visuals
const mapStyle = [
    {
        "featureType": "poi",
        "elementType": "labels",
        "stylers": [{ "visibility": "off" }]
    }
];

const BookingHomeScreen = ({ navigation }) => {
    const mapRef = useRef(null);
    // Default location: Karachi, Pakistan
    const [currentLocation] = useState({
        latitude: 24.8607,
        longitude: 67.0011,
        latitudeDelta: 0.0922,
        longitudeDelta: 0.0421,
    });
    const [pickupLocation, setPickupLocation] = useState(null);
    const [dropoffLocation, setDropoffLocation] = useState(null);
    const [selectingLocation, setSelectingLocation] = useState(null);
    const [bookingInProgress, setBookingInProgress] = useState(false);
    const [routeCoordinates, setRouteCoordinates] = useState([]);
    const [animatedCarPosition, setAnimatedCarPosition] = useState(null);
    const animatedValue = useRef(new Animated.Value(0)).current;
    const dashOffset = useRef(new Animated.Value(0)).current;

    // Animate polyline when route changes
    useEffect(() => {
        if (pickupLocation && dropoffLocation) {
            // Generate curved route coordinates
            const route = generateCurvedRoute(pickupLocation, dropoffLocation);
            setRouteCoordinates(route);
            
            // Reset and start dash animation
            dashOffset.setValue(0);
            Animated.loop(
                Animated.timing(dashOffset, {
                    toValue: 1,
                    duration: 1500,
                    useNativeDriver: true,
                })
            ).start();

            // Animate car along route
            animatedValue.setValue(0);
            Animated.loop(
                Animated.timing(animatedValue, {
                    toValue: 1,
                    duration: 4000,
                    useNativeDriver: false,
                })
            ).start();
            
            // Fit map to show both markers
            if (mapRef.current) {
                setTimeout(() => {
                    mapRef.current.fitToCoordinates([pickupLocation, dropoffLocation], {
                        edgePadding: { top: 100, right: 50, bottom: 300, left: 50 },
                        animated: true,
                    });
                }, 300);
            }
        } else {
            setRouteCoordinates([]);
            setAnimatedCarPosition(null);
        }
    }, [pickupLocation, dropoffLocation]);

    // Update car position along route
    useEffect(() => {
        if (routeCoordinates.length > 0) {
            const listenerId = animatedValue.addListener(({ value }) => {
                const index = Math.floor(value * (routeCoordinates.length - 1));
                if (index >= 0 && index < routeCoordinates.length) {
                    setAnimatedCarPosition(routeCoordinates[index]);
                }
            });

            return () => {
                animatedValue.removeListener(listenerId);
            };
        }
    }, [routeCoordinates]);

    // Generate curved route between two points
    const generateCurvedRoute = (start, end) => {
        const points = [];
        const numPoints = 50; // More points = smoother curve
        
        for (let i = 0; i <= numPoints; i++) {
            const t = i / numPoints;
            
            // Quadratic Bezier curve for natural road-like path
            const lat = start.latitude + (end.latitude - start.latitude) * t;
            const lng = start.longitude + (end.longitude - start.longitude) * t;
            
            // Add some curvature (offset perpendicular to the line)
            const curvature = 0.002 * Math.sin(t * Math.PI);
            const angle = Math.atan2(
                end.longitude - start.longitude,
                end.latitude - start.latitude
            );
            
            points.push({
                latitude: lat + curvature * Math.cos(angle + Math.PI / 2),
                longitude: lng + curvature * Math.sin(angle + Math.PI / 2),
            });
        }
        
        return points;
    };

    // Handle map press to select location
    const handleMapPress = (event) => {
        if (!selectingLocation) return;

        const coordinate = event.nativeEvent.coordinate;

        if (selectingLocation === 'pickup') {
            setPickupLocation(coordinate);
            setSelectingLocation(null);
        } else if (selectingLocation === 'dropoff') {
            setDropoffLocation(coordinate);
            setSelectingLocation(null);
        }
    };

    // Calculate distance between two points
    const calculateDistance = (point1, point2) => {
        const R = 6371; // Earth's radius in km
        const dLat = (point2.latitude - point1.latitude) * Math.PI / 180;
        const dLon = (point2.longitude - point1.longitude) * Math.PI / 180;
        const a =
            Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(point1.latitude * Math.PI / 180) *
            Math.cos(point2.latitude * Math.PI / 180) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        const distance = R * c;
        return distance.toFixed(2);
    };

    // Create booking in Realtime Database
    const createBooking = async () => {
        if (!pickupLocation || !dropoffLocation) {
            Alert.alert('Incomplete', 'Please select both pickup and dropoff locations');
            return;
        }

        try {
            setBookingInProgress(true);
            console.log('Starting booking creation...');
            
            const user = auth().currentUser;
            console.log('Current user:', user?.uid);

            if (!user) {
                setBookingInProgress(false);
                Alert.alert('Error', 'Please login first');
                navigation.navigate('LoginScreen');
                return;
            }

            const distance = calculateDistance(pickupLocation, dropoffLocation);
            const estimatedFare = (distance * 50).toFixed(0);

            console.log('Calculated distance:', distance);

            // Create new booking reference
            const newBookingRef = database().ref('/bookings').push();
            const bookingId = newBookingRef.key;

            console.log('Generated booking ID:', bookingId);

            const booking = {
                bookingId: bookingId,
                userId: user.uid,
                userEmail: user.email || user.phoneNumber || 'N/A',
                userName: user.displayName || 'User',
                pickupLocation: {
                    latitude: pickupLocation.latitude,
                    longitude: pickupLocation.longitude,
                },
                dropoffLocation: {
                    latitude: dropoffLocation.latitude,
                    longitude: dropoffLocation.longitude,
                },
                distance: distance + ' km',
                estimatedFare: 'Rs. ' + estimatedFare,
                status: 'pending',
                createdAt: database.ServerValue.TIMESTAMP,
            };

            console.log('Booking data prepared:', booking);

            // Save to Realtime Database with timeout
            const savePromise = newBookingRef.set(booking);
            const timeoutPromise = new Promise((_, reject) => 
                setTimeout(() => reject(new Error('Timeout: Database operation took too long')), 10000)
            );

            await Promise.race([savePromise, timeoutPromise]);

            console.log('Booking saved successfully:', bookingId);

            setBookingInProgress(false);

            Alert.alert(
                'Success!',
                'Booking created successfully',
                [
                    {
                        text: 'OK',
                        onPress: () => {
                            // Navigate to booking details
                            navigation.navigate('BookingDetailsScreen', { 
                                bookingId: bookingId
                            });
                        }
                    }
                ]
            );

        } catch (error) {
            setBookingInProgress(false);
            console.error('Booking error:', error);
            console.error('Error code:', error.code);
            console.error('Error message:', error.message);
            
            let errorMessage = 'Failed to create booking. ';
            
            if (error.message.includes('Timeout')) {
                errorMessage += 'Database connection timeout. Please check your internet connection.';
            } else if (error.code === 'PERMISSION_DENIED') {
                errorMessage += 'Permission denied. Please check Firebase rules.';
            } else if (error.message.includes('network')) {
                errorMessage += 'Network error. Please check your internet connection.';
            } else {
                errorMessage += error.message;
            }
            
            Alert.alert('Error', errorMessage);
        }
    };

    // Logout function
    const handleLogout = async () => {
        try {
            await auth().signOut();
            navigation.replace('LoginScreen');
        } catch (error) {
            console.error('Logout error:', error);
        }
    };

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

            {/* Map */}
            <MapView
                ref={mapRef}
                provider={PROVIDER_GOOGLE}
                style={styles.map}
                initialRegion={currentLocation}
                onPress={handleMapPress}
                showsMyLocationButton={false}
                customMapStyle={mapStyle}
            >
                {/* Animated Polyline Route - Multi-layer effect */}
                {routeCoordinates.length > 0 && (
                    <>
                        {/* Outer glow/shadow */}
                        <Polyline
                            coordinates={routeCoordinates}
                            strokeColor="rgba(139, 31, 169, 0.15)"
                            strokeWidth={20}
                            lineCap="round"
                            lineJoin="round"
                        />
                        
                        {/* Middle glow */}
                        <Polyline
                            coordinates={routeCoordinates}
                            strokeColor="rgba(139, 31, 169, 0.3)"
                            strokeWidth={14}
                            lineCap="round"
                            lineJoin="round"
                        />
                        
                        {/* Main gradient route */}
                        <Polyline
                            coordinates={routeCoordinates}
                            strokeColor="#8B1FA9"
                            strokeWidth={7}
                            lineCap="round"
                            lineJoin="round"
                        />
                        
                        {/* Animated dashed overlay - moving dots effect */}
                        <Polyline
                            coordinates={routeCoordinates}
                            strokeColor="#FFFFFF"
                            strokeWidth={4}
                            lineDashPattern={[1, 15]}
                            lineCap="round"
                            lineJoin="round"
                        />
                        
                        {/* Inner highlight */}
                        <Polyline
                            coordinates={routeCoordinates}
                            strokeColor="rgba(255, 255, 255, 0.4)"
                            strokeWidth={2}
                            lineCap="round"
                            lineJoin="round"
                        />
                    </>
                )}

                {/* Animated Car Moving on Route */}
                {animatedCarPosition && (
                    <Marker
                        coordinate={animatedCarPosition}
                        anchor={{ x: 0.5, y: 0.5 }}
                        flat={true}
                    >
                        <View style={styles.carMarker}>
                            <View style={styles.carShadow} />
                            <View style={styles.carBody}>
                                <Text style={styles.carIcon}>🚗</Text>
                            </View>
                        </View>
                    </Marker>
                )}

                {/* Pickup Marker - Enhanced Design */}
                {pickupLocation && (
                    <Marker
                        coordinate={pickupLocation}
                        anchor={{ x: 0.5, y: 1 }}
                    >
                        <View style={styles.markerContainer}>
                            <Animated.View 
                                style={[
                                    styles.markerPulse,
                                    {
                                        transform: [{
                                            scale: animatedValue.interpolate({
                                                inputRange: [0, 0.5, 1],
                                                outputRange: [1, 1.3, 1]
                                            })
                                        }],
                                        opacity: animatedValue.interpolate({
                                            inputRange: [0, 0.5, 1],
                                            outputRange: [0.6, 0.2, 0.6]
                                        })
                                    }
                                ]}
                            />
                            <View style={styles.pickupMarker}>
                                <View style={styles.markerInner}>
                                    <Text style={styles.markerEmoji}>📍</Text>
                                </View>
                                <View style={styles.markerArrow} />
                            </View>
                        </View>
                    </Marker>
                )}

                {/* Dropoff Marker - Enhanced Design */}
                {dropoffLocation && (
                    <Marker
                        coordinate={dropoffLocation}
                        anchor={{ x: 0.5, y: 1 }}
                    >
                        <View style={styles.markerContainer}>
                            <Animated.View 
                                style={[
                                    styles.markerPulse,
                                    {
                                        transform: [{
                                            scale: animatedValue.interpolate({
                                                inputRange: [0, 0.5, 1],
                                                outputRange: [1, 1.3, 1]
                                            })
                                        }],
                                        opacity: animatedValue.interpolate({
                                            inputRange: [0, 0.5, 1],
                                            outputRange: [0.6, 0.2, 0.6]
                                        })
                                    }
                                ]}
                            />
                            <View style={styles.dropoffMarker}>
                                <View style={styles.markerInner}>
                                    <Text style={styles.markerEmoji}>🎯</Text>
                                </View>
                                <View style={styles.markerArrow} />
                            </View>
                        </View>
                    </Marker>
                )}
            </MapView>

            {/* Header */}
            <View style={styles.header}>
                <View style={styles.headerContent}>
                    <Text style={styles.headerTitle}>Book a Ride</Text>
                    <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
                        <Text style={styles.logoutText}>Logout</Text>
                    </TouchableOpacity>
                </View>
            </View>

            {/* Bottom Card */}
            <View style={styles.bottomCard}>
                {selectingLocation ? (
                    <View style={styles.selectingContainer}>
                        <Text style={styles.selectingText}>
                            📍 Tap on map to select {selectingLocation} location
                        </Text>
                        <TouchableOpacity
                            style={styles.cancelButton}
                            onPress={() => setSelectingLocation(null)}
                        >
                            <Text style={styles.cancelButtonText}>Cancel</Text>
                        </TouchableOpacity>
                    </View>
                ) : (
                    <>
                        {/* Info Message */}
                        {/* {!pickupLocation && !dropoffLocation && (
                            <View style={styles.infoMessage}>
                                <Text style={styles.infoMessageText}>
                                    👋 Tap buttons below to select pickup and dropoff locations on the map
                                </Text>
                            </View>
                        )} */}

                        {/* Pickup Location */}
                        <TouchableOpacity
                            style={styles.locationButton}
                            onPress={() => setSelectingLocation('pickup')}
                        >
                            <View style={styles.locationDot}>
                                <View style={styles.greenDot} />
                            </View>
                            <View style={styles.locationTextContainer}>
                                <Text style={styles.locationLabel}>Pickup Location</Text>
                                <Text style={styles.locationCoords}>
                                    {pickupLocation 
                                        ? `${pickupLocation.latitude.toFixed(4)}, ${pickupLocation.longitude.toFixed(4)}`
                                        : 'Tap to select on map'}
                                </Text>
                            </View>
                        </TouchableOpacity>

                        {/* Dropoff Location */}
                        <TouchableOpacity
                            style={styles.locationButton}
                            onPress={() => setSelectingLocation('dropoff')}
                        >
                            <View style={styles.locationDot}>
                                <View style={styles.redDot} />
                            </View>
                            <View style={styles.locationTextContainer}>
                                <Text style={styles.locationLabel}>Dropoff Location</Text>
                                <Text style={styles.locationCoords}>
                                    {dropoffLocation 
                                        ? `${dropoffLocation.latitude.toFixed(4)}, ${dropoffLocation.longitude.toFixed(4)}`
                                        : 'Tap to select on map'}
                                </Text>
                            </View>
                        </TouchableOpacity>

                        {/* Distance & Fare Info */}
                        {pickupLocation && dropoffLocation && (
                            <View style={styles.infoContainer}>
                                <Text style={styles.infoText}>
                                    📏 Distance: {calculateDistance(pickupLocation, dropoffLocation)} km
                                </Text>
                                <Text style={styles.infoText}>
                                    💰 Est. Fare: Rs. {(calculateDistance(pickupLocation, dropoffLocation) * 50).toFixed(0)}
                                </Text>
                            </View>
                        )}

                        {/* Book Now Button */}
                        <TouchableOpacity
                            style={[
                                styles.bookButton,
                                (!pickupLocation || !dropoffLocation || bookingInProgress) && styles.bookButtonDisabled
                            ]}
                            onPress={createBooking}
                            disabled={!pickupLocation || !dropoffLocation || bookingInProgress}
                        >
                            {bookingInProgress ? (
                                <ActivityIndicator color="#FFFFFF" />
                            ) : (
                                <Text style={styles.bookButtonText}>Book Now</Text>
                            )}
                        </TouchableOpacity>

                        {/* My Bookings */}
                        <TouchableOpacity
                            style={styles.myBookingsButton}
                            onPress={() => navigation.navigate('MyBookingsScreen')}
                        >
                            <Text style={styles.myBookingsText}>📋 View My Bookings</Text>
                        </TouchableOpacity>
                    </>
                )}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    map: {
        ...StyleSheet.absoluteFillObject,
    },
    header: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        backgroundColor: '#FFFFFF',
        paddingTop: StatusBar.currentHeight || 40,
        paddingBottom: 15,
        paddingHorizontal: 20,
        borderBottomLeftRadius: 20,
        borderBottomRightRadius: 20,
        elevation: 5,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
    },
    headerContent: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#8B1FA9',
    },
    logoutButton: {
        backgroundColor: '#FF4444',
        paddingHorizontal: 15,
        paddingVertical: 8,
        borderRadius: 8,
    },
    logoutText: {
        color: '#FFFFFF',
        fontWeight: '600',
    },
    bottomCard: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: '#FFFFFF',
        borderTopLeftRadius: 25,
        borderTopRightRadius: 25,
        padding: 20,
        elevation: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
    },
    selectingContainer: {
        alignItems: 'center',
        padding: 20,
    },
    selectingText: {
        fontSize: 16,
        color: '#8B1FA9',
        fontWeight: '600',
        marginBottom: 15,
        textAlign: 'center',
    },
    cancelButton: {
        backgroundColor: '#FF4444',
        paddingHorizontal: 30,
        paddingVertical: 12,
        borderRadius: 10,
    },
    cancelButtonText: {
        color: '#FFFFFF',
        fontWeight: '600',
        fontSize: 16,
    },
    infoMessage: {
        backgroundColor: '#E3F2FD',
        padding: 15,
        borderRadius: 12,
        marginBottom: 15,
    },
    infoMessageText: {
        fontSize: 14,
        color: '#1976D2',
        textAlign: 'center',
        lineHeight: 20,
    },
    locationButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F5F5F5',
        padding: 15,
        borderRadius: 12,
        marginBottom: 12,
    },
    locationDot: {
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: '#FFFFFF',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
        borderWidth: 2,
        borderColor: '#E0E0E0',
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
    locationTextContainer: {
        flex: 1,
    },
    locationLabel: {
        fontSize: 12,
        color: '#666',
        marginBottom: 4,
    },
    locationCoords: {
        fontSize: 14,
        color: '#333',
        fontWeight: '500',
    },
    infoContainer: {
        backgroundColor: '#F0E6F6',
        padding: 15,
        borderRadius: 12,
        marginBottom: 15,
    },
    infoText: {
        fontSize: 15,
        color: '#6B0F8F',
        fontWeight: '600',
        marginBottom: 5,
    },
    bookButton: {
        backgroundColor: '#8B1FA9',
        padding: 18,
        borderRadius: 12,
        alignItems: 'center',
        marginBottom: 12,
    },
    bookButtonDisabled: {
        backgroundColor: '#CCC',
    },
    bookButtonText: {
        color: '#FFFFFF',
        fontSize: 18,
        fontWeight: 'bold',
    },
    myBookingsButton: {
        backgroundColor: '#F5F5F5',
        padding: 15,
        borderRadius: 12,
        alignItems: 'center',
    },
    myBookingsText: {
        color: '#8B1FA9',
        fontSize: 16,
        fontWeight: '600',
    },
    // Animated Car Marker
    carMarker: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    carShadow: {
        position: 'absolute',
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: 'rgba(0, 0, 0, 0.15)',
        bottom: -5,
    },
    carBody: {
        width: 45,
        height: 45,
        borderRadius: 23,
        backgroundColor: '#FFFFFF',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 3,
        borderColor: '#8B1FA9',
        elevation: 8,
        shadowColor: '#8B1FA9',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.4,
        shadowRadius: 6,
    },
    carIcon: {
        fontSize: 24,
    },
    // Enhanced Marker styles
    markerContainer: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    markerPulse: {
        position: 'absolute',
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: 'rgba(139, 31, 169, 0.2)',
        top: -20,
    },
    pickupMarker: {
        alignItems: 'center',
    },
    dropoffMarker: {
        alignItems: 'center',
    },
    markerInner: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: '#FFFFFF',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 4,
        borderColor: '#8B1FA9',
        elevation: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 5,
    },
    markerEmoji: {
        fontSize: 26,
    },
    markerArrow: {
        width: 0,
        height: 0,
        backgroundColor: 'transparent',
        borderStyle: 'solid',
        borderLeftWidth: 8,
        borderRightWidth: 8,
        borderTopWidth: 12,
        borderLeftColor: 'transparent',
        borderRightColor: 'transparent',
        borderTopColor: '#8B1FA9',
        marginTop: -2,
    },
});

export default BookingHomeScreen;