# Native Android App Setup

FreePDFEditor now includes a native Android app in the `android/` folder.

The native app currently supports:

- Opening a PDF from Android storage.
- Viewing PDF pages.
- Moving between pages.
- Adding simple text annotations.
- Drawing on a page.
- Clearing annotations on the current page.
- Exporting a new PDF.

The native app uses Android's built-in `PdfRenderer` for preview and `PdfDocument` for export.

## Open In Android Studio

1. Open Android Studio.
2. Choose **File → Open**.
3. Select:

```text
/Users/macbookpro/Documents/FreePDFeditor/android
```

4. Wait for Gradle sync to finish.
5. Select your emulator, for example **Pixel 6a**.
6. Click the green run button.

## Build From Terminal

Android Studio includes Java. On this Mac, the debug build command is:

```bash
cd /Users/macbookpro/Documents/FreePDFeditor/android
JAVA_HOME="/Applications/Android Studio.app/Contents/jbr/Contents/Home" ./gradlew assembleDebug
```

The APK is created at:

```text
android/app/build/outputs/apk/debug/app-debug.apk
```

## Roadmap

To reach the same feature level as the web app, the native app still needs:

- Text movement and resizing.
- Signatures.
- Highlights and shapes.
- Page rotation, deletion, and reordering.
- Merge and split.
- Higher-quality vector-preserving PDF export.
- AdMob integration.
