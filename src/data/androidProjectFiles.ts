import wallpaperServiceRaw from '../../android-project/app/src/main/java/com/aliadeeb/alhamdulillahwallpaper/AlhamdulillahWallpaperService.kt?raw';
import mainActivityRaw from '../../android-project/app/src/main/java/com/aliadeeb/alhamdulillahwallpaper/MainActivity.kt?raw';
import wallpaperXmlRaw from '../../android-project/app/src/main/res/xml/wallpaper.xml?raw';
import manifestRaw from '../../android-project/app/src/main/AndroidManifest.xml?raw';
import stringsXmlRaw from '../../android-project/app/src/main/res/values/strings.xml?raw';
import themesXmlRaw from '../../android-project/app/src/main/res/values/themes.xml?raw';
import thumbXmlRaw from '../../android-project/app/src/main/res/drawable/ic_wallpaper_thumb.xml?raw';
import launcherXmlRaw from '../../android-project/app/src/main/res/drawable/ic_launcher.xml?raw';
import appGradleRaw from '../../android-project/app/build.gradle.kts?raw';
import rootGradleRaw from '../../android-project/build.gradle.kts?raw';
import settingsGradleRaw from '../../android-project/settings.gradle.kts?raw';
import gradlePropsRaw from '../../android-project/gradle.properties?raw';
import proguardRaw from '../../android-project/app/proguard-rules.pro?raw';

export interface AndroidProjectFile {
  id: string;
  name: string;
  path: string;
  language: 'kotlin' | 'xml' | 'gradle' | 'properties';
  summary: string;
  content: string;
}

export const ANDROID_PROJECT_FILES: AndroidProjectFile[] = [
  {
    id: 'service',
    name: 'AlhamdulillahWallpaperService.kt',
    path: 'app/src/main/java/com/aliadeeb/alhamdulillahwallpaper/AlhamdulillahWallpaperService.kt',
    language: 'kotlin',
    summary: 'خدمة الخلفية الحية الكاملة مع رسم Canvas مباشر، حركة التكبير والتلاشي، والتوهج الأحمر.',
    content: wallpaperServiceRaw,
  },
  {
    id: 'wallpaper-xml',
    name: 'wallpaper.xml',
    path: 'app/src/main/res/xml/wallpaper.xml',
    language: 'xml',
    summary: 'ملف تعريف الخلفية الحية وربط الوصف والمعاينة ونشاط الإعدادات.',
    content: wallpaperXmlRaw,
  },
  {
    id: 'manifest',
    name: 'AndroidManifest.xml',
    path: 'app/src/main/AndroidManifest.xml',
    language: 'xml',
    summary: 'إعلان ميزة live_wallpaper وتسجيل الخدمة مع إذن BIND_WALLPAPER.',
    content: manifestRaw,
  },
  {
    id: 'main-activity',
    name: 'MainActivity.kt',
    path: 'app/src/main/java/com/aliadeeb/alhamdulillahwallpaper/MainActivity.kt',
    language: 'kotlin',
    summary: 'شاشة المعاينة بملء الشاشة وزر تعيين الخلفية للشاشة الرئيسية وشاشة القفل.',
    content: mainActivityRaw,
  },
  {
    id: 'strings',
    name: 'strings.xml',
    path: 'app/src/main/res/values/strings.xml',
    language: 'xml',
    summary: 'النصوص العربية لاسم التطبيق ووصف الخلفية الحية.',
    content: stringsXmlRaw,
  },
  {
    id: 'themes',
    name: 'themes.xml',
    path: 'app/src/main/res/values/themes.xml',
    language: 'xml',
    summary: 'سمة العرض السوداء بملء الشاشة بدون شريط عنوان.',
    content: themesXmlRaw,
  },
  {
    id: 'thumb',
    name: 'ic_wallpaper_thumb.xml',
    path: 'app/src/main/res/drawable/ic_wallpaper_thumb.xml',
    language: 'xml',
    summary: 'أيقونة معاينة برمجية بصيغة Vector XML دون أي صور خارجية.',
    content: thumbXmlRaw,
  },
  {
    id: 'launcher',
    name: 'ic_launcher.xml',
    path: 'app/src/main/res/drawable/ic_launcher.xml',
    language: 'xml',
    summary: 'أيقونة التطبيق بصيغة Vector XML دون أي صور مرفقة.',
    content: launcherXmlRaw,
  },
  {
    id: 'app-gradle',
    name: 'app/build.gradle.kts',
    path: 'app/build.gradle.kts',
    language: 'gradle',
    summary: 'إعدادات بناء التطبيق لنظام أندرويد (SDK 24 - 35) بلغة Kotlin.',
    content: appGradleRaw,
  },
  {
    id: 'root-gradle',
    name: 'build.gradle.kts',
    path: 'build.gradle.kts',
    language: 'gradle',
    summary: 'إعدادات Gradle الرئيسية للمشروع.',
    content: rootGradleRaw,
  },
  {
    id: 'settings-gradle',
    name: 'settings.gradle.kts',
    path: 'settings.gradle.kts',
    language: 'gradle',
    summary: 'تعريف المستودعات واسم مشروع Android Studio.',
    content: settingsGradleRaw,
  },
  {
    id: 'gradle-props',
    name: 'gradle.properties',
    path: 'gradle.properties',
    language: 'properties',
    summary: 'خصائص الذاكرة والترميز لمشروع Gradle.',
    content: gradlePropsRaw,
  },
  {
    id: 'proguard',
    name: 'proguard-rules.pro',
    path: 'app/proguard-rules.pro',
    language: 'properties',
    summary: 'قواعد الحفاظ على فئات الخدمة والنشاط في نسخة الإصدار.',
    content: proguardRaw,
  },
];
