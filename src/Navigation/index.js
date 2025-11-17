import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import SplashScreen from "../Screen/Splashscreen";
import OTPScreen from "../Screen/OTPscreen";
import PhoneNumberScreen from '../Screen/PhoneScreen'
import GetCode from '../Screen/GetCode'
import MapScreen from '../Screen/MapScreen'
import CameraScreen from '../Screen/3DscreenView'
import LoginScreen from '../Screen/LoginScreen'
import SignupScreen from '../Screen/SignUp'
import BookingHomeScreen from '../Screen/Booking'
import MyBookingsScreen from '../Screen/MyBooking'
import BookingDetailsScreen from '../Screen/BookingDetail'





const Stack = createNativeStackNavigator();

const Stacknavigator = () => {
  return (
    <Stack.Navigator
      initialRouteName="SplashScreen"
      screenOptions={{ headerShown: false }}>

      <Stack.Screen
        name="SplashScreen"
        component={SplashScreen}
      />

      <Stack.Screen
        name="OTPScreen"
        component={OTPScreen}

      />
      <Stack.Screen
        name="PhoneNumberScreen"
        component={PhoneNumberScreen}

      />
      <Stack.Screen
        name="GetCode"
        component={GetCode}

      />
      <Stack.Screen
        name="MapScreen"
        component={MapScreen}

      />

      <Stack.Screen
        name="CameraScreen"
        component={CameraScreen}

      />
      <Stack.Screen
        name="LoginScreen"
        component={LoginScreen}

      />
      <Stack.Screen
        name="SignupScreen"
        component={SignupScreen}

      />
      <Stack.Screen
        name="BookingHomeScreen"
        component={BookingHomeScreen}

      />
      <Stack.Screen
        name="MyBookingsScreen"
        component={MyBookingsScreen}

      />
      {/* <Stack.Screen
        name="MyBookingsScreen"
        component={MyBookingsScreen}

      /> */}
      <Stack.Screen
        name="BookingDetailsScreen"
        component={BookingDetailsScreen}

      />




    </Stack.Navigator>
  );
};

export default Stacknavigator;
