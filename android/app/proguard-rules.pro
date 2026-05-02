# Add project specific ProGuard rules here.
# By default, the flags in this file are appended to flags specified
# in /usr/local/Cellar/android-sdk/24.3.3/tools/proguard/proguard-android.txt
# You can edit the include path and order by changing the proguardFiles
# directive in build.gradle.
#
# For more details, see
#   http://developer.android.com/guide/developing/tools/proguard.html

# Aggressive optimization settings
-optimizationpasses 5
-dontusemixedcaseclassnames
-verbose

# More aggressive shrinking
-assumenosideeffects class android.util.Log {
    public static *** d(...);
    public static *** v(...);
    public static *** i(...);
}

# React Native
-keep class com.facebook.react.** { *; }
-keep interface com.facebook.react.bridge.** { *; }
-keep class com.facebook.hermes.unicode.** { *; }
-dontwarn com.facebook.react.**

# JavaScriptCore (if not using Hermes)
-keep class com.facebook.jni.** { *; }
-dontwarn com.facebook.jni.**

# Android Support
-keep class androidx.** { *; }
-keep interface androidx.** { *; }
-keep class com.google.android.material.** { *; }
-dontwarn androidx.**

# Keep app's own classes
-keep class com.mybudget.** { *; }
-keep interface com.mybudget.** { *; }

# Zustand (State Management)
-keep class * extends com.zustand.** { *; }

# React Navigation
-keep class* extends androidx.fragment.app.Fragment { *; }
-keep class com.react.navigation.** { *; }
-keep interface com.react.navigation.** { *; }

# Gesture Handler
-keep class com.swmansion.gesturehandler.** { *; }
-keep interface com.swmansion.gesturehandler.** { *; }

# SQLite Storage
-keep class com.sqlcipher.** { *; }
-keep interface com.sqlcipher.** { *; }

# SVG
-keep class com.horcrux.svg.** { *; }

# Linear Gradient
-keep class com.brentvatne.react.** { *; }

# DateTime Picker
-keep class com.reactcommunity.rndatetimepicker.** { *; }

# Safe Area Context
-keep class com.th3rdwave.safeareacontext.** { *; }

# Screens
-keep class com.swmansion.rnscreens.** { *; }

# Keep native methods
-keepclasseswithmembernames class * {
    native <methods>;
}

# Keep enums
-keepclassmembers enum * {
    public static **[] values();
    public static ** valueOf(java.lang.String);
}

# Keep view constructors
-keepclasseswithmembers class * {
    public <init>(android.content.Context, android.util.AttributeSet);
}

# Remove all logging in release builds
-assumenosideeffects class java.io.PrintStream {
    public *** println(...);
    public *** print(...);
}
