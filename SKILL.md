---
name: mob-push-notifications-fcm-apns
description: >-
  Use when: Integrating Firebase Cloud Messaging (FCM) and Apple Push Notification service (APNs). Implements end-to-end push notifications across APNs and FCM with token lifecycle management, rich payloads, silent background updates, and deep-link routing. Produces: Configured APNs .p8 key, FCM credentials, and Android NotificationChannels. | Kích hoạt khi cần: Thông báo Đẩy Tin cậy qua FCM và APNs kèm Deep-Link Routing - Triển khai thông báo đẩy đầu cuối trên APNs và FCM với quản lý vòng đời token, payload đa phương tiện, cập nhật nền âm thầm và định tuyến deep-link..
---

# Reliable Push Notifications via FCM and APNs with Deep-Link Routing (Thông báo Đẩy Tin cậy qua FCM và APNs kèm Deep-Link Routing)

> **Language Rule / Quy tắc ngôn ngữ:** Respond in the user's language (English or Vietnamese) or bilingually when requested.
> **Category / Danh mục:** Mobile, Desktop & Extensions | **Repository:** `vbc-official/mob-push-notifications-fcm-apns`
> **VI Summary:** Triển khai thông báo đẩy đầu cuối trên APNs và FCM với quản lý vòng đời token, payload đa phương tiện, cập nhật nền âm thầm và định tuyến deep-link.

## 1. When to Use / Khi nào kích hoạt
- Integrating Firebase Cloud Messaging (FCM) and Apple Push Notification service (APNs).
- Handling notification taps from cold start, background, and foreground states.
- Implementing Notification Service Extensions on iOS or custom channels on Android 13+.

## 2. Core Principles & Standards / Nguyên tắc & Tiêu chuẩn
- Treat push tokens as ephemeral: sync on launch, token refresh, login, and revoke on logout.
- Respect OS permission timing: request notification permission contextually after explaining user value.
- Keep push payloads under 4 KB and pass entity IDs rather than sensitive PII in notification bodies.

## 3. Required Inputs / Dữ liệu đầu vào
| Input Field | Requirement & Format |
| :--- | :--- |
| **Platform Credentials** | APNs Auth Key (.p8, Key ID, Team ID) and Firebase Service Account JSON. |
| **Notification Categories** | Transactional alerts, marketing, silent data sync, and actionable buttons. |
| **Android Channel Matrix** | Required Android NotificationChannels with importance levels and sound rules. |
| **Deep-Link Targets** | Mapping of notification payload type/id fields to app routes. |

## 4. Step-by-Step Workflow / Quy trình thực hiện
### Step 1: Configure APNs and FCM Project Credentials
  - Enable Push Notifications and Background Modes (Remote notifications) in Xcode capabilities.
  - Upload the .p8 APNs key to Firebase Console and configure google-services.json / GoogleService-Info.plist.

### Step 2: Implement Token Lifecycle and Permission Flow
  - Request POST_NOTIFICATIONS on Android 13+ and UNUserNotificationCenter authorization on iOS.
  - Upsert device token + platform + app_version to backend on refresh and delete binding on user sign-out.

### Step 3: Configure Android Channels and iOS Extensions
  - Create NotificationChannels at app startup on Android 8+ with explicit importance and grouping.
  - Add a NotificationServiceExtension on iOS if rich media attachments or payload decryption are required.

### Step 4: Handle Foreground, Background, and Cold-Start Taps
  - Implement foreground presentation handlers (in-app banner or system alert).
  - Queue cold-start notification intents until auth hydration and navigation graph mount complete.

### Step 5: Validate Delivery and Deep-Link Routing
  - Test killed-state, background, and foreground delivery on physical iOS and Android devices.
  - Verify invalid/unregistered token cleanup (UNREGISTERED / BadDeviceToken) on the backend.

## 5. Rules, Formulas & Guardrails / Quy tắc kiểm soát
- APNs and FCM payload limit is 4,096 bytes; keep payloads compact and fetch full details in-app.
- Always include mutable-content: 1 on iOS when using NotificationServiceExtension.
- Android 12+ requires PendingIntent.FLAG_IMMUTABLE and trampoline-free direct Activity launches.

## 6. Common Pitfalls & Verification Checklist / Lỗi thường gặp & Checklist nghiệm thu
### Common Pitfalls to Avoid
- [!] Dropping deep-link navigation on cold start because the router is not yet mounted when the tap event fires.
- [!] Leaving device tokens bound to a previous user account after logout, causing cross-account notification leaks.
- [!] Using high-priority silent pushes excessively, causing iOS/Android OS throttling.

### Verification Checklist
- [ ] Configured APNs .p8 key, FCM credentials, and Android NotificationChannels.
- [ ] Token registration/revocation lifecycle tied to user authentication.
- [ ] Unified deep-link dispatcher handling foreground, background, and killed-app taps.
- [ ] Verified physical-device test matrix across iOS and Android.
