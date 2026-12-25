# Coin Drop for Android

An Android app that runs the game in `play/coin-drop`. Each build copies the game from
that folder, so change the game there and rebuild. The app works
with no internet connection. The website loads its Mexico, China and Taiwan photos from those
central banks' sites, so the app uses the drawings in `drawings/` instead.

The Starburner Studios startup in `intro/` plays before the title screen. It is only in
the app, not on the website.

## Build a release

You need JDK 17 or newer and the Android SDK (platform 36). Create
`keystore.properties` in this folder. Git ignores it:

    storeFile=/path/to/coin-drop-release.jks
    storePassword=...
    keyAlias=coindrop
    keyPassword=...

Then run:

    ./gradlew assembleRelease   # app/build/outputs/apk/release/app-release.apk
    ./gradlew bundleRelease     # app/build/outputs/bundle/release/app-release.aab (Google Play)

Raise `versionCode` and `versionName` in `app/build.gradle` for every release, and always
sign with the same key. Android refuses an update signed with a different one.
