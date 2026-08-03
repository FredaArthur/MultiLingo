import React from "react";
import { View, Image, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { theme } from "../theme/theme";

interface AvatarProps {
  uri?: string | null;
  size?: number;
  editable?: boolean;
  onImageSelected?: (imageUri: string) => void;
  isLoading?: boolean;
}

export const Avatar: React.FC<AvatarProps> = ({
  uri,
  size = 100,
  editable = false,
  onImageSelected,
  isLoading = false,
}) => {
  const handlePress = () => {
    if (!editable || !onImageSelected) return;

    Alert.alert(
      "Profile Picture",
      "Choose an option to set your profile picture:",
      [
        {
          text: "Take Photo",
          onPress: pickFromCamera,
        },
        {
          text: "Choose from Gallery",
          onPress: pickFromGallery,
        },
        {
          text: "Cancel",
          style: "cancel",
        },
      ],
      { cancelable: true }
    );
  };

  const pickFromGallery = async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert("Permission Required", "Gallery permission is required to select photos.");
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        onImageSelected?.(result.assets[0].uri);
      }
    } catch (error) {
      Alert.alert("Error", "Could not select image from gallery.");
    }
  };

  const pickFromCamera = async () => {
    try {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        Alert.alert("Permission Required", "Camera permission is required to take photos.");
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        onImageSelected?.(result.assets[0].uri);
      }
    } catch (error) {
      Alert.alert("Error", "Could not capture image from camera.");
    }
  };

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <TouchableOpacity
        activeOpacity={editable ? 0.8 : 1}
        onPress={handlePress}
        disabled={!editable || isLoading}
        style={[
          styles.avatarCircle,
          { width: size, height: size, borderRadius: size / 2 },
        ]}
      >
        {uri ? (
          <Image
            source={{ uri }}
            style={{ width: size, height: size, borderRadius: size / 2 }}
          />
        ) : (
          <View
            style={[
              styles.defaultAvatar,
              { width: size, height: size, borderRadius: size / 2 },
            ]}
          >
            <Ionicons name="person" size={size * 0.55} color={theme.colors.primary} />
          </View>
        )}

        {isLoading && (
          <View style={[styles.loadingOverlay, { borderRadius: size / 2 }]}>
            <ActivityIndicator size="small" color="#FFFFFF" />
          </View>
        )}

        {editable && !isLoading && (
          <View style={[styles.cameraBadge, { width: size * 0.3, height: size * 0.3, borderRadius: (size * 0.3) / 2 }]}>
            <Ionicons name="camera" size={size * 0.16} color="#FFFFFF" />
          </View>
        )}
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: "relative",
  },
  avatarCircle: {
    backgroundColor: theme.colors.primaryLight,
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
    borderWidth: 3,
    borderColor: theme.colors.surface,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },
  defaultAvatar: {
    backgroundColor: "#F1F5F9",
    justifyContent: "center",
    alignItems: "center",
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(15, 23, 42, 0.6)",
    justifyContent: "center",
    alignItems: "center",
  },
  cameraBadge: {
    position: "absolute",
    bottom: 0,
    right: 0,
    backgroundColor: theme.colors.primary,
    borderWidth: 2,
    borderColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    elevation: 4,
  },
});
