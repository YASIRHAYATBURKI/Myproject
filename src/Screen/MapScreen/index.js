import React from "react";
import { View, StyleSheet, Text, TouchableOpacity } from "react-native";
import MapView, { Marker, Polyline } from "react-native-maps";


// 🔹 2 Static Points
const pointA = {
    latitude: 37.78825,
    longitude: -122.4324,
    title: "Point A",
};

const pointB = {
    latitude: 37.78925,
    longitude: -122.4224,
    title: "Point B",
};

// 🔹 Distance Function (Haversine formula)
const getDistance = (loc1, loc2) => {
    const toRad = (value) => (value * Math.PI) / 180;
    const R = 6371; // Earth radius in KM

    const dLat = toRad(loc2.latitude - loc1.latitude);
    const dLon = toRad(loc2.longitude - loc1.longitude);

    const lat1 = toRad(loc1.latitude);
    const lat2 = toRad(loc2.latitude);

    const a =
        Math.sin(dLat / 2) ** 2 +
        Math.sin(dLon / 2) ** 2 * Math.cos(lat1) * Math.cos(lat2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return (R * c).toFixed(2); // distance in KM
};

const MapScreen = ({ navigation }) => {
    const distance = getDistance(pointA, pointB);

    return (
        <View style={styles.container}>
            <MapView
                style={styles.map}
                initialRegion={{
                    latitude: (pointA.latitude + pointB.latitude) / 2,
                    longitude: (pointA.longitude + pointB.longitude) / 2,
                    latitudeDelta: 0.02,
                    longitudeDelta: 0.02,
                }}
            >

                <Marker
                    coordinate={{ latitude: pointA.latitude, longitude: pointA.longitude }}
                    title={pointA.title}
                />
                <Marker
                    coordinate={{ latitude: pointB.latitude, longitude: pointB.longitude }}
                    title={pointB.title}
                    description={`Distance: ${distance} KM`}
                    pinColor="blue"
                />


                <Polyline
                    coordinates={[
                        { latitude: pointA.latitude, longitude: pointA.longitude },
                        { latitude: pointB.latitude, longitude: pointB.longitude },
                    ]}
                    strokeColor="#FF0000"
                    strokeWidth={4}
                />
            </MapView>


            <View style={styles.distanceBox}>
                <Text style={{ fontWeight: "bold" }}>
                    Distance between markers: {distance} KM
                </Text>
                <TouchableOpacity onPress={() =>
                    navigation.navigate("CameraScreen")
                }>
                    <Text>Camera</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
};

export default MapScreen;

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    map: {
        width: "100%",
        height: "100%",
    },
    distanceBox: {
        position: "absolute",
        bottom: 20,
        left: 20,
        right: 20,
        padding: 10,
        backgroundColor: "white",
        borderRadius: 10,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
        elevation: 5,
        alignItems: "center",
    },
});
