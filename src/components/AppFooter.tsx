import React from "react";
import { View, Text, StyleSheet, Linking, TouchableOpacity } from "react-native";
import { Globe, Mail, Heart } from "lucide-react-native";

export const AppFooter = () => {
  const currentYear = new Date().getFullYear();
  
  // 1. Change this to your actual data
  const PORTFOLIO_URL = "https://your-portfolio.com";
  const EMAIL_ADDRESS = "akashdas6211@gmail.com"; 

  const handlePortfolio = () => {
    Linking.openURL(PORTFOLIO_URL);
  };

  const handleEmail = () => {
    // This opens the phone's default email app with a pre-filled subject
    Linking.openURL(`mailto:${EMAIL_ADDRESS}?subject=Contact from MyBudget App`);
  };

  return (
    <View style={styles.container}>
      <View style={styles.divider} />
      
      {/* License Text */}
      <Text style={styles.licenseText}>
        © {currentYear} MyBudget . • All rights reserved
      </Text>

      {/* Powered By Section */}
      <View style={styles.brandingContainer}>
        <Text style={styles.poweredBy}>Designed & Developed by</Text>
        <Text style={styles.name}>Akash Das</Text>
      </View>

      {/* Social / Contact Icons */}
      <View style={styles.iconRow}>
        {/* <TouchableOpacity 
          style={styles.iconButton} 
          onPress={handlePortfolio} 
          activeOpacity={0.7}
        >
          <Globe size={16} color="#0072CE" />
          <Text style={styles.linkText}>Website</Text>
        </TouchableOpacity> */}

        {/* <View style={styles.verticalLine} /> */}

        <TouchableOpacity 
          style={styles.iconButton} 
          onPress={handleEmail} 
          activeOpacity={0.7}
        >
          <Mail size={16} color="#0072CE" />
          <Text style={styles.linkText}>Email Me</Text>
        </TouchableOpacity>
      </View>

    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: 5,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "transparent",
    width: "100%",
  },
  divider: {
    height: 1,
    width: "30%",
    backgroundColor: "#E0E0E0",
    marginBottom: 15,
  },
  licenseText: {
    fontSize: 10,
    color: "#999",
    marginBottom: 4,
  },
  brandingContainer: {
    alignItems: "center",
    marginBottom: 4,
  },
  poweredBy: {
    fontSize: 10,
    color: "#666",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 2,
  },
  name: {
    fontSize: 14,
    color: "#333", 
    fontWeight: "700",
  },
  iconRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F5F9FF", // Very light blue pill background
    paddingHorizontal: 15,
    paddingVertical: 4,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#E8F4FF",
  },
  iconButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 5,
  },
  linkText: {
    fontSize: 11,
    color: "#0072CE",
    fontWeight: "600",
  },
  verticalLine: {
    width: 1,
    height: 12,
    backgroundColor: "#CCDDEE",
    marginHorizontal: 10,
  },
});