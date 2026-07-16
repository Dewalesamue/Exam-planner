# 🎓 FUTA Countdown & Planner

An elegant, high-performance Progressive Web App (PWA) designed to empower Federal University of Technology, Akure (FUTA) students to plan studies, stay disciplined, and conquer exams. Powered by a high-contrast, premium dark/light editorial slate visual theme, advanced local state engines, and beautiful micro-animations.

## ✨ Key Features

### 🚪 1. Divine Alignment (FUTA Exam Prayer Overlay)
- **Amen Portal**: On initial load, users are greeted with a beautiful, inspiring custom FUTA Exam Prayer for focus, memory, and academic success.
- **Immersive Transition**: Seamlessly unlocks the study dashboard once the "Amen 🙏" confirmation is tapped. Re-triggerable at any time from the header.

### ⏱️ 2. High-Alert Focus Timer & Alarm Styles
- **Audible Alerts**: Complete study intervals with high-fidelity browser-generated sound alerts. Choose between *Chime*, *Beep*, *Retro Alarm*, or *Zen Bowl* profiles.
- **Silent Alarm (Tactile + Visual)**: Features a high-alert visual card flashing indicator combined with mobile haptic vibration cues (via the PWA navigator vibration API).

### 🎯 3. Responsive Daily Goal Tracker
- **Smart Tracking**: Real-time calculation of your total study focus minutes logged today.
- **Visual Milestones**: The header's Focus badge glows emerald-green to celebrate your achievement the moment today's focus meets your custom target minutes.
- **Custom Goal Setter**: Inline controls let you easily adjust your daily minutes goal as your schedule demands.

### 📅 4. Interactive Syllabus Checklist & Schedulers
- **Ready Score Analytics**: Check off course syllabus topics to dynamically calculate and update your academic Readiness percentage.
- **Interactive Blocks**: Start quick focus sessions or map out specific study blocks seamlessly synced with your persistent historical logs.

### 📱 5. Full PWA Capabilities
- **Mobile-Optimized Layout**: Fully responsive viewport with strict screen scale prevention.
- **Offline Reliability**: Register-ready Service Worker (`sw.js`) and customized asset-caching profiles.
- **Native Launcher Icons**: Hand-crafted high-resolution maskable launcher icons supporting direct install-to-phone prompt features on iOS & Android.

## 🛠️ Technology Stack
- **Framework**: React 18+ with TypeScript & Vite
- **Styling**: Tailwind CSS
- **Animations**: Framer Motion & AnimatePresence
- **Aesthetic Numbers**: Number Flow
- **Iconography**: Lucide React
