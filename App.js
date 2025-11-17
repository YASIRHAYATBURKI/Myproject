import React, { useEffect, useState } from "react";
import { NavigationContainer } from "@react-navigation/native";

import {StatusBar, StyleSheet } from "react-native";
import Stacknavigator from './src/Navigation/index' 


const App = () => {
  return (
      <NavigationContainer>
         <Stacknavigator/>
      </NavigationContainer>
  
  );
};

const styles = StyleSheet.create({
  mainContainer: {
    display: "flex",
    flex: 1,
    backgroundColor: "white",
  },
});

export default App;